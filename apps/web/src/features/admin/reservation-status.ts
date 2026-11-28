import type { ReservationStatus } from "@nha-hang-668/shared";

/** Nhãn & màu trạng thái đơn đặt bàn (dùng chung cho Tổng quan và Đơn đặt bàn). */
export const reservationStatusMeta: Record<
  ReservationStatus,
  { label: string; className: string }
> = {
  pending: { label: "Chờ xác nhận", className: "bg-[#fde7c7] text-[#7a4a00]" },
  confirmed: { label: "Đã xác nhận", className: "bg-[#dcebe9] text-river-700" },
  completed: { label: "Hoàn tất", className: "bg-[#ece4da] text-body" },
  cancelled: { label: "Đã huỷ", className: "bg-[#f6dcd9] text-[#9b2a21]" },
};

const DOW = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

/** "2026-11-28" → "28/11" */
export const dayMonth = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** "2026-11-28" → "T6" (thứ trong tuần, không lệch múi giờ) */
export const weekday = (iso: string) => DOW[new Date(`${iso}T00:00:00Z`).getUTCDay()] ?? "";

/** Nhãn ngày thân thiện so với hôm nay (giờ Việt Nam): "Hôm nay 28/11", "Hôm qua 27/11", "CN 30/11". */
export function relativeDay(iso: string, today: string) {
  const diff = Math.round(
    (Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000,
  );
  if (diff === 0) return `Hôm nay ${dayMonth(iso)}`;
  if (diff === -1) return `Hôm qua ${dayMonth(iso)}`;
  if (diff === 1) return `Ngày mai ${dayMonth(iso)}`;
  return `${weekday(iso)} ${dayMonth(iso)}`;
}

/** Ngày hôm nay theo giờ Việt Nam (YYYY-MM-DD). */
export const todayInVietnam = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

/** Thời điểm (ISO) → "14:05 28/11" theo giờ Việt Nam. */
export function formatTimeVn(isoDateTime: string) {
  const parts = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(isoDateTime));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("hour")}:${get("minute")} ${get("day")}/${get("month")}`;
}
