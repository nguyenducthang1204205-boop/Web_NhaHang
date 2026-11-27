import { describe, expect, it } from "vitest";

import { contactSchema } from "./contact.js";
import { addDaysToISODate, getTimeSlots, nowInVietnam, reservationSchema } from "./reservation.js";

describe("getTimeSlots", () => {
  it("sinh khung giờ 30 phút từ 10:00 đến 21:30", () => {
    const slots = getTimeSlots();
    expect(slots[0]).toBe("10:00");
    expect(slots.at(-1)).toBe("21:30");
    expect(slots).toHaveLength(24);
  });
});

describe("ngày giờ Việt Nam", () => {
  it("nowInVietnam quy đổi đúng múi giờ +7", () => {
    expect(nowInVietnam(new Date("2026-11-19T18:30:00Z"))).toEqual({
      date: "2026-11-20",
      minutes: 90,
    });
  });

  it("addDaysToISODate qua tháng/năm", () => {
    expect(addDaysToISODate("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("reservationSchema", () => {
  const valid = {
    branchId: "co-so-1",
    guests: "4",
    date: "2026-11-20",
    time: "18:30",
    name: "  Nguyễn Văn A ",
    phone: "091.234.5678",
  };

  it("chuẩn hoá dữ liệu: ép số khách, cắt khoảng trắng, chuẩn hoá SĐT", () => {
    const parsed = reservationSchema.parse(valid);
    expect(parsed).toMatchObject({
      guests: 4,
      name: "Nguyễn Văn A",
      phone: "0912345678",
      note: "",
    });
  });

  it("từ chối khung giờ ngoài giờ mở cửa", () => {
    const res = reservationSchema.safeParse({ ...valid, time: "23:00" });
    expect(res.success).toBe(false);
  });

  it("thông báo lỗi tiếng Việt", () => {
    const res = reservationSchema.safeParse({ ...valid, phone: "12345" });
    expect(res.error?.issues[0]?.message).toBe("Số điện thoại chưa đúng định dạng");
  });
});

describe("contactSchema", () => {
  it("cho phép email rỗng", () => {
    expect(
      contactSchema.safeParse({
        name: "Lan",
        phone: "0987654321",
        email: "",
        topic: "feedback",
        message: "Món ăn rất ngon!",
      }).success,
    ).toBe(true);
  });
});
