import { describe, expect, it } from "vitest";

import { analyticsEventSchema, detectTrafficSource } from "./analytics.js";

const base = { referrer: "", search: "", userAgent: "Mozilla/5.0 Safari", ownHost: "668.vn" };

describe("detectTrafficSource", () => {
  it("nhận ra Google, Facebook, Zalo từ trang trước đó", () => {
    expect(detectTrafficSource({ ...base, referrer: "https://www.google.com/" })).toBe("google");
    expect(detectTrafficSource({ ...base, referrer: "https://www.google.com.vn/" })).toBe("google");
    expect(detectTrafficSource({ ...base, referrer: "https://l.facebook.com/l.php" })).toBe(
      "facebook",
    );
    expect(detectTrafficSource({ ...base, referrer: "https://m.facebook.com/" })).toBe("facebook");
    expect(detectTrafficSource({ ...base, referrer: "https://chat.zalo.me/" })).toBe("zalo");
  });

  it("trình duyệt trong app Facebook / Zalo (không gửi referrer)", () => {
    expect(detectTrafficSource({ ...base, userAgent: "Mozilla/5.0 [FBAN/FBIOS;FBAV/450.0]" })).toBe(
      "facebook",
    );
    expect(detectTrafficSource({ ...base, userAgent: "Mozilla/5.0 Zalo iOS/530" })).toBe("zalo");
  });

  it("?utm_source= được ưu tiên", () => {
    expect(detectTrafficSource({ ...base, search: "?utm_source=facebook" })).toBe("facebook");
    expect(detectTrafficSource({ ...base, search: "?utm_source=fb" })).toBe("facebook");
    expect(detectTrafficSource({ ...base, search: "?utm_source=qr-ban-an" })).toBe("other");
  });

  it("không có referrer hoặc từ chính website → trực tiếp; trang khác → nguồn khác", () => {
    expect(detectTrafficSource(base)).toBe("direct");
    expect(detectTrafficSource({ ...base, referrer: "https://668.vn/thuc-don" })).toBe("direct");
    expect(detectTrafficSource({ ...base, referrer: "https://coccoc.com/search" })).toBe("other");
  });
});

describe("analyticsEventSchema", () => {
  it("bỏ query khỏi đường dẫn, nguồn lạ → other", () => {
    expect(
      analyticsEventSchema.parse({ type: "pageview", path: "/uu-dai?a=1#x", source: "x" }),
    ).toEqual({
      type: "pageview",
      path: "/uu-dai",
      source: "other",
    });
  });
});
