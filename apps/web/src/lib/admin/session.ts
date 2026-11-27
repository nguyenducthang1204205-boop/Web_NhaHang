import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Phiên đăng nhập trang quản trị.
 * - Mật khẩu: biến môi trường ADMIN_PASSWORD (server Next.js).
 * - Cookie httpOnly ký HMAC, hết hạn sau 8 giờ. Khoá ký = ADMIN_API_KEY + ADMIN_PASSWORD
 *   → đổi mật khẩu là mọi phiên cũ tự hết hiệu lực.
 * - API key KHÔNG bao giờ gửi xuống trình duyệt: chỉ server Next.js gọi API quản trị.
 */
const COOKIE = "668_admin";
const MAX_AGE_SECONDS = 8 * 60 * 60;

function signingSecret() {
  const key = process.env.ADMIN_API_KEY;
  const password = process.env.ADMIN_PASSWORD;
  return key && password ? `${key}:${password}` : null;
}

/** Đã khai báo đủ ADMIN_API_KEY & ADMIN_PASSWORD cho web chưa. */
export function isAdminConfigured() {
  return signingSecret() !== null;
}

const sign = (payload: string, secret: string) =>
  createHmac("sha256", secret).update(payload).digest("base64url");

const sha256 = (value: string) => createHash("sha256").update(value).digest();

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/* ----------------------------- Chống dò mật khẩu ---------------------------- */

const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;
/** Bộ đếm trong RAM — trên Cloudflare mỗi máy chủ có bộ nhớ riêng nên chỉ là lớp phụ. */
const failures = new Map<string, { count: number; until: number }>();

interface LoginLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/**
 * Lớp chính trên Cloudflare: Rate Limiting binding LOGIN_LIMITER (wrangler.jsonc) — đếm chung
 * cho mọi máy chủ, tối đa 5 lần đăng nhập / phút / IP. Chạy `next dev` thì không có → bỏ qua.
 */
async function loginLimiter(): Promise<LoginLimiter | undefined> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    return (getCloudflareContext().env as { LOGIN_LIMITER?: LoginLimiter }).LOGIN_LIMITER;
  } catch {
    return undefined;
  }
}

async function clientKey() {
  const h = await headers();
  return (
    h.get("cf-connecting-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local"
  );
}

export type LoginResult = { ok: true } | { ok: false; message: string };

export async function login(password: string): Promise<LoginResult> {
  const secret = signingSecret();
  if (!secret) return { ok: false, message: "Trang quản trị chưa được cấu hình." };

  const key = await clientKey();
  const limiter = await loginLimiter();
  if (limiter && !(await limiter.limit({ key: `login:${key}` })).success) {
    return { ok: false, message: "Bạn thử đăng nhập quá nhiều lần. Vui lòng đợi 1 phút." };
  }
  const entry = failures.get(key);
  if (entry && entry.count >= MAX_FAILURES && entry.until > Date.now()) {
    const minutes = Math.ceil((entry.until - Date.now()) / 60_000);
    return { ok: false, message: `Sai mật khẩu quá nhiều lần. Thử lại sau ${minutes} phút.` };
  }

  // So sánh băm SHA-256 để hai chuỗi luôn cùng độ dài → so sánh thời gian hằng.
  const expected = sha256(process.env.ADMIN_PASSWORD ?? "");
  if (!timingSafeEqual(sha256(password), expected)) {
    const count = entry && entry.until > Date.now() ? entry.count + 1 : 1;
    failures.set(key, { count, until: Date.now() + LOCK_MS });
    return { ok: false, message: "Mật khẩu không đúng." };
  }

  failures.delete(key);
  const expires = String(Date.now() + MAX_AGE_SECONDS * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires, secret)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: MAX_AGE_SECONDS,
  });
  return { ok: true };
}

export async function logout() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAuthenticated() {
  const secret = signingSecret();
  const value = (await cookies()).get(COOKIE)?.value;
  if (!secret || !value) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  return safeEqual(signature, sign(expires, secret));
}

/** Gọi đầu mỗi trang & mỗi Server Action quản trị. Chưa đăng nhập → chuyển tới trang đăng nhập. */
export async function requireAdmin() {
  if (!(await isAuthenticated())) redirect("/admin/login");
}
