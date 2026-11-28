import { formatPhone, toLocalPhone } from "@nha-hang-668/shared";
import { Hono } from "hono";

import type { AppEnv } from "../env.js";
import { HttpError } from "../lib/errors.js";

/** Chỉ nhận số điện thoại (có thể có + ở đầu) — không chuyển hướng tới bất cứ gì khác. */
const PHONE = /^\+?\d{9,12}$/;

/**
 * Trang gọi điện: GET /goi/<số> (ngoài prefix /api).
 *
 * Vì sao cần: ứng dụng Gmail chặn link `tel:` trong email, nhưng mở link https bình thường.
 * Nút "Gọi khách" trong email trỏ về trang này → trình duyệt điện thoại tự mở màn hình gọi,
 * kèm nút to để bấm lại nếu trình duyệt không tự mở.
 */
export const callRoutes = new Hono<AppEnv>().get("/goi/:phone", (c) => {
  const raw = c.req.param("phone");
  if (!PHONE.test(raw)) throw new HttpError(404, "Số điện thoại không hợp lệ");
  const phone = toLocalPhone(raw);
  const tel = `tel:${phone}`;
  const pretty = formatPhone(phone);

  const html = `<!doctype html>
<html lang="vi"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Gọi ${pretty}</title>
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#fbe6cc;font-family:Arial,Helvetica,sans-serif;color:#1a1410}
  main{width:100%;max-width:420px;padding:32px 20px;text-align:center}
  p{margin:0 0 8px;font-size:15px;color:#5a4a3c}
  h1{margin:0 0 28px;font-size:34px;letter-spacing:1px}
  a.call{display:block;padding:20px;border-radius:16px;background:#b83f10;color:#fff;font-size:22px;font-weight:bold;text-decoration:none}
  a.zalo{display:block;margin-top:12px;padding:16px;border-radius:16px;background:#0068ff;color:#fff;font-size:18px;font-weight:bold;text-decoration:none}
</style>
</head><body><main>
  <p>Nhà Hàng 668 · Gọi lại cho khách</p>
  <h1>${pretty}</h1>
  <a class="call" href="${tel}">Bấm để gọi</a>
  <a class="zalo" href="https://zalo.me/${phone}">Nhắn Zalo</a>
</main>
<script>location.href=${JSON.stringify(tel)};</script>
</body></html>`;

  return c.html(html, 200, {
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
    "X-Robots-Tag": "noindex, nofollow",
  });
});
