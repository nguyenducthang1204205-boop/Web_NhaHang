import { timingSafeEqual } from "node:crypto";

import { createMiddleware } from "hono/factory";

import type { AppEnv, Bindings } from "../env.js";

import { HttpError } from "./errors.js";

export const ADMIN_API_KEY_HEADER = "x-api-key";

/**
 * Bảo vệ endpoint quản trị bằng API key (header `x-api-key`).
 * Chỉ server Next.js (trang /admin) giữ khoá này — không bao giờ gửi xuống trình duyệt.
 */
export const adminOnly = createMiddleware<AppEnv>(async (c, next) => {
  const expected = c.var.config.ADMIN_API_KEY;
  if (!expected) throw new HttpError(403, "Endpoint quản trị chưa được bật (thiếu ADMIN_API_KEY)");

  const a = Buffer.from(c.req.header(ADMIN_API_KEY_HEADER) ?? "");
  const b = Buffer.from(expected);
  // So sánh thời gian hằng — chống tấn công dò khoá theo thời gian phản hồi.
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new HttpError(401, "Thiếu hoặc sai khoá truy cập");
  }
  await next();
});

/** IP thật của khách (Cloudflare luôn gửi `cf-connecting-ip`). */
export const clientIp = (header: (name: string) => string | undefined) =>
  header("cf-connecting-ip") ?? header("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

/**
 * Chống spam bằng Rate Limiting binding của Cloudflare (đếm chung cho mọi máy chủ,
 * khác với bộ đếm trong RAM). Binding chưa khai báo → bỏ qua.
 */
export const rateLimit = (binding: "RESERVATION_LIMITER" | "CONTACT_LIMITER" | "EVENTS_LIMITER") =>
  createMiddleware<AppEnv>(async (c, next) => {
    const limiter = (c.env as Bindings | undefined)?.[binding];
    if (limiter) {
      const { success } = await limiter.limit({ key: clientIp((n) => c.req.header(n)) });
      if (!success) {
        throw new HttpError(429, "Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút");
      }
    }
    await next();
  });
