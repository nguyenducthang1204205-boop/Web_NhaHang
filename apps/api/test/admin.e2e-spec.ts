import { createTestApi, E2E_ADMIN_API_KEY, tomorrow } from "./helpers.js";

/** PNG 1×1 hợp lệ — dùng để thử tải ảnh. */
const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

const fileForm = (bytes: Uint8Array, name: string) => {
  const form = new FormData();
  form.append("file", new Blob([bytes]), name);
  return form;
};

describe("Trang quản trị (e2e)", () => {
  let api: ReturnType<typeof createTestApi>;
  const auth = { "x-api-key": E2E_ADMIN_API_KEY };

  beforeAll(() => {
    api = createTestApi();
  });

  afterAll(async () => {
    await api?.close();
  });

  it("mọi endpoint /admin cần khoá", async () => {
    expect((await api.call("GET", "/api/v1/admin/menu-items")).status).toBe(401);
    expect((await api.call("PUT", "/api/v1/admin/settings", { body: {} })).status).toBe(401);
    expect((await api.call("POST", "/api/v1/admin/uploads")).status).toBe(401);
    const wrong = await api.call("GET", "/api/v1/admin/branches", {
      headers: { "x-api-key": "sai-khoa" },
    });
    expect(wrong.status).toBe(401);
  });

  describe("Món ăn", () => {
    let id = "";
    const dish = {
      name: "Lẩu Thử Nghiệm Đặc Biệt",
      categoryId: "lau",
      description: "Món tạo bởi test e2e",
      price: 399000,
      unit: "nồi",
      tags: ["new"],
      featured: true,
    };

    it("thêm món → id dạng slug tiếng Việt, hiện trên thực đơn công khai", async () => {
      const res = await api.call("POST", "/api/v1/admin/menu-items", { headers: auth, body: dish });
      expect(res.status).toBe(201);
      id = res.body.id;
      expect(id).toBe("lau-thu-nghiem-dac-biet");
      const menu = await api.call("GET", "/api/v1/menu");
      expect(menu.body.items.some((i: { id: string }) => i.id === id)).toBe(true);
    });

    it("thêm trùng tên → slug có hậu tố", async () => {
      const res = await api.call("POST", "/api/v1/admin/menu-items", { headers: auth, body: dish });
      expect(res.status).toBe(201);
      expect(res.body.id).toBe("lau-thu-nghiem-dac-biet-2");
      const del = await api.call("DELETE", `/api/v1/admin/menu-items/${res.body.id}`, {
        headers: auth,
      });
      expect(del.status).toBe(204);
    });

    it("dữ liệu sai → 422 kèm lỗi theo trường", async () => {
      const res = await api.call("POST", "/api/v1/admin/menu-items", {
        headers: auth,
        body: { ...dish, name: "", price: -5, categoryId: "khong-co" },
      });
      expect(res.status).toBe(422);
      expect(Object.keys(res.body.errors)).toEqual(
        expect.arrayContaining(["name", "price", "categoryId"]),
      );
    });

    it("ẩn món (available=false) → biến khỏi thực đơn công khai", async () => {
      const res = await api.call("PATCH", `/api/v1/admin/menu-items/${id}`, {
        headers: auth,
        body: { available: false, price: 420000 },
      });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ available: false, price: 420000, name: dish.name });
      const menu = await api.call("GET", "/api/v1/menu");
      expect(menu.body.items.some((i: { id: string }) => i.id === id)).toBe(false);
    });

    it("danh sách quản trị có cả món đang ẩn", async () => {
      const list = await api.call("GET", "/api/v1/admin/menu-items", { headers: auth });
      expect(list.body.some((i: { id: string }) => i.id === id)).toBe(true);
    });

    it("xoá món → 204, xoá lần nữa → 404", async () => {
      const url = `/api/v1/admin/menu-items/${id}`;
      expect((await api.call("DELETE", url, { headers: auth })).status).toBe(204);
      expect((await api.call("DELETE", url, { headers: auth })).status).toBe(404);
    });
  });

  describe("Ưu đãi", () => {
    const promo = {
      title: "Giảm 20% Tiệc Cuối Năm",
      excerpt: "Ưu đãi cho đoàn từ 20 khách trong tháng 12.",
      body: ["Đoạn 1", "Đoạn 2"],
      imageUrl: "https://images.unsplash.com/photo-1",
      publishedAt: "2026-12-01",
      validUntil: "2026-12-31",
      terms: ["Áp dụng tối thiểu 20 khách"],
    };

    it("thêm → sửa → ẩn → xoá", async () => {
      const created = await api.call("POST", "/api/v1/admin/promotions", {
        headers: auth,
        body: promo,
      });
      expect(created.status).toBe(201);
      const slug = created.body.slug;
      expect(slug).toBe("giam-20-tiec-cuoi-nam");
      expect(created.body.validUntil).toBe("2026-12-31");
      expect((await api.call("GET", `/api/v1/promotions/${slug}`)).status).toBe(200);

      const updated = await api.call("PUT", `/api/v1/admin/promotions/${slug}`, {
        headers: auth,
        body: { ...promo, published: false },
      });
      expect(updated.status).toBe(200);
      expect((await api.call("GET", `/api/v1/promotions/${slug}`)).status).toBe(404);

      const del = await api.call("DELETE", `/api/v1/admin/promotions/${slug}`, { headers: auth });
      expect(del.status).toBe(204);
    });

    it("ngày kết thúc trước ngày bắt đầu → 422 ở validUntil", async () => {
      const res = await api.call("POST", "/api/v1/admin/promotions", {
        headers: auth,
        body: { ...promo, validUntil: "2026-11-01" },
      });
      expect(res.status).toBe(422);
      expect(res.body.errors.validUntil).toBeDefined();
    });
  });

  describe("Cơ sở", () => {
    const branch = {
      name: "668 Thử Nghiệm",
      address: "Số 1 Phố Thử",
      district: "Ba Đình",
      city: "Hà Nội",
      phone: "024 3333 6688",
      openingHours: "10:00 – 22:00",
      capacity: 120,
      amenities: ["vip-room"],
      imageUrl: "https://images.unsplash.com/photo-2",
      latitude: 21.0285,
      longitude: 105.8542,
    };

    it("thêm cơ sở có toạ độ → website nhận location", async () => {
      const res = await api.call("POST", "/api/v1/admin/branches", { headers: auth, body: branch });
      expect(res.status).toBe(201);
      const pub = await api.call("GET", `/api/v1/branches/${res.body.id}`);
      expect(pub.body.location).toEqual({ lat: 21.0285, lng: 105.8542 });
      const del = await api.call("DELETE", `/api/v1/admin/branches/${res.body.id}`, {
        headers: auth,
      });
      expect(del.status).toBe(204);
    });

    it("toạ độ sai → 422", async () => {
      const res = await api.call("POST", "/api/v1/admin/branches", {
        headers: auth,
        body: { ...branch, latitude: 120 },
      });
      expect(res.status).toBe(422);
    });

    it("cơ sở đã có đơn đặt bàn → không cho xoá (409)", async () => {
      const created = await api.call("POST", "/api/v1/reservations", {
        body: {
          branchId: "co-so-1",
          guests: 2,
          date: tomorrow(),
          time: "19:00",
          name: "Khách Admin E2E",
          phone: "0912345678",
        },
      });
      expect(created.status).toBe(201);
      const res = await api.call("DELETE", "/api/v1/admin/branches/co-so-1", { headers: auth });
      expect(res.status).toBe(409);
      expect(res.body.message).toContain("không thể xoá");
    });
  });

  describe("Cài đặt chung", () => {
    it("cập nhật hotline & mạng xã hội → GET /settings trả giá trị mới", async () => {
      const settings = {
        hotline: "1900 6688",
        email: "lienhe@668.vn",
        zalo: "https://zalo.me/19006688",
        facebook: "https://facebook.com/nhahang668",
        instagram: "",
        tiktok: "",
        youtube: "",
        openingHours: "9:00 – 23:00 hằng ngày",
      };
      const put = await api.call("PUT", "/api/v1/admin/settings", {
        headers: auth,
        body: settings,
      });
      expect(put.status).toBe(200);
      const res = await api.call("GET", "/api/v1/settings");
      expect(res.body).toEqual(settings);
    });

    it("link không phải https → 422", async () => {
      const res = await api.call("PUT", "/api/v1/admin/settings", {
        headers: auth,
        body: {
          hotline: "1900 6688",
          email: "a@b.vn",
          facebook: "facebook.com/x",
          openingHours: "x",
        },
      });
      expect(res.status).toBe(422);
      expect(res.body.errors.facebook).toBeDefined();
    });
  });

  describe("Tải ảnh (R2)", () => {
    it("ảnh PNG thật → 201 + đường dẫn, tải lại được qua /uploads", async () => {
      const res = await api.call("POST", "/api/v1/admin/uploads", {
        headers: auth,
        form: fileForm(PNG_1PX, "pixel.png"),
      });
      expect(res.status).toBe(201);
      expect(res.body.path).toMatch(/^\/uploads\/[\w-]+\.png$/);

      const img = await api.call("GET", res.body.path);
      expect(img.status).toBe(200);
      expect(img.headers.get("content-type")).toMatch(/image\/png/);
      expect(img.headers.get("cache-control")).toContain("immutable");
      expect(img.headers.get("cross-origin-resource-policy")).toBe("cross-origin");
    });

    it("file giả dạng ảnh → 400", async () => {
      const res = await api.call("POST", "/api/v1/admin/uploads", {
        headers: auth,
        form: fileForm(new TextEncoder().encode("<script>alert(1)</script>"), "hack.png"),
      });
      expect(res.status).toBe(400);
    });

    it("file quá 5MB → 413", async () => {
      const big = new Uint8Array(5 * 1024 * 1024 + 1);
      big.set(PNG_1PX);
      const res = await api.call("POST", "/api/v1/admin/uploads", {
        headers: auth,
        form: fileForm(big, "big.png"),
      });
      expect(res.status).toBe(413);
    });

    it("ảnh không tồn tại / tên lạ → 404", async () => {
      expect((await api.call("GET", "/uploads/abc-12345678.png")).status).toBe(404);
      expect((await api.call("GET", "/uploads/..%2Fsecret")).status).toBe(404);
    });
  });

  describe("Hình ảnh giao diện", () => {
    const url = "/api/v1/admin/site-images/hero.tv-1";

    it("cần khoá quản trị", async () => {
      expect((await api.call("PUT", url, { body: { url: "", alt: "" } })).status).toBe(401);
    });

    it("thay ảnh → hiện ở danh sách công khai; url rỗng → về ảnh mẫu", async () => {
      const put = await api.call("PUT", url, {
        headers: auth,
        body: { url: "/uploads/anh-that.webp", alt: "Sảnh quán" },
      });
      expect(put.status).toBe(200);
      const after = await api.call("GET", "/api/v1/site-images");
      expect(after.body["hero.tv-1"]).toEqual({ url: "/uploads/anh-that.webp", alt: "Sảnh quán" });

      await api.call("PUT", url, { headers: auth, body: { url: "", alt: "" } });
      const reset = await api.call("GET", "/api/v1/site-images");
      expect(reset.body["hero.tv-1"]).toBeUndefined();
    });

    it("vị trí không tồn tại → 404, link ảnh sai → 422", async () => {
      const missing = await api.call("PUT", "/api/v1/admin/site-images/khong-co", {
        headers: auth,
        body: { url: "", alt: "" },
      });
      expect(missing.status).toBe(404);
      const bad = await api.call("PUT", url, {
        headers: auth,
        body: { url: "javascript:alert(1)", alt: "" },
      });
      expect(bad.status).toBe(422);
    });
  });
});
