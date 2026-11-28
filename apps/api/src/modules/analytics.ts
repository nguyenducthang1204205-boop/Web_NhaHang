import {
  addDaysToISODate,
  analyticsEventSchema,
  analyticsRanges,
  nowInVietnam,
  trafficSources,
  type AnalyticsRange,
  type AnalyticsSummary,
  type AnalyticsTotals,
  type TrafficSource,
} from "@nha-hang-668/shared";
import { Hono } from "hono";
import { z } from "zod";

import type { AppEnv } from "../env.js";
import { adminOnly, clientIp, rateLimit } from "../lib/middleware.js";
import { readJson, readQuery } from "../lib/validation.js";

import { toRecord, withBranch } from "./reservations/reservations.js";

/** Trình thu thập dữ liệu / bot — không tính là khách. */
const BOT_UA =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|zalo-?link|headless|lighthouse|pingdom|uptime|curl|wget|python|axios|node-fetch/i;

/**
 * Mã khách ẩn danh: băm SHA-256 của (ngày + IP + trình duyệt + muối bí mật), lấy 16 ký tự.
 * Đổi theo từng ngày và không lưu IP → không theo dõi được ai qua nhiều ngày, không truy ngược.
 */
async function visitorHash(parts: string[]): Promise<string> {
  const bytes = new TextEncoder().encode(parts.join("|"));
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest.subarray(0, 8), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** 00:00 giờ Việt Nam của một ngày YYYY-MM-DD. */
const startOfVnDay = (iso: string) => new Date(`${iso}T00:00:00+07:00`);

const num = (v: unknown) => Number(v ?? 0) || 0;

const summaryQuery = z.object({
  days: z.coerce
    .number()
    .refine((d): d is AnalyticsRange => (analyticsRanges as readonly number[]).includes(d))
    .default(7),
});

export const analyticsRoutes = new Hono<AppEnv>()
  /**
   * Website gửi 1 sự kiện mỗi lượt xem trang / mở form đặt bàn.
   * Body là JSON gửi dạng text/plain (tránh preflight CORS). Luôn trả 204 — không lộ gì ra ngoài.
   */
  .post("/events", rateLimit("EVENTS_LIMITER"), async (c) => {
    const ua = c.req.header("user-agent") ?? "";
    if (!ua || BOT_UA.test(ua)) return c.body(null, 204);

    const event = await readJson(c, analyticsEventSchema);
    if (event.path.startsWith("/admin")) return c.body(null, 204);

    const day = nowInVietnam().date;
    const salt = c.var.config.ADMIN_API_KEY ?? "nha-hang-668";
    const visitor = await visitorHash([day, clientIp((n) => c.req.header(n)), ua, salt]);

    await c.var.prisma.analyticsEvent.create({
      data: { day, visitor, type: event.type, path: event.path, source: event.source },
    });
    return c.body(null, 204);
  })

  /** [Quản trị] Báo cáo lượt xem & chuyển đổi trong 7 hoặc 30 ngày gần nhất. */
  .get("/admin/analytics", adminOnly, async (c) => {
    const { days } = readQuery(c, summaryQuery);
    const prisma = c.var.prisma;

    const to = nowInVietnam().date;
    const from = addDaysToISODate(to, -(days - 1));
    const prevTo = addDaysToISODate(from, -1);
    const prevFrom = addDaysToISODate(from, -days);

    // Tổng hợp ngay trong D1 (không kéo từng dòng về Worker).
    const [daily, prev, funnel, sources, pages, firstDay, reservations, recent] = await Promise.all(
      [
        prisma.$queryRaw<Array<{ day: string; views: unknown; visitors: unknown }>>`
          SELECT "day",
                 SUM(CASE WHEN "type" = 'pageview' THEN 1 ELSE 0 END) AS "views",
                 COUNT(DISTINCT "visitor") AS "visitors"
          FROM "AnalyticsEvent"
          WHERE "day" >= ${from} AND "day" <= ${to}
          GROUP BY "day"`,
        prisma.$queryRaw<Array<{ views: unknown; visitors: unknown }>>`
          SELECT SUM(CASE WHEN "type" = 'pageview' THEN 1 ELSE 0 END) AS "views",
                 COUNT(DISTINCT "day" || "visitor") AS "visitors"
          FROM "AnalyticsEvent"
          WHERE "day" >= ${prevFrom} AND "day" <= ${prevTo}`,
        prisma.$queryRaw<Array<{ visitors: unknown; menu: unknown; form: unknown }>>`
          SELECT COUNT(DISTINCT "day" || "visitor") AS "visitors",
                 COUNT(DISTINCT CASE WHEN "type" = 'pageview' AND "path" = '/thuc-don'
                                     THEN "day" || "visitor" END) AS "menu",
                 COUNT(DISTINCT CASE WHEN "type" = 'form_open'
                                     THEN "day" || "visitor" END) AS "form"
          FROM "AnalyticsEvent"
          WHERE "day" >= ${from} AND "day" <= ${to}`,
        prisma.$queryRaw<Array<{ source: string; visitors: unknown }>>`
          SELECT "source", COUNT(DISTINCT "day" || "visitor") AS "visitors"
          FROM "AnalyticsEvent"
          WHERE "day" >= ${from} AND "day" <= ${to}
          GROUP BY "source"`,
        prisma.$queryRaw<Array<{ path: string; views: unknown }>>`
          SELECT "path", COUNT(*) AS "views"
          FROM "AnalyticsEvent"
          WHERE "type" = 'pageview' AND "day" >= ${from} AND "day" <= ${to}
          GROUP BY "path"
          ORDER BY "views" DESC
          LIMIT 6`,
        prisma.analyticsEvent.findFirst({ orderBy: { id: "asc" }, select: { day: true } }),
        prisma.reservation.findMany({
          where: { createdAt: { gte: startOfVnDay(prevFrom) } },
          select: { createdAt: true, status: true, source: true },
        }),
        prisma.reservation.findMany({
          orderBy: { createdAt: "desc" },
          take: 5,
          include: withBranch,
        }),
      ],
    );

    // Đơn đặt bàn theo ngày gửi (giờ Việt Nam).
    const bookingsByDay = new Map<string, number>();
    const bookingsBySource = new Map<string, number>();
    let prevBookings = 0;
    let confirmed = 0;
    let completed = 0;
    for (const r of reservations) {
      const day = nowInVietnam(r.createdAt).date;
      if (day < from) {
        if (day >= prevFrom) prevBookings++;
        continue;
      }
      bookingsByDay.set(day, (bookingsByDay.get(day) ?? 0) + 1);
      // Đơn cũ (trước khi có thống kê) không rõ nguồn → không tính vào bảng nguồn khách.
      if ((trafficSources as readonly string[]).includes(r.source)) {
        bookingsBySource.set(r.source, (bookingsBySource.get(r.source) ?? 0) + 1);
      }
      if (r.status === "confirmed" || r.status === "completed") confirmed++;
      if (r.status === "completed") completed++;
    }

    const dailyByDay = new Map(daily.map((d) => [d.day, d]));
    const series: AnalyticsSummary["daily"] = [];
    for (let i = 0; i < days; i++) {
      const date = addDaysToISODate(from, i);
      const row = dailyByDay.get(date);
      series.push({
        date,
        views: num(row?.views),
        visitors: num(row?.visitors),
        bookings: bookingsByDay.get(date) ?? 0,
      });
    }

    const f = funnel[0];
    const totals: AnalyticsTotals = {
      views: series.reduce((a, d) => a + d.views, 0),
      visitors: num(f?.visitors),
      bookings: series.reduce((a, d) => a + d.bookings, 0),
    };
    const visitorsBySource = new Map(sources.map((s) => [s.source, num(s.visitors)]));

    const summary: AnalyticsSummary = {
      days,
      from,
      to,
      totals,
      previous: {
        views: num(prev[0]?.views),
        visitors: num(prev[0]?.visitors),
        bookings: prevBookings,
      },
      daily: series,
      funnel: {
        visitors: totals.visitors,
        menuViewers: num(f?.menu),
        formOpeners: num(f?.form),
        bookings: totals.bookings,
        confirmed,
        completed,
      },
      sources: trafficSources
        .map((source: TrafficSource) => ({
          source,
          visitors: visitorsBySource.get(source) ?? 0,
          bookings: bookingsBySource.get(source) ?? 0,
        }))
        .sort((a, b) => b.visitors - a.visitors || b.bookings - a.bookings),
      pages: pages.map((p) => ({ path: p.path, views: num(p.views) })),
      recent: recent.map(toRecord),
      trackingSince: firstDay?.day ?? null,
    };
    return c.json(summary);
  });
