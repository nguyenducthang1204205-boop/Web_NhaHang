import { createTestApi, E2E_ADMIN_API_KEY, tomorrow } from "./helpers.js";

describe("API Nhà Hàng 668 (e2e)", () => {
  let api: ReturnType<typeof createTestApi>;

  beforeAll(() => {
    api = createTestApi();
  });

  afterAll(async () => {
    await api?.close();
  });

  describe("Nội dung công khai", () => {
    it("GET /api/v1/health", async () => {
      const res = await api.call("GET", "/api/v1/health");
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("ok");
    });

    it("GET /api/v1/menu trả về danh mục và món", async () => {
      const res = await api.call("GET", "/api/v1/menu");
      expect(res.status).toBe(200);
      expect(res.body.categories.length).toBeGreaterThan(0);
      expect(res.body.items[0]).toMatchObject({
        id: expect.any(String),
        price: expect.any(Number),
      });
    });

    it("GET /api/v1/menu/items?featured=true chỉ trả món nổi bật", async () => {
      const res = await api.call("GET", "/api/v1/menu/items?featured=true");
      expect(res.status).toBe(200);
      expect(res.body.length).toBeGreaterThan(0);
      expect(res.body.every((i: { featured?: boolean }) => i.featured)).toBe(true);
    });

    it("GET /api/v1/promotions có ngày dạng YYYY-MM-DD", async () => {
      const res = await api.call("GET", "/api/v1/promotions?limit=2");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it("GET /api/v1/promotions/:slug không tồn tại → 404 tiếng Việt", async () => {
      const res = await api.call("GET", "/api/v1/promotions/khong-co");
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ statusCode: 404, message: "Không tìm thấy ưu đãi" });
    });

    it("GET /api/v1/story, /testimonials, /settings, /site-images", async () => {
      const story = await api.call("GET", "/api/v1/story");
      expect(story.body.sections.length).toBeGreaterThan(0);
      expect(story.body.faq.length).toBeGreaterThan(0);
      expect((await api.call("GET", "/api/v1/testimonials")).body.length).toBeGreaterThan(0);
      expect((await api.call("GET", "/api/v1/settings")).body.hotline).toEqual(expect.any(String));
      expect((await api.call("GET", "/api/v1/site-images")).status).toBe(200);
    });

    it("đường dẫn không tồn tại → 404 định dạng chung", async () => {
      const res = await api.call("GET", "/api/v1/khong-co");
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ statusCode: 404, message: "Không tìm thấy tài nguyên" });
    });

    it("CORS chỉ cho domain web", async () => {
      const ok = await api.call("GET", "/api/v1/menu", {
        headers: { Origin: "http://localhost:3000" },
      });
      expect(ok.headers.get("access-control-allow-origin")).toBe("http://localhost:3000");
      const bad = await api.call("GET", "/api/v1/menu", { headers: { Origin: "https://evil.vn" } });
      expect(bad.headers.get("access-control-allow-origin")).toBeNull();
    });
  });

  describe("Đặt bàn", () => {
    let code = "";

    it("tạo đơn hợp lệ → 201 + mã đặt bàn", async () => {
      const res = await api.call("POST", "/api/v1/reservations", {
        body: {
          branchId: "co-so-1",
          guests: 4,
          date: tomorrow(),
          time: "18:30",
          name: "Khách E2E",
          phone: "0912 345 678",
        },
      });
      expect(res.status).toBe(201);
      expect(res.body).toEqual({
        code: expect.stringMatching(/^668-[A-Z0-9]{6}$/),
        status: "pending",
      });
      code = res.body.code;
    });

    it("dữ liệu sai → 422 kèm lỗi từng trường", async () => {
      const res = await api.call("POST", "/api/v1/reservations", {
        body: {
          branchId: "co-so-1",
          guests: 0,
          date: tomorrow(),
          time: "03:00",
          name: "A",
          phone: "123",
        },
      });
      expect(res.status).toBe(422);
      expect(Object.keys(res.body.errors)).toEqual(
        expect.arrayContaining(["guests", "time", "name", "phone"]),
      );
    });

    it("body không phải JSON → 400", async () => {
      const res = await api.call("POST", "/api/v1/reservations", {
        headers: { "Content-Type": "application/json" },
        raw: "{khong-phai-json",
      });
      expect(res.status).toBe(400);
    });

    it("cơ sở sắp khai trương → 422 ở trường branchId", async () => {
      const res = await api.call("POST", "/api/v1/reservations", {
        body: {
          branchId: "co-so-5",
          guests: 2,
          date: tomorrow(),
          time: "18:30",
          name: "Khách",
          phone: "0912345678",
        },
      });
      expect(res.status).toBe(422);
      expect(res.body.errors.branchId).toMatch(/sắp khai trương/);
    });

    it("endpoint quản trị: thiếu key → 401, đúng key → xem & cập nhật được", async () => {
      expect((await api.call("GET", "/api/v1/reservations")).status).toBe(401);

      const auth = { "x-api-key": E2E_ADMIN_API_KEY };
      const list = await api.call("GET", "/api/v1/reservations", { headers: auth });
      expect(list.status).toBe(200);
      expect(list.body.data.map((r: { code: string }) => r.code)).toContain(code);
      expect(list.body.data[0].phone).toBe("0912345678"); // đã chuẩn hoá

      const updated = await api.call("PATCH", `/api/v1/reservations/${code}/status`, {
        headers: auth,
        body: { status: "confirmed" },
      });
      expect(updated.status).toBe(200);
      expect(updated.body.status).toBe("confirmed");
    });
  });

  describe("Liên hệ", () => {
    it("gửi liên hệ hợp lệ → 201, quản trị đánh dấu đã xử lý", async () => {
      const created = await api.call("POST", "/api/v1/contacts", {
        body: {
          name: "Khách E2E",
          phone: "0987654321",
          email: "",
          topic: "event",
          message: "Tôi muốn đặt tiệc 50 người cuối tháng.",
        },
      });
      expect(created.status).toBe(201);

      const auth = { "x-api-key": E2E_ADMIN_API_KEY };
      const handled = await api.call("PATCH", `/api/v1/contacts/${created.body.id}/handled`, {
        headers: auth,
        body: { handled: true },
      });
      expect(handled.body.handled).toBe(true);
      const list = await api.call("GET", "/api/v1/contacts?handled=true", { headers: auth });
      expect(list.body.total).toBe(1);
    });
  });
});
