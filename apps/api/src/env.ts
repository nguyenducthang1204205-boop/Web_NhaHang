import { z } from "zod";

import type { PrismaClient } from "./generated/prisma/client.js";

/**
 * Binding & biến môi trường của Worker — khai báo trong wrangler.jsonc
 * (vars), dashboard Cloudflare (Secrets) hoặc file .dev.vars khi chạy máy dev.
 */
export interface Bindings {
  /** Cloudflare D1 — database chính. */
  DB: D1Database;
  /** Cloudflare R2 — ảnh tải lên từ trang quản trị. */
  UPLOADS: R2Bucket;
  /** Rate limiting binding (tuỳ chọn — thiếu thì bỏ qua giới hạn). */
  RESERVATION_LIMITER?: RateLimit;
  CONTACT_LIMITER?: RateLimit;
  EVENTS_LIMITER?: RateLimit;

  WEB_ORIGIN?: string;
  ADMIN_API_KEY?: string;
  NOTIFY_WEBHOOK_URL?: string;
  /** API key Brevo (brevo.com) — có thì gửi email báo đơn đặt bàn mới cho quán. */
  BREVO_API_KEY?: string;
  /** Email người gửi đã xác minh trên Brevo (mặc định: email trong Cài đặt chung). */
  NOTIFY_EMAIL_FROM?: string;
}

/**
 * Cấu hình được validate ở mỗi request (rất nhẹ) — cấu hình sai thì API trả 500 kèm log rõ ràng,
 * thay vì chạy lỗi ngầm.
 */
export const configSchema = z.object({
  WEB_ORIGIN: z
    .string()
    .optional()
    .transform((v) =>
      (v || "http://localhost:3000")
        .split(",")
        .map((s) => s.trim().replace(/\/$/, ""))
        .filter(Boolean),
    ),
  ADMIN_API_KEY: z
    .string()
    .optional()
    .transform((v) => (v ? v : undefined))
    .pipe(z.string().min(24, "ADMIN_API_KEY tối thiểu 24 ký tự").optional()),
  NOTIFY_WEBHOOK_URL: z
    .string()
    .optional()
    .transform((v) => (v ? v : undefined))
    .pipe(z.url("NOTIFY_WEBHOOK_URL phải là URL hợp lệ").optional()),
  BREVO_API_KEY: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : undefined)),
  NOTIFY_EMAIL_FROM: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : undefined))
    .pipe(z.email("NOTIFY_EMAIL_FROM phải là email hợp lệ").optional()),
});

export type Config = z.output<typeof configSchema>;

export function parseConfig(env: Bindings): Config {
  const parsed = configSchema.safeParse(env);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => `  • ${i.path.join(".")}: ${i.message}`);
    throw new Error(`Cấu hình môi trường không hợp lệ:\n${details.join("\n")}`);
  }
  return parsed.data;
}

export interface AppEnv {
  Bindings: Bindings;
  Variables: {
    prisma: PrismaClient;
    config: Config;
  };
}
