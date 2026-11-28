/**
 * Thống kê truy cập & chuyển đổi (trang quản trị → Tổng quan).
 * Website gửi sự kiện → API lưu vào D1 → trang quản trị tổng hợp.
 */
import { z } from "zod";

import type { ReservationRecord } from "./api.js";

/* ------------------------------- Nguồn khách ------------------------------ */

export const trafficSources = ["google", "facebook", "zalo", "direct", "other"] as const;
export type TrafficSource = (typeof trafficSources)[number];

export const trafficSourceLabels: Record<TrafficSource, { name: string; hint: string }> = {
  google: { name: "Google", hint: "Tìm kiếm & Google Maps" },
  facebook: { name: "Facebook", hint: "Fanpage, bài đăng, Messenger" },
  zalo: { name: "Zalo", hint: "Link chia sẻ trong Zalo" },
  direct: { name: "Truy cập trực tiếp", hint: "Gõ địa chỉ, bookmark, quét mã QR" },
  other: { name: "Nguồn khác", hint: "Trang web khác, Cốc Cốc, Bing…" },
};

const pick = (text: string): TrafficSource | null => {
  const t = text.toLowerCase();
  if (/google/.test(t)) return "google";
  if (/facebook|(^|\W)fb(\W|$)|fb\.(com|me)|messenger|instagram/.test(t)) return "facebook";
  if (/zalo/.test(t)) return "zalo";
  return null;
};

/**
 * Xác định khách đến từ đâu — chạy ở trình duyệt, một lần cho mỗi phiên.
 * Thứ tự: ?utm_source= → trình duyệt trong app (Facebook/Zalo không gửi referrer) → trang trước đó.
 */
export function detectTrafficSource(input: {
  referrer: string;
  search: string;
  userAgent: string;
  ownHost: string;
}): TrafficSource {
  const utm = new URLSearchParams(input.search).get("utm_source");
  if (utm) return pick(utm) ?? "other";
  if (/FBAN|FBAV|FB_IAB|Messenger|Instagram/i.test(input.userAgent)) return "facebook";
  if (/Zalo/i.test(input.userAgent)) return "zalo";
  if (!input.referrer) return "direct";
  let host = "";
  try {
    host = new URL(input.referrer).hostname;
  } catch {
    return "direct";
  }
  if (!host || host === input.ownHost) return "direct";
  return pick(host) ?? "other";
}

/* --------------------------------- Sự kiện -------------------------------- */

export const analyticsEventTypes = ["pageview", "form_open"] as const;
export type AnalyticsEventType = (typeof analyticsEventTypes)[number];

export const analyticsEventSchema = z.object({
  type: z.enum(analyticsEventTypes),
  /** Đường dẫn trang, không kèm query (?…) */
  path: z
    .string()
    .trim()
    .max(200)
    .transform((p) => p.split(/[?#]/)[0] || "/")
    .pipe(z.string().regex(/^\/[\w\-./%]*$/)),
  source: z.enum(trafficSources).catch("other"),
});
export type AnalyticsEventInput = z.input<typeof analyticsEventSchema>;

/* ------------------------------- Báo cáo ------------------------------- */

export const analyticsRanges = [7, 30] as const;
export type AnalyticsRange = (typeof analyticsRanges)[number];

export interface AnalyticsTotals {
  views: number;
  visitors: number;
  bookings: number;
}

export interface AnalyticsSummary {
  days: AnalyticsRange;
  /** YYYY-MM-DD (giờ Việt Nam), tính cả hai đầu */
  from: string;
  to: string;
  totals: AnalyticsTotals;
  /** Cùng độ dài, ngay trước khoảng đang xem — để so sánh */
  previous: AnalyticsTotals;
  daily: Array<{ date: string } & AnalyticsTotals>;
  funnel: {
    visitors: number;
    menuViewers: number;
    formOpeners: number;
    bookings: number;
    confirmed: number;
    completed: number;
  };
  sources: Array<{ source: TrafficSource; visitors: number; bookings: number }>;
  pages: Array<{ path: string; views: number }>;
  recent: ReservationRecord[];
  /** Ngày đầu tiên có dữ liệu truy cập (null = chưa có) */
  trackingSince: string | null;
}

export interface ReservationSummary {
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  total: number;
  /** Đơn có ngày đến hôm nay (trừ đơn huỷ) */
  todayBookings: number;
  /** Tổng số khách của các đơn hôm nay đã xác nhận / hoàn tất */
  todayConfirmedGuests: number;
  /** Đơn gửi trong 7 ngày gần nhất */
  weekBookings: number;
  weekCompleted: number;
  weekCancelled: number;
}
