import { reservationStatuses, type ReservationStatus } from "@nha-hang-668/shared";

/** Bộ lọc trên URL của trang Đơn đặt bàn (tiếng Việt cho dễ đọc). */
export type ReservationFilters = {
  trangthai?: string;
  q?: string;
  ngay?: string;
  coso?: string;
  trang?: string;
};

export const isReservationStatus = (v?: string): v is ReservationStatus =>
  !!v && (reservationStatuses as readonly string[]).includes(v);

/** Bộ lọc trên URL → query string của API (dùng chung cho trang & file Excel). */
export function reservationApiQuery(f: ReservationFilters, page: number, pageSize: number) {
  const p = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (isReservationStatus(f.trangthai)) p.set("status", f.trangthai);
  if (f.q?.trim()) p.set("q", f.q.trim());
  if (f.ngay && /^\d{4}-\d{2}-\d{2}$/.test(f.ngay)) p.set("date", f.ngay);
  if (f.coso) p.set("branchId", f.coso);
  return p.toString();
}
