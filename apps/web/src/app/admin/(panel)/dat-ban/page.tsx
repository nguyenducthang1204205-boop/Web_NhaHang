import {
  formatPhone,
  trafficSourceLabels,
  zaloLink,
  type AdminBranch,
  type Paginated,
  type ReservationRecord,
  type ReservationStatus,
  type ReservationSummary,
  type TrafficSource,
} from "@nha-hang-668/shared";
import { Check, Download, Phone, Search, X } from "lucide-react";
import Link from "next/link";

import { updateReservationStatusAction } from "@/features/admin/actions";
import {
  dayMonth,
  formatTimeVn,
  relativeDay,
  reservationStatusMeta,
  todayInVietnam,
} from "@/features/admin/reservation-status";
import {
  isReservationStatus,
  reservationApiQuery,
  type ReservationFilters,
} from "@/features/admin/reservation-query";
import { ActionButton } from "@/features/admin/ui";
import { adminLoad } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";
import { cn } from "@/lib/cn";

export const metadata = { title: "Đơn đặt bàn" };

const PAGE_SIZE = 20;

export default async function AdminReservationsPage({
  searchParams,
}: {
  searchParams: Promise<ReservationFilters>;
}) {
  await requireAdmin();
  const filters = await searchParams;
  const status = isReservationStatus(filters.trangthai) ? filters.trangthai : undefined;
  const page = Math.max(1, Number(filters.trang) || 1);

  const [summary, list, branches] = await Promise.all([
    adminLoad<ReservationSummary>("/admin/reservations/summary"),
    adminLoad<Paginated<ReservationRecord>>(
      `/reservations?${reservationApiQuery(filters, page, PAGE_SIZE)}`,
    ),
    adminLoad<AdminBranch[]>("/admin/branches"),
  ]);
  const today = todayInVietnam();
  const pages = Math.max(1, Math.ceil(list.total / PAGE_SIZE));

  /** Link giữ nguyên các bộ lọc khác, chỉ đổi những gì truyền vào. */
  const href = (change: Partial<ReservationFilters>) => {
    const next = { ...filters, trang: undefined, ...change };
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) p.set(k, v);
    const qs = p.toString();
    return `/admin/dat-ban${qs ? `?${qs}` : ""}`;
  };
  const exportQs = new URLSearchParams(
    Object.entries({ ...filters, trang: undefined }).filter(([, v]) => v) as [string, string][],
  ).toString();

  const tabs: Array<{ id?: ReservationStatus; label: string; count: number }> = [
    { label: "Tất cả", count: summary.total },
    { id: "pending", label: "Chờ xác nhận", count: summary.pending },
    { id: "confirmed", label: "Đã xác nhận", count: summary.confirmed },
    { id: "completed", label: "Hoàn tất", count: summary.completed },
    { id: "cancelled", label: "Đã huỷ", count: summary.cancelled },
  ];
  const hasFilters = !!(filters.q || filters.ngay || filters.coso);
  const titles: Record<string, string> = {
    all: "Tất cả đơn",
    pending: "Đơn chờ xác nhận",
    confirmed: "Đơn đã xác nhận",
    completed: "Đơn hoàn tất",
    cancelled: "Đơn đã huỷ",
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">Đặt bàn</p>
          <h1 className="mt-2 font-display text-4xl font-medium sm:text-5xl">Đơn đặt bàn</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Gọi xác nhận cho khách, rồi bấm “Xác nhận”. Sau bữa ăn bấm “Khách đã đến” để tính chuyển
            đổi.
          </p>
        </div>
        <a
          href={`/admin/dat-ban/xuat-file${exportQs ? `?${exportQs}` : ""}`}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold hover:border-foreground"
        >
          <Download className="size-4" aria-hidden />
          Tải file Excel
        </a>
      </header>

      {/* Tóm tắt */}
      <section aria-label="Tóm tắt" className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-card bg-foreground p-5 text-surface">
          <h2 className="text-sm font-semibold text-rice-100">Chờ xác nhận</h2>
          <p className="mt-3 font-display text-5xl leading-none">{summary.pending}</p>
          <p className="mt-1.5 text-sm text-rice-100">Cần gọi lại cho khách</p>
        </article>
        <article className="rounded-card border border-border bg-surface p-5">
          <h2 className="text-sm font-semibold">Bàn hôm nay ({dayMonth(today)})</h2>
          <p className="mt-3 font-display text-5xl leading-none">{summary.todayBookings}</p>
          <p className="mt-1.5 text-sm text-muted">
            {summary.todayConfirmedGuests} khách đã xác nhận
          </p>
        </article>
        <article className="rounded-card border border-border bg-surface p-5">
          <h2 className="text-sm font-semibold">Đơn 7 ngày qua</h2>
          <p className="mt-3 font-display text-5xl leading-none">{summary.weekBookings}</p>
          <p className="mt-1.5 text-sm text-muted">
            {summary.weekCompleted} hoàn tất · {summary.weekCancelled} huỷ
          </p>
        </article>
      </section>

      {/* Bộ lọc */}
      <section aria-label="Bộ lọc" className="flex flex-col gap-3">
        <nav aria-label="Lọc theo trạng thái" className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const active = (t.id ?? null) === (status ?? null);
            return (
              <Link
                key={t.label}
                href={href({ trangthai: t.id })}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors",
                  active
                    ? "border-foreground bg-foreground text-surface"
                    : "border-border bg-surface text-body hover:border-foreground",
                )}
              >
                {t.label} <span className="tabular-nums opacity-75">{t.count}</span>
              </Link>
            );
          })}
        </nav>
        <form role="search" className="flex flex-wrap items-end gap-3">
          {status ? <input type="hidden" name="trangthai" value={status} /> : null}
          <label className="flex min-w-60 flex-1 flex-col gap-1 text-sm font-semibold">
            Tìm khách
            <span className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="search"
                name="q"
                defaultValue={filters.q ?? ""}
                placeholder="Tên, số điện thoại hoặc mã đơn (668-…)"
                className="h-11 w-full rounded-xl border border-border-strong bg-surface pr-3 pl-10 font-normal focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
              />
            </span>
          </label>
          <label className="flex w-44 flex-col gap-1 text-sm font-semibold">
            Ngày đến
            <input
              type="date"
              name="ngay"
              defaultValue={filters.ngay ?? ""}
              className="h-11 rounded-xl border border-border-strong bg-surface px-3 font-normal focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
            />
          </label>
          {branches.length > 1 ? (
            <label className="flex w-48 flex-col gap-1 text-sm font-semibold">
              Cơ sở
              <select
                name="coso"
                defaultValue={filters.coso ?? ""}
                className="h-11 rounded-xl border border-border-strong bg-surface px-3 font-normal focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
              >
                <option value="">Tất cả cơ sở</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <button
            type="submit"
            className="h-11 cursor-pointer rounded-xl bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover"
          >
            Lọc
          </button>
          {hasFilters ? (
            <Link
              href={href({ q: undefined, ngay: undefined, coso: undefined })}
              className="inline-flex h-11 items-center px-2 text-sm font-semibold text-primary hover:underline"
            >
              Xoá bộ lọc
            </Link>
          ) : null}
        </form>
      </section>

      {/* Danh sách đơn */}
      <section
        aria-labelledby="list-title"
        className="overflow-hidden rounded-card border border-border bg-surface"
      >
        <h2 id="list-title" className="border-b border-border px-6 py-4 text-lg font-bold">
          {titles[status ?? "all"]}
          {hasFilters ? <span className="font-normal text-muted"> · đang lọc</span> : null}
        </h2>
        {list.data.length === 0 ? (
          <p className="px-6 py-12 text-center text-muted">Không có đơn nào ở mục này.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-sm">
              <thead>
                <tr className="bg-background text-left text-xs tracking-wider text-muted uppercase">
                  <th scope="col" className="px-6 py-3 font-semibold">
                    Giờ đến
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Khách
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">
                    Số khách
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Ghi chú / ưu đãi
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Trạng thái
                  </th>
                  <th scope="col" className="py-3 pr-6 pl-3 text-right font-semibold">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((r) => {
                  const meta = reservationStatusMeta[r.status];
                  const source = trafficSourceLabels[r.source as TrafficSource]?.name;
                  return (
                    <tr key={r.code} className="border-t border-border align-top">
                      <td className="px-6 py-4">
                        <span className="block font-display text-2xl leading-none">{r.time}</span>
                        <span className="mt-1 block text-xs text-muted">
                          {relativeDay(r.date, today)}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <span className="block font-semibold">{r.name}</span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <a
                            href={`tel:${r.phone}`}
                            title="Gọi khách (trên điện thoại)"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                          >
                            <Phone className="size-3.5" aria-hidden />
                            {formatPhone(r.phone)}
                          </a>
                          <a
                            href={zaloLink(r.phone)}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Nhắn Zalo cho ${r.name}`}
                            className="rounded-md bg-[#0068ff] px-2 py-0.5 text-xs font-bold text-white hover:bg-[#0052cc]"
                          >
                            Zalo
                          </a>
                        </span>
                        <span className="mt-1 block font-mono text-xs text-muted">
                          {r.code} · gửi {formatTimeVn(r.createdAt)}
                          {source ? ` · từ ${source}` : ""}
                        </span>
                        {branches.length > 1 ? (
                          <span className="mt-0.5 block text-xs text-muted">{r.branchName}</span>
                        ) : null}
                      </td>
                      <td className="px-3 py-4 text-right font-display text-2xl">{r.guests}</td>
                      <td className="max-w-60 px-3 py-4 text-sm text-body">
                        {r.promotion ? (
                          <span className="mb-1 inline-block rounded-md bg-surface-raised px-2 py-0.5 text-xs font-semibold">
                            {r.promotion}
                          </span>
                        ) : null}
                        <span className="block whitespace-pre-line">{r.note || "—"}</span>
                      </td>
                      <td className="px-3 py-4">
                        <span
                          className={cn(
                            "inline-block rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap",
                            meta.className,
                          )}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 pr-6 pl-3">
                        <div className="flex justify-end gap-2">
                          {r.status === "pending" ? (
                            <ActionButton
                              action={updateReservationStatusAction}
                              fields={{ code: r.code, status: "confirmed" }}
                              variant="accent"
                              title={`Xác nhận đơn ${r.code}`}
                              className="h-11"
                            >
                              <Check className="size-4" aria-hidden />
                              Xác nhận
                            </ActionButton>
                          ) : null}
                          {r.status === "confirmed" ? (
                            <ActionButton
                              action={updateReservationStatusAction}
                              fields={{ code: r.code, status: "completed" }}
                              variant="primary"
                              title={`Khách của đơn ${r.code} đã đến`}
                              className="h-11"
                            >
                              Khách đã đến
                            </ActionButton>
                          ) : null}
                          {r.status === "pending" || r.status === "confirmed" ? (
                            <ActionButton
                              action={updateReservationStatusAction}
                              fields={{ code: r.code, status: "cancelled" }}
                              confirm={`Huỷ đơn ${r.code} của ${r.name}?`}
                              title={`Huỷ đơn ${r.code}`}
                              className="h-11"
                            >
                              <X className="size-4" aria-hidden />
                              Huỷ
                            </ActionButton>
                          ) : null}
                          {r.status === "cancelled" ? (
                            <ActionButton
                              action={updateReservationStatusAction}
                              fields={{ code: r.code, status: "pending" }}
                              title={`Mở lại đơn ${r.code}`}
                              className="h-11"
                            >
                              Mở lại
                            </ActionButton>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-4 text-sm text-muted">
          <span>
            Hiển thị {list.data.length} / {list.total} đơn
            {pages > 1 ? ` · trang ${page}/${pages}` : ""}
          </span>
          {pages > 1 ? (
            <div className="flex gap-2">
              {page > 1 ? (
                <Link
                  href={href({ trang: String(page - 1) })}
                  className="inline-flex h-11 items-center rounded-xl border border-border bg-surface px-4 font-semibold text-foreground hover:border-foreground"
                >
                  ← Trước
                </Link>
              ) : null}
              {page < pages ? (
                <Link
                  href={href({ trang: String(page + 1) })}
                  className="inline-flex h-11 items-center rounded-xl border border-border bg-surface px-4 font-semibold text-foreground hover:border-foreground"
                >
                  Sau →
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
