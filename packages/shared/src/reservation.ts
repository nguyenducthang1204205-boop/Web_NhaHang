import { z } from "zod";

import { trafficSources } from "./analytics.js";
import { vnPhone } from "./validation.js";

/* ------------------------------ Quy tắc nghiệp vụ ------------------------------ */

export const reservationRules = {
  minGuests: 1,
  maxGuests: 60,
  /** Đặt trước tối đa bao nhiêu ngày. */
  maxDaysAhead: 60,
  /** Khung giờ nhận khách. */
  firstSlot: "10:00",
  lastSlot: "21:30",
  stepMinutes: 30,
  /** Thời gian chuẩn bị tối thiểu khi đặt trong ngày (phút). */
  leadMinutes: 30,
  timeZone: "Asia/Ho_Chi_Minh",
} as const;

export const reservationStatuses = ["pending", "confirmed", "cancelled", "completed"] as const;
export type ReservationStatus = (typeof reservationStatuses)[number];

/* ---------------------------------- Thời gian ---------------------------------- */

export const toMinutes = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const toHHMM = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Tất cả khung giờ nhận đặt bàn, ví dụ ["10:00", "10:30", …, "21:30"]. */
export function getTimeSlots(): string[] {
  const { firstSlot, lastSlot, stepMinutes } = reservationRules;
  const slots: string[] = [];
  for (let t = toMinutes(firstSlot); t <= toMinutes(lastSlot); t += stepMinutes) {
    slots.push(toHHMM(t));
  }
  return slots;
}

/** "YYYY-MM-DD" theo giờ địa phương của môi trường đang chạy (trình duyệt). */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Ngày & giờ hiện tại theo giờ Việt Nam — dùng ở server (không phụ thuộc múi giờ máy chủ). */
export function nowInVietnam(now = new Date()): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: reservationRules.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

/** Cộng ngày cho chuỗi "YYYY-MM-DD" (không lệch múi giờ). */
export function addDaysToISODate(iso: string, days: number): string {
  const [y = 1970, m = 1, d = 1] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

/* ------------------------------------ Schema ------------------------------------ */

const { minGuests, maxGuests } = reservationRules;

/**
 * Schema dùng chung cho cả web (validate tức thì) và api (validate bảo mật).
 * Một nguồn quy tắc duy nhất → không bao giờ lệch nhau.
 */
export const reservationSchema = z.object({
  branchId: z.string({ error: "Vui lòng chọn cơ sở" }).min(1, "Vui lòng chọn cơ sở"),
  guests: z.coerce
    .number({ error: "Số khách không hợp lệ" })
    .int("Số khách không hợp lệ")
    .min(minGuests, `Tối thiểu ${minGuests} khách`)
    .max(maxGuests, `Trên ${maxGuests} khách vui lòng gọi hotline`),
  date: z
    .string({ error: "Vui lòng chọn ngày" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Vui lòng chọn ngày"),
  time: z
    .string({ error: "Vui lòng chọn giờ" })
    .regex(/^\d{2}:\d{2}$/, "Vui lòng chọn giờ")
    .refine((t) => getTimeSlots().includes(t), "Khung giờ không hợp lệ"),
  name: z
    .string({ error: "Vui lòng nhập họ tên" })
    .trim()
    .min(2, "Vui lòng nhập họ tên")
    .max(80, "Tên quá dài"),
  phone: vnPhone,
  promotion: z.string().trim().max(160).optional().default(""),
  note: z.string().trim().max(1000, "Ghi chú tối đa 1000 ký tự").optional().default(""),
  /** Kênh khách đến website (website tự điền, khách không thấy). Sai giá trị → bỏ qua. */
  source: z.enum(trafficSources).optional().catch(undefined),
});

export type ReservationInput = z.input<typeof reservationSchema>;
export type ReservationPayload = z.output<typeof reservationSchema>;

export const reservationStatusUpdateSchema = z.object({
  status: z.enum(reservationStatuses, { error: "Trạng thái không hợp lệ" }),
});

export type ReservationStatusUpdate = z.output<typeof reservationStatusUpdateSchema>;
