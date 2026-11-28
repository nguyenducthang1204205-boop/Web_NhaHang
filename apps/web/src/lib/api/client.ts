import { API_PREFIX, type ApiErrorBody } from "@nha-hang-668/shared";

/** URL API công khai — trình duyệt gọi trực tiếp (API đã bật CORS cho domain web). */
export const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; message: string; errors?: Record<string, string> };

/**
 * POST JSON từ trình duyệt. Không bao giờ throw — luôn trả về kết quả có kiểu,
 * để form hiển thị lỗi theo từng trường hoặc thông báo chung.
 */
export async function apiPost<T>(path: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`${PUBLIC_API_URL}${API_PREFIX}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    const json: unknown = await res.json().catch(() => null);

    if (res.ok) return { ok: true, data: json as T };

    const err = (json ?? {}) as Partial<ApiErrorBody>;
    return {
      ok: false,
      status: res.status,
      message: err.message ?? "Có lỗi xảy ra, vui lòng thử lại",
      errors: err.errors,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      message: "Không kết nối được máy chủ. Vui lòng thử lại hoặc gọi hotline của nhà hàng.",
    };
  }
}
