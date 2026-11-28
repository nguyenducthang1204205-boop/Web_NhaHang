import {
  trafficSourceLabels,
  type AnalyticsRange,
  type AnalyticsSummary,
} from "@nha-hang-668/shared";
import { ArrowRight, CalendarCheck, Eye, TrendingUp, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";

import {
  dayMonth,
  relativeDay,
  reservationStatusMeta,
  weekday,
} from "@/features/admin/reservation-status";
import { adminLoad } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";
import { cn } from "@/lib/cn";

export const metadata = { title: "Tổng quan" };

const fmt = (n: number) => Math.round(n).toLocaleString("vi-VN");
const pct = (ratio: number, digits = 1) => `${(ratio * 100).toFixed(digits).replace(".", ",")}%`;
const rate = (a: number, b: number) => (b > 0 ? a / b : 0);

const PAGE_NAMES: Record<string, string> = {
  "/": "Trang chủ",
  "/thuc-don": "Thực đơn",
  "/uu-dai": "Ưu đãi",
  "/co-so": "Cơ sở & bản đồ",
  "/lien-he": "Liên hệ",
  "/cau-chuyen": "Câu chuyện 668",
};
const pageName = (path: string) =>
  PAGE_NAMES[path] ?? (path.startsWith("/uu-dai/") ? "Chi tiết ưu đãi" : path);

/** So sánh với kỳ trước: "↑ 12%" / "↓ 5%". */
function change(current: number, previous: number) {
  if (previous === 0) return current > 0 ? { text: "Mới", up: true } : { text: "—", up: true };
  const ratio = (current - previous) / previous;
  return { text: `${ratio >= 0 ? "↑" : "↓"} ${pct(Math.abs(ratio), 0)}`, up: ratio >= 0 };
}

function Card({ className, children, ...rest }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-card border border-border bg-surface p-5 sm:p-6", className)}
      {...rest}
    >
      {children}
    </section>
  );
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  await requireAdmin();
  const days: AnalyticsRange = (await searchParams).days === "30" ? 30 : 7;
  const s = await adminLoad<AnalyticsSummary>(`/admin/analytics?days=${days}`);

  const conv = rate(s.totals.bookings, s.totals.visitors);
  const prevConv = rate(s.previous.bookings, s.previous.visitors);
  const compare = `so với ${days} ngày trước`;
  const convDelta =
    s.previous.visitors > 0
      ? {
          text: `${conv >= prevConv ? "↑" : "↓"} ${(Math.abs(conv - prevConv) * 100).toFixed(1).replace(".", ",")} điểm`,
          up: conv >= prevConv,
        }
      : { text: s.totals.visitors > 0 ? "Mới" : "—", up: true };

  const kpis: Array<{
    icon: LucideIcon;
    label: string;
    value: string;
    hint: string;
    delta: { text: string; up: boolean };
  }> = [
    {
      icon: Eye,
      label: "Lượt xem trang",
      value: fmt(s.totals.views),
      hint: "Tổng số trang được mở",
      delta: change(s.totals.views, s.previous.views),
    },
    {
      icon: Users,
      label: "Khách truy cập",
      value: fmt(s.totals.visitors),
      hint: "Số người khác nhau mỗi ngày, cộng lại",
      delta: change(s.totals.visitors, s.previous.visitors),
    },
    {
      icon: CalendarCheck,
      label: "Đơn đặt bàn",
      value: fmt(s.totals.bookings),
      hint: "Đơn gửi thành công trên website",
      delta: change(s.totals.bookings, s.previous.bookings),
    },
    {
      icon: TrendingUp,
      label: "Tỉ lệ chuyển đổi",
      value: pct(conv),
      hint: "Đơn ÷ khách truy cập",
      delta: convDelta,
    },
  ];

  const maxViews = Math.max(1, ...s.daily.map((d) => d.views));
  const funnel = [
    { label: "Khách truy cập website", value: s.funnel.visitors },
    { label: "Xem trang thực đơn", value: s.funnel.menuViewers },
    { label: "Mở form đặt bàn", value: s.funnel.formOpeners },
    { label: "Gửi đơn thành công", value: s.funnel.bookings },
    { label: "Nhà hàng xác nhận", value: s.funnel.confirmed },
    { label: "Khách đến ăn (hoàn tất)", value: s.funnel.completed },
  ];
  const funnelBase = Math.max(1, s.funnel.visitors, ...funnel.map((f) => f.value));
  const maxSourceRate = Math.max(0.0001, ...s.sources.map((x) => rate(x.bookings, x.visitors)));
  const maxPageViews = Math.max(1, ...s.pages.map((p) => p.views));
  const noData = s.totals.views === 0 && s.totals.bookings === 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">Tổng quan</p>
          <h1 className="mt-2 font-display text-4xl font-medium sm:text-5xl">
            Lượt xem &amp; chuyển đổi
          </h1>
          <p className="mt-2 text-sm text-muted">
            Bao nhiêu người vào website, bao nhiêu người đặt bàn — {days} ngày gần nhất (
            {dayMonth(s.from)} – {dayMonth(s.to)}).
          </p>
        </div>
        <nav
          aria-label="Khoảng thời gian"
          className="flex gap-1 rounded-2xl border border-border bg-surface p-1"
        >
          {([7, 30] as const).map((d) => (
            <Link
              key={d}
              href={d === 7 ? "/admin" : "/admin?days=30"}
              aria-current={d === days ? "page" : undefined}
              className={cn(
                "inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold transition-colors",
                d === days ? "bg-foreground text-surface" : "text-body hover:bg-foreground/5",
              )}
            >
              {d} ngày
            </Link>
          ))}
        </nav>
      </header>

      {noData ? (
        <p className="rounded-xl border border-dashed border-primary bg-background px-4 py-3 text-sm text-body">
          {s.trackingSince
            ? `Website đang ghi nhận lượt xem từ ngày ${dayMonth(s.trackingSince)}. Khoảng thời gian này chưa có khách truy cập.`
            : "Website vừa bắt đầu ghi nhận lượt xem — số liệu sẽ xuất hiện ngay khi có khách vào trang."}
        </p>
      ) : s.trackingSince && s.trackingSince > s.from ? (
        <p className="rounded-xl border border-dashed border-border-strong bg-background px-4 py-3 text-sm text-body">
          Website bắt đầu ghi nhận lượt xem từ ngày {dayMonth(s.trackingSince)} — những ngày trước
          đó chưa có số liệu.
        </p>
      ) : null}

      {/* Chỉ số chính */}
      <section aria-label="Chỉ số chính" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ icon: Icon, label, value, hint, delta }) => (
          <article
            key={label}
            className="flex flex-col rounded-card border border-border bg-surface p-5"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <h2 className="font-semibold">{label}</h2>
            </div>
            <p className="mt-4 font-display text-5xl leading-none">{value}</p>
            <p className="mt-1 text-sm text-muted">{hint}</p>
            <p
              className={cn(
                "mt-3 border-t border-border pt-3 text-sm font-semibold",
                delta.up ? "text-river-700" : "text-danger",
              )}
            >
              {delta.text} <span className="font-normal text-muted">{compare}</span>
            </p>
          </article>
        ))}
      </section>

      {/* Biểu đồ theo ngày */}
      <Card aria-labelledby="chart-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="chart-title" className="text-lg font-bold">
            Lượt xem &amp; đơn đặt bàn theo ngày
          </h2>
          <div className="flex gap-5 text-sm text-body">
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-[3px] bg-roe-300" aria-hidden />
              Lượt xem trang
            </span>
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-[3px] bg-foreground" aria-hidden />
              Số đơn đặt bàn
            </span>
          </div>
        </div>
        <div className="mt-5 overflow-x-auto">
          <div
            role="img"
            aria-label={`Biểu đồ lượt xem trang theo ngày trong ${days} ngày: tổng ${fmt(s.totals.views)} lượt xem và ${s.totals.bookings} đơn đặt bàn.`}
            className={cn(
              "flex h-64 min-w-[520px] items-stretch border-b border-foreground/20",
              days === 7 ? "gap-4" : "gap-1",
            )}
          >
            {s.daily.map((d) => (
              <div
                key={d.date}
                title={`${d.date === s.to ? "Hôm nay" : weekday(d.date)} ${dayMonth(d.date)}: ${fmt(d.views)} lượt xem · ${fmt(d.visitors)} khách · ${d.bookings} đơn`}
                className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
              >
                {days === 7 || d.bookings > 0 ? (
                  <span
                    className={cn(
                      "rounded-full bg-foreground font-bold whitespace-nowrap text-surface",
                      days === 7 ? "px-2 py-0.5 text-xs" : "px-1 text-[10px]",
                      d.bookings === 0 && "bg-foreground/15 text-muted",
                    )}
                  >
                    {days === 7 ? `${d.bookings} đơn` : d.bookings}
                  </span>
                ) : null}
                <div
                  className="w-full max-w-16 rounded-t-lg bg-roe-300 transition-colors group-hover:bg-brand"
                  style={{ height: `${Math.max(2, Math.round((d.views / maxViews) * 82))}%` }}
                />
              </div>
            ))}
          </div>
          <div className={cn("mt-2 flex min-w-[520px]", days === 7 ? "gap-4" : "gap-1")}>
            {s.daily.map((d, i) => (
              <span
                key={d.date}
                className="min-w-0 flex-1 text-center text-xs whitespace-nowrap text-muted"
              >
                {days === 7
                  ? d.date === s.to
                    ? "Hôm nay"
                    : `${weekday(d.date)} ${dayMonth(d.date)}`
                  : i % 5 === 4 || d.date === s.to
                    ? dayMonth(d.date)
                    : ""}
              </span>
            ))}
          </div>
        </div>
        <p className="mt-4 text-sm text-muted">Rê chuột lên cột để xem chi tiết từng ngày.</p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Phễu chuyển đổi */}
        <Card aria-labelledby="funnel-title">
          <h2 id="funnel-title" className="text-lg font-bold">
            Phễu chuyển đổi
          </h2>
          <p className="mt-1 text-sm text-muted">Khách rơi rụng ở bước nào trước khi đặt bàn.</p>
          <ol className="mt-5 flex flex-col gap-3.5">
            {funnel.map((f, i) => {
              const prev = i === 0 ? f.value : (funnel[i - 1]?.value ?? 0);
              return (
                <li key={f.label}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="font-semibold">{f.label}</span>
                    <span className="tabular-nums">
                      <strong>{fmt(f.value)}</strong>{" "}
                      <span className="text-muted">
                        · {i === 0 ? "100%" : `${pct(rate(f.value, prev))} bước trước`}
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-surface-raised">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        i < 3 ? "bg-roe-400" : i === 3 ? "bg-primary" : "bg-river-700",
                      )}
                      style={{ width: `${Math.max(1.5, (f.value / funnelBase) * 100)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-5 rounded-xl bg-background px-4 py-3 text-sm text-body">
            Tỉ lệ chuyển đổi = <strong>số đơn gửi thành công ÷ số khách truy cập</strong>. Đang là{" "}
            <strong>{pct(conv)}</strong>.
          </p>
        </Card>

        {/* Nguồn khách */}
        <Card aria-labelledby="source-title">
          <h2 id="source-title" className="text-lg font-bold">
            Khách đến từ đâu
          </h2>
          <p className="mt-1 text-sm text-muted">Kênh nào mang về nhiều đơn nhất.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[360px] text-sm">
              <thead>
                <tr className="text-left text-xs tracking-wider text-muted uppercase">
                  <th scope="col" className="py-2 font-semibold">
                    Nguồn
                  </th>
                  <th scope="col" className="py-2 text-right font-semibold">
                    Khách
                  </th>
                  <th scope="col" className="py-2 text-right font-semibold">
                    Đơn
                  </th>
                  <th scope="col" className="py-2 pl-4 font-semibold">
                    Chuyển đổi
                  </th>
                </tr>
              </thead>
              <tbody>
                {s.sources.map((x) => {
                  const r = rate(x.bookings, x.visitors);
                  return (
                    <tr key={x.source} className="border-t border-border">
                      <th scope="row" className="py-3 text-left">
                        <span className="block font-semibold">
                          {trafficSourceLabels[x.source].name}
                        </span>
                        <span className="block text-xs font-normal text-muted">
                          {trafficSourceLabels[x.source].hint}
                        </span>
                      </th>
                      <td className="py-3 text-right tabular-nums">{fmt(x.visitors)}</td>
                      <td className="py-3 text-right font-bold tabular-nums">{fmt(x.bookings)}</td>
                      <td className="py-3 pl-4">
                        <div className="flex items-center gap-2">
                          <div className="h-2 min-w-12 flex-1 overflow-hidden rounded-full bg-surface-raised">
                            <div
                              className="h-full bg-primary"
                              style={{ width: `${Math.round((r / maxSourceRate) * 100)}%` }}
                            />
                          </div>
                          <span className="w-12 text-right font-semibold tabular-nums">
                            {x.visitors > 0 ? pct(r) : "—"}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">
            Mẹo: gắn <code className="rounded bg-surface-raised px-1">?utm_source=facebook</code>{" "}
            vào link website khi đăng bài để đo chính xác hơn.
          </p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Đơn mới nhất */}
        <Card aria-labelledby="recent-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="recent-title" className="text-lg font-bold">
              Đơn đặt bàn mới nhất
            </h2>
            <Link
              href="/admin/dat-ban"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:border-foreground"
            >
              Xem tất cả đơn <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          {s.recent.length === 0 ? (
            <p className="mt-4 text-sm text-muted">Chưa có đơn đặt bàn nào.</p>
          ) : (
            <ul className="mt-4">
              {s.recent.map((r) => (
                <li
                  key={r.code}
                  className="flex flex-wrap items-center gap-3 border-t border-border py-3"
                >
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="font-semibold">
                      {r.name} <span className="font-normal text-muted">· {r.guests} khách</span>
                    </p>
                    <p className="mt-0.5 text-sm text-muted">
                      {r.time} · {relativeDay(r.date, s.to)} ·{" "}
                      <span className="font-mono">{r.code}</span>
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-bold",
                      reservationStatusMeta[r.status].className,
                    )}
                  >
                    {reservationStatusMeta[r.status].label}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Trang được xem nhiều */}
        <Card aria-labelledby="pages-title">
          <h2 id="pages-title" className="text-lg font-bold">
            Trang được xem nhiều
          </h2>
          {s.pages.length === 0 ? (
            <p className="mt-4 text-sm text-muted">Chưa có lượt xem nào.</p>
          ) : (
            <ol className="mt-4 flex flex-col gap-3">
              {s.pages.map((p) => (
                <li key={p.path}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate">
                      <strong>{pageName(p.path)}</strong>{" "}
                      <span className="font-mono text-xs text-muted">{p.path}</span>
                    </span>
                    <span className="tabular-nums">{fmt(p.views)}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-raised">
                    <div
                      className="h-full rounded-full bg-roe-400"
                      style={{ width: `${Math.round((p.views / maxPageViews) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}
