import type { AnalyticsSummary, ReservationSummary } from "@nha-hang-668/shared";

import { createTestApi, E2E_ADMIN_API_KEY, tomorrow } from "./helpers.js";

const BROWSER =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari";
const auth = { "x-api-key": E2E_ADMIN_API_KEY };

describe("Thống kê truy cập & chuyển đổi (e2e)", () => {
  let api: ReturnType<typeof createTestApi>;

  /** Gửi sự kiện như website thật: JSON dạng text/plain, kèm IP & trình duyệt của "khách". */
  const send = (body: unknown, ip: string, ua = BROWSER) =>
    api.call("POST", "/api/v1/events", {
      raw: JSON.stringify(body),
      headers: { "Content-Type": "text/plain", "user-agent": ua, "cf-connecting-ip": ip },
    });

  beforeAll(async () => {
    api = createTestApi();
    // Khách 1 (Google): trang chủ → thực đơn → mở form → đặt bàn
    await send({ type: "pageview", path: "/", source: "google" }, "1.1.1.1");
    await send({ type: "pageview", path: "/thuc-don?x=1", source: "google" }, "1.1.1.1");
    await send({ type: "form_open", path: "/thuc-don", source: "google" }, "1.1.1.1");
    // Khách 2 (Facebook): chỉ xem trang chủ 2 lần
    await send({ type: "pageview", path: "/", source: "facebook" }, "2.2.2.2");
    await send({ type: "pageview", path: "/", source: "facebook" }, "2.2.2.2");
    const res = await api.call("POST", "/api/v1/reservations", {
      body: {
        branchId: "co-so-1",
        guests: 4,
        date: tomorrow(),
        time: "18:30",
        name: "Khách Google",
        phone: "0912345678",
        source: "google",
      },
    });
    expect(res.status).toBe(201);
  });

  afterAll(async () => {
    await api?.close();
  });

  it("sự kiện hợp lệ → 204; bot, trang /admin, dữ liệu sai đều không được tính", async () => {
    expect(
      (await send({ type: "pageview", path: "/", source: "google" }, "9.9.9.9", "Googlebot/2.1"))
        .status,
    ).toBe(204);
    expect(
      (await send({ type: "pageview", path: "/admin", source: "direct" }, "9.9.9.9")).status,
    ).toBe(204);
    expect((await send({ type: "hack", path: "/", source: "x" }, "9.9.9.9")).status).toBe(422);
    expect(
      (await send({ type: "pageview", path: "javascript:1", source: "x" }, "9.9.9.9")).status,
    ).toBe(422);
  });

  it("báo cáo 7 ngày: lượt xem, khách, đơn, phễu, nguồn, trang", async () => {
    const res = await api.call("GET", "/api/v1/admin/analytics?days=7", { headers: auth });
    expect(res.status).toBe(200);
    const s = res.body as AnalyticsSummary;

    expect(s.days).toBe(7);
    expect(s.daily).toHaveLength(7);
    expect(s.daily.at(-1)?.date).toBe(s.to);
    expect(s.totals).toEqual({ views: 4, visitors: 2, bookings: 1 });
    expect(s.previous).toEqual({ views: 0, visitors: 0, bookings: 0 });
    expect(s.funnel).toEqual({
      visitors: 2,
      menuViewers: 1,
      formOpeners: 1,
      bookings: 1,
      confirmed: 0,
      completed: 0,
    });
    expect(s.sources.find((x) => x.source === "google")).toEqual({
      source: "google",
      visitors: 1,
      bookings: 1,
    });
    expect(s.sources.find((x) => x.source === "facebook")).toMatchObject({
      visitors: 1,
      bookings: 0,
    });
    expect(s.pages[0]).toEqual({ path: "/", views: 3 });
    expect(s.pages.find((p) => p.path === "/thuc-don")?.views).toBe(1);
    expect(s.recent[0]).toMatchObject({ name: "Khách Google", source: "google" });
    expect(s.trackingSince).toBe(s.to);
  });

  it("xác nhận / hoàn tất đơn → phễu cập nhật", async () => {
    const list = await api.call("GET", "/api/v1/reservations?q=Google", { headers: auth });
    const code = list.body.data[0].code as string;
    await api.call("PATCH", `/api/v1/reservations/${code}/status`, {
      headers: auth,
      body: { status: "completed" },
    });
    const s = (await api.call("GET", "/api/v1/admin/analytics?days=30", { headers: auth }))
      .body as AnalyticsSummary;
    expect(s.daily).toHaveLength(30);
    expect(s.funnel).toMatchObject({ bookings: 1, confirmed: 1, completed: 1 });
  });

  it("khoảng thời gian không hỗ trợ → 422; thiếu khoá → 401", async () => {
    expect(
      (await api.call("GET", "/api/v1/admin/analytics?days=9", { headers: auth })).status,
    ).toBe(422);
    expect((await api.call("GET", "/api/v1/admin/analytics")).status).toBe(401);
  });

  it("tìm đơn theo tên, số điện thoại, mã đơn", async () => {
    const byName = await api.call("GET", "/api/v1/reservations?q=Google", { headers: auth });
    expect(byName.body.total).toBe(1);
    const code = byName.body.data[0].code as string;
    const byPhone = await api.call("GET", "/api/v1/reservations?q=0912%20345", { headers: auth });
    expect(byPhone.body.total).toBe(1);
    const byCode = await api.call("GET", `/api/v1/reservations?q=${code.slice(-4).toLowerCase()}`, {
      headers: auth,
    });
    expect(byCode.body.data[0].code).toBe(code);
    const none = await api.call("GET", "/api/v1/reservations?q=khong-ai", { headers: auth });
    expect(none.body.total).toBe(0);
  });

  it("tóm tắt đơn đặt bàn", async () => {
    const res = await api.call("GET", "/api/v1/admin/reservations/summary", { headers: auth });
    expect(res.status).toBe(200);
    const s = res.body as ReservationSummary;
    expect(s).toMatchObject({
      total: 1,
      completed: 1,
      pending: 0,
      weekBookings: 1,
      weekCompleted: 1,
    });
    expect(s.todayBookings).toBe(0); // đơn đặt cho ngày mai
  });
});
