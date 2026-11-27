import "server-only";

import { API_PREFIX, type ApiErrorBody } from "@nha-hang-668/shared";
import { connection } from "next/server";

/**
 * URL API dùng từ server Next.js. Có thể khác URL công khai (vd. mạng nội bộ Docker: http://api:4000).
 */
// Dùng `||` (không phải `??`) để biến khai báo rỗng trong .env (API_URL=) cũng được bỏ qua.
const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

/** Thời gian cache dữ liệu nội dung (giây). Sửa thực đơn trong DB → web tự cập nhật sau tối đa 60s. */
const DEFAULT_REVALIDATE = 60;

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly path: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

interface ApiGetOptions {
  revalidate?: number;
  tags?: string[];
}

/**
 * GET dữ liệu từ API cho Server Components.
 * - `connection()`: render theo request → build web KHÔNG cần API đang chạy (CI/Docker độc lập).
 * - `next.revalidate`: kết quả được cache, không gọi API mỗi lượt truy cập.
 */
export async function apiGet<T>(path: string, options: ApiGetOptions = {}): Promise<T> {
  await connection();

  const url = `${API_URL}${API_PREFIX}${path}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: options.revalidate ?? DEFAULT_REVALIDATE, tags: options.tags },
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiRequestError(res.status, body?.message ?? res.statusText, path);
  }
  return (await res.json()) as T;
}

/** Như apiGet nhưng trả `null` khi 404 (dùng cho trang chi tiết → notFound()). */
export async function apiGetOrNull<T>(path: string, options?: ApiGetOptions): Promise<T | null> {
  try {
    return await apiGet<T>(path, options);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) return null;
    throw error;
  }
}
