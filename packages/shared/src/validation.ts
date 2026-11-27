import { z } from "zod";

// Thông báo lỗi mặc định của Zod bằng tiếng Việt (cho các trường không tự đặt thông báo).
// Áp dụng cho mọi nơi import @nha-hang-668/shared — cả web lẫn api.
z.config(z.locales.vi());

/** Số di động / cố định Việt Nam: 0xxxxxxxxx hoặc +84xxxxxxxxx. */
const VN_PHONE = /^(?:\+84|84|0)(?:3|5|7|8|9|2\d)\d{7,8}$/;

export const vnPhone = z
  .string({ error: "Vui lòng nhập số điện thoại" })
  .trim()
  .transform((v) => v.replace(/[\s.-]/g, ""))
  .pipe(z.string().regex(VN_PHONE, "Số điện thoại chưa đúng định dạng"));

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** Chuyển danh sách issue (Zod / Standard Schema) thành map { field: message } — lỗi đầu tiên mỗi trường. */
export function issuesToFieldErrors<T>(
  issues: ReadonlyArray<{
    message: string;
    path?: ReadonlyArray<PropertyKey | { key: PropertyKey }>;
  }>,
): FieldErrors<T> {
  const result: Record<string, string> = {};
  for (const issue of issues) {
    const first = issue.path?.[0];
    const key = typeof first === "object" && first !== null ? first.key : first;
    if (key !== undefined && !(String(key) in result)) result[String(key)] = issue.message;
  }
  return result as FieldErrors<T>;
}

export function toFieldErrors<T>(error: z.ZodError<T>): FieldErrors<T> {
  return issuesToFieldErrors<T>(error.issues);
}
