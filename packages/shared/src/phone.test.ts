import { describe, expect, it } from "vitest";

import { formatPhone, toLocalPhone, zaloLink } from "./validation.js";

describe("số điện thoại", () => {
  it("đưa +84 / 84 về dạng 0…", () => {
    expect(toLocalPhone("+84987178578")).toBe("0987178578");
    expect(toLocalPhone("84987178578")).toBe("0987178578");
    expect(toLocalPhone("0987178578")).toBe("0987178578");
  });

  it("hiển thị dễ đọc & link Zalo", () => {
    expect(formatPhone("+84987178578")).toBe("0987 178 578");
    expect(zaloLink("+84987178578")).toBe("https://zalo.me/0987178578");
  });
});
