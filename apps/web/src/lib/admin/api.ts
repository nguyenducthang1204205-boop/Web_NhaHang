import "server-only";

import { API_PREFIX, type ApiErrorBody } from "@nha-hang-668/shared";

const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export type AdminResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; message: string; errors?: Record<string, string> };

/**
 * Gọi API quản trị từ server Next.js, kèm `x-api-key` (không bao giờ lộ ra trình duyệt).
 * Không cache — trang quản trị luôn thấy dữ liệu mới nhất.
 */
async function request<T>(method: string, path: string, body?: unknown): Promise<AdminResult<T>> {
  const key = process.env.ADMIN_API_KEY;
  if (!key) return { ok: false, status: 0, message: "Thiếu ADMIN_API_KEY trong cấu hình web." };

  const isForm = body instanceof FormData;
  try {
    const res = await fetch(`${API_URL}${API_PREFIX}${path}`, {
      method,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "x-api-key": key,
        ...(body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: isForm ? body : JSON.stringify(body) } : {}),
    });
    if (res.status === 204) return { ok: true, data: undefined as T };
    const json: unknown = await res.json().catch(() => null);
    if (res.ok) return { ok: true, data: json as T };
    const err = (json ?? {}) as Partial<ApiErrorBody>;
    return {
      ok: false,
      status: res.status,
      message:
        res.status === 401
          ? "API từ chối khoá quản trị — kiểm tra ADMIN_API_KEY của web và api có khớp nhau."
          : (err.message ?? "Có lỗi xảy ra, vui lòng thử lại"),
      errors: err.errors,
    };
  } catch {
    return { ok: false, status: 0, message: "Không kết nối được API. Kiểm tra API có đang chạy." };
  }
}

export const adminApi = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body: unknown) => request<T>("PATCH", path, body),
  delete: (path: string) => request<void>("DELETE", path),
};

/** Dùng trong trang quản trị (Server Component): lỗi → ném ra để error.tsx hiển thị. */
export async function adminLoad<T>(path: string): Promise<T> {
  const result = await adminApi.get<T>(path);
  if (!result.ok) throw new Error(result.message);
  return result.data;
}
