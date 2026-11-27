import { slugify } from "@nha-hang-668/shared";

/**
 * Sinh id/slug dễ đọc từ tên ("Lẩu Gạch Tôm" → "lau-gach-tom"), tự thêm hậu tố -2, -3…
 * nếu đã tồn tại. `fallback` dùng khi tên không còn ký tự hợp lệ nào.
 */
export async function uniqueSlug(
  name: string,
  exists: (candidate: string) => Promise<boolean>,
  fallback = "muc",
): Promise<string> {
  const base = slugify(name) || fallback;
  if (!(await exists(base))) return base;
  for (let n = 2; n < 1000; n++) {
    const candidate = `${base}-${n}`;
    if (!(await exists(candidate))) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}
