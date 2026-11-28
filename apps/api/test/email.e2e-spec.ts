import { buildReservationEmail } from "../src/lib/email.js";

import { createTestApi, E2E_ADMIN_API_KEY, tomorrow } from "./helpers.js";

const auth = { "x-api-key": E2E_ADMIN_API_KEY };

/** Đợi các tác vụ chạy nền (gửi email) hoàn tất. */
const flush = () => new Promise((r) => setTimeout(r, 50));

describe("Email báo đơn đặt bàn mới (e2e)", () => {
  let api: ReturnType<typeof createTestApi>;
  const realFetch = globalThis.fetch;
  const sent: Array<{
    url: string;
    headers: Record<string, string>;
    body: Record<string, unknown>;
  }> = [];

  const book = (name: string) =>
    api.call("POST", "/api/v1/reservations", {
      body: {
        branchId: "co-so-1",
        guests: 6,
        date: tomorrow(),
        time: "19:00",
        name,
        phone: "0912345678",
        note: "Bàn gần cửa sổ",
      },
    });

  beforeAll(() => {
    api = createTestApi({
      BREVO_API_KEY: "xkeysib-test",
      WEB_ORIGIN: "https://web.example.vn",
    });
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      sent.push({
        url: String(input),
        headers: Object.fromEntries(new Headers(init?.headers).entries()),
        body: JSON.parse(String(init?.body)),
      });
      return new Response('{"messageId":"1"}', { status: 201 });
    }) as typeof fetch;
  });

  afterAll(async () => {
    globalThis.fetch = realFetch;
    await api?.close();
  });

  beforeEach(() => {
    sent.length = 0;
  });

  it("email vẫn là email mẫu → không gửi", async () => {
    expect((await book("Khách Một")).status).toBe(201);
    await flush();
    expect(sent).toHaveLength(0);
  });

  it("đã đặt email thật → gửi qua Brevo tới đúng email của quán", async () => {
    const settings = (await api.call("GET", "/api/v1/settings")).body;
    await api.call("PUT", "/api/v1/admin/settings", {
      headers: auth,
      body: { ...settings, email: "quan668@gmail.com" },
    });

    const res = await book("Khách <b>Hai</b>");
    expect(res.status).toBe(201);
    await flush();

    expect(sent).toHaveLength(1);
    const mail = sent[0]!;
    expect(mail.url).toBe("https://api.brevo.com/v3/smtp/email");
    expect(mail.headers["api-key"]).toBe("xkeysib-test");
    expect(mail.body.to).toEqual([{ email: "quan668@gmail.com", name: "Nhà Hàng 668" }]);
    expect(mail.body.sender).toEqual({ name: "Website Nhà Hàng 668", email: "quan668@gmail.com" });
    expect(mail.body.subject).toContain(res.body.code);
    expect(mail.body.subject).toContain("6 khách");
    const html = String(mail.body.htmlContent);
    expect(html).toContain("Khách &lt;b&gt;Hai&lt;/b&gt;"); // không chèn được HTML
    expect(html).toContain("http://localhost/goi/0912345678");
    expect(html).not.toContain("tel:");
    expect(html).toContain("https://zalo.me/0912345678");
    expect(html).toContain("https://web.example.vn/admin/dat-ban?trangthai=pending");
  });

  it("Brevo lỗi → đơn của khách vẫn thành công", async () => {
    globalThis.fetch = (async () => new Response("bad key", { status: 401 })) as typeof fetch;
    expect((await book("Khách Ba")).status).toBe(201);
    await flush();
  });
});

describe("Trang gọi điện /goi/:số", () => {
  let api: ReturnType<typeof createTestApi>;
  beforeAll(() => {
    api = createTestApi();
  });
  afterAll(async () => {
    await api?.close();
  });

  it("số hợp lệ → trang có nút gọi tel:", async () => {
    const res = await api.call("GET", "/goi/+84987178578");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    expect(res.body).toContain('href="tel:0987178578"');
    expect(res.body).toContain("0987 178 578");
  });

  it("không phải số điện thoại → 404", async () => {
    expect((await api.call("GET", "/goi/javascript:alert(1)")).status).toBe(404);
    expect((await api.call("GET", "/goi/123")).status).toBe(404);
  });
});

describe("buildReservationEmail", () => {
  it("có đủ thông tin, bỏ dòng trống", () => {
    const mail = buildReservationEmail(
      {
        id: "1",
        code: "668-ABCDEF",
        branchId: "co-so-1",
        branchName: "668 Phổ Yên",
        guests: 4,
        date: "2026-11-30",
        time: "18:30",
        name: "Anh Nam",
        phone: "0912345678",
        promotion: "",
        note: "",
        source: "google",
        status: "pending",
        createdAt: "2026-11-28T10:00:00.000Z",
        updatedAt: "2026-11-28T10:00:00.000Z",
      },
      { admin: "https://x/admin", api: "https://api.x" },
    );
    expect(mail.subject).toBe("Đơn đặt bàn mới 668-ABCDEF — 4 khách, 18:30 ngày 30/11/2026");
    expect(mail.text).toContain("Số điện thoại: 0912 345 678");
    expect(mail.text).toContain("Nhắn Zalo: https://zalo.me/0912345678");
    expect(mail.text).not.toContain("Ghi chú");
    expect(mail.text).toContain("Gọi khách: https://api.x/goi/0912345678");
  });
});
