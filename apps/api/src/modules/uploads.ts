import type { UploadResponse } from "@nha-hang-668/shared";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";

import type { AppEnv } from "../env.js";
import { HttpError } from "../lib/errors.js";
import { adminOnly } from "../lib/middleware.js";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

type ImageExt = "jpg" | "png" | "webp" | "avif";

const CONTENT_TYPES: Record<ImageExt, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

const ascii = (buf: Uint8Array, start: number, end: number) =>
  String.fromCharCode(...buf.subarray(start, end));

/**
 * Nhận diện định dạng qua "magic bytes" của nội dung — không tin đuôi file hay
 * Content-Type do trình duyệt gửi lên (chặn file giả dạng ảnh).
 */
function detectImageType(buf: Uint8Array): ImageExt | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((b, i) => buf[i] === b)) return "png";
  if (ascii(buf, 0, 4) === "RIFF" && ascii(buf, 8, 12) === "WEBP") return "webp";
  if (ascii(buf, 4, 8) === "ftyp" && /^avi[fs]$/.test(ascii(buf, 8, 12))) return "avif";
  return null;
}

/** Tên file do API sinh ra: <thời-gian>-<ngẫu-nhiên>.<đuôi> */
const FILE_NAME = /^[a-z0-9]+-[a-f0-9]{8}\.(jpg|png|webp|avif)$/;

const tooLarge = () => new HttpError(413, "File quá lớn (tối đa 5MB)");

/** Tải ảnh lên (lưu vào R2) — nằm dưới /api/v1. */
export const uploadRoutes = new Hono<AppEnv>().post(
  "/admin/uploads",
  adminOnly,
  // Phần dư cho multipart header; kiểm tra chính xác kích thước file ở dưới.
  bodyLimit({
    maxSize: MAX_UPLOAD_BYTES + 512 * 1024,
    onError: () => {
      throw tooLarge();
    },
  }),
  async (c) => {
    let file: File | string | null = null;
    try {
      file = (await c.req.formData()).get("file");
    } catch {
      throw new HttpError(400, "Vui lòng chọn một file ảnh");
    }
    if (!file || typeof file === "string") throw new HttpError(400, "Vui lòng chọn một file ảnh");
    if (file.size > MAX_UPLOAD_BYTES) throw tooLarge();

    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = detectImageType(bytes);
    if (!ext) throw new HttpError(400, "Chỉ chấp nhận ảnh JPG, PNG, WebP hoặc AVIF");

    const name = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    await c.env.UPLOADS.put(name, bytes, {
      httpMetadata: { contentType: CONTENT_TYPES[ext] },
    });
    return c.json<UploadResponse>({ path: `/uploads/${name}` }, 201);
  },
);

/**
 * Phục vụ ảnh đã tải lên: GET /uploads/<tên-file> (ngoài prefix /api).
 * Tên file là duy nhất → cache 30 ngày, "immutable". Dùng Cache API của Cloudflare khi có
 * (không hoạt động trên tên miền *.workers.dev — khi gắn tên miền riêng sẽ tự có hiệu lực).
 */
export const mediaRoutes = new Hono<AppEnv>().on(["GET", "HEAD"], "/uploads/:name", async (c) => {
  const name = c.req.param("name");
  if (!FILE_NAME.test(name)) throw new HttpError(404, "Không tìm thấy ảnh");

  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const cacheKey = new Request(c.req.url, { method: "GET" });
  const cached = await cache?.match(cacheKey);
  if (cached) return cached;

  const object = await c.env.UPLOADS.get(name);
  if (!object) throw new HttpError(404, "Không tìm thấy ảnh");

  const headers = new Headers({
    "Content-Type": object.httpMetadata?.contentType ?? "application/octet-stream",
    "Cache-Control": "public, max-age=2592000, immutable",
    ETag: object.httpEtag,
    "Cross-Origin-Resource-Policy": "cross-origin",
    "X-Content-Type-Options": "nosniff",
  });
  const response = new Response(c.req.method === "HEAD" ? null : object.body, { headers });

  if (cache && c.req.method === "GET") {
    const toCache = cache.put(cacheKey, response.clone());
    try {
      c.executionCtx.waitUntil(toCache);
    } catch {
      await toCache;
    }
  }
  return response;
});
