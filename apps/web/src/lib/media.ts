/** URL API công khai — nơi phục vụ ảnh tải lên từ trang quản trị (/uploads/...). */
const PUBLIC_API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(
  /\/$/,
  "",
);

/** "/uploads/abc.webp" → "https://api.../uploads/abc.webp"; link ngoài giữ nguyên. */
export function resolveMediaUrl(src: string): string {
  return src.startsWith("/uploads/") ? `${PUBLIC_API_URL}${src}` : src;
}
