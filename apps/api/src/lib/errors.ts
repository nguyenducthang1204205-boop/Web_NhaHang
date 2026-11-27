import type { ApiErrorBody } from "@nha-hang-668/shared";
import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";

/** Lỗi HTTP có chủ đích (thông báo tiếng Việt hiển thị được cho người dùng). */
export class HttpError extends Error {
  constructor(
    public readonly status: ContentfulStatusCode,
    message: string,
    public readonly errors?: Record<string, string>,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const notFound = (message = "Không tìm thấy tài nguyên") => new HttpError(404, message);

/** Lỗi nghiệp vụ gắn với một trường cụ thể (hiển thị ngay dưới ô nhập ở web). */
export const fieldError = (field: string, message: string) =>
  new HttpError(422, message, { [field]: message });

/**
 * Chuẩn hoá MỌI lỗi về một định dạng duy nhất (ApiErrorBody) để client xử lý thống nhất,
 * và không bao giờ lộ stack trace / chi tiết nội bộ ra ngoài.
 */
export function handleError(error: unknown, c: Context) {
  if (error instanceof HttpError) {
    const body: ApiErrorBody = { statusCode: error.status, message: error.message };
    if (error.errors) body.errors = error.errors;
    return c.json(body, error.status);
  }
  console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
  const body: ApiErrorBody = {
    statusCode: 500,
    message: "Hệ thống đang bận, vui lòng thử lại sau",
  };
  return c.json(body, 500);
}

export function handleNotFound(c: Context) {
  const body: ApiErrorBody = { statusCode: 404, message: "Không tìm thấy tài nguyên" };
  return c.json(body, 404);
}

/** Lỗi trùng khoá unique của Prisma (P2002) — kiểm tra theo mã, không phụ thuộc lớp lỗi của runtime. */
export const isUniqueViolation = (error: unknown) =>
  typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
