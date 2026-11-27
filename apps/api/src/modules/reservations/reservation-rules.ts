import {
  addDaysToISODate,
  nowInVietnam,
  reservationRules,
  toMinutes,
  type ReservationPayload,
} from "@nha-hang-668/shared";

export type RuleViolation = { field: keyof ReservationPayload; message: string } | null;

/**
 * Quy tắc thời gian đặt bàn — hàm thuần (pure function), không phụ thuộc DB/HTTP → dễ unit test.
 * Luôn tính theo giờ Việt Nam, bất kể máy chủ đặt ở múi giờ nào.
 */
export function checkReservationTime(
  input: Pick<ReservationPayload, "date" | "time">,
  now: Date = new Date(),
): RuleViolation {
  const vn = nowInVietnam(now);

  if (input.date < vn.date) return { field: "date", message: "Ngày đặt bàn đã qua" };

  const maxDate = addDaysToISODate(vn.date, reservationRules.maxDaysAhead);
  if (input.date > maxDate) {
    return {
      field: "date",
      message: `Chỉ nhận đặt trước tối đa ${reservationRules.maxDaysAhead} ngày`,
    };
  }

  if (input.date === vn.date && toMinutes(input.time) < vn.minutes + reservationRules.leadMinutes) {
    return {
      field: "time",
      message: `Vui lòng chọn giờ muộn hơn hiện tại ít nhất ${reservationRules.leadMinutes} phút`,
    };
  }

  return null;
}
