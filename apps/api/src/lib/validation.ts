import { issuesToFieldErrors } from "@nha-hang-668/shared";
import type { Context } from "hono";
import type { z } from "zod";

import { HttpError } from "./errors.js";

/**
 * Validate bằng chính schema Zod từ @nha-hang-668/shared (cùng schema mà web dùng ở trình duyệt).
 * Lỗi trả về 422 theo định dạng ApiErrorBody, kèm lỗi theo từng trường.
 */
export function validate<S extends z.ZodType>(schema: S, value: unknown): z.output<S> {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new HttpError(
      422,
      "Vui lòng kiểm tra lại thông tin",
      issuesToFieldErrors(parsed.error.issues) as Record<string, string>,
    );
  }
  return parsed.data;
}

/** Đọc body JSON rồi validate. Body không phải JSON → 400. */
export async function readJson<S extends z.ZodType>(c: Context, schema: S): Promise<z.output<S>> {
  let raw: unknown;
  try {
    raw = await c.req.json();
  } catch {
    throw new HttpError(400, "Dữ liệu gửi lên không hợp lệ");
  }
  return validate(schema, raw);
}

/** Đọc query string rồi validate. */
export const readQuery = <S extends z.ZodType>(c: Context, schema: S): z.output<S> =>
  validate(schema, c.req.query());
