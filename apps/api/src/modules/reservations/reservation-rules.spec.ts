import { checkReservationTime } from "./reservation-rules.js";

// 19/11/2026 14:00 giờ Việt Nam = 07:00 UTC
const NOW = new Date("2026-11-19T07:00:00Z");

describe("checkReservationTime", () => {
  it("chấp nhận giờ hợp lệ trong tương lai", () => {
    expect(checkReservationTime({ date: "2026-11-20", time: "18:30" }, NOW)).toBeNull();
  });

  it("từ chối ngày đã qua", () => {
    expect(checkReservationTime({ date: "2026-11-18", time: "18:30" }, NOW)).toEqual({
      field: "date",
      message: "Ngày đặt bàn đã qua",
    });
  });

  it("từ chối đặt hôm nay khi chưa đủ 30 phút chuẩn bị", () => {
    expect(checkReservationTime({ date: "2026-11-19", time: "14:00" }, NOW)?.field).toBe("time");
    expect(checkReservationTime({ date: "2026-11-19", time: "14:30" }, NOW)).toBeNull();
  });

  it("từ chối đặt quá 60 ngày", () => {
    expect(checkReservationTime({ date: "2027-01-18", time: "18:00" }, NOW)).toBeNull();
    expect(checkReservationTime({ date: "2027-01-19", time: "18:00" }, NOW)?.field).toBe("date");
  });

  it("tính theo giờ Việt Nam, không theo UTC", () => {
    // 23:30 UTC ngày 19 = 06:30 sáng ngày 20 tại Việt Nam → ngày 19 đã là quá khứ
    const lateUtc = new Date("2026-11-19T23:30:00Z");
    expect(checkReservationTime({ date: "2026-11-19", time: "21:00" }, lateUtc)?.field).toBe(
      "date",
    );
  });
});
