/** Đọc cột JSON (SQLite lưu mảng dạng chuỗi). Dữ liệu hỏng → trả mảng rỗng thay vì làm sập API. */
export function parseJsonArray<T = string>(
  value: string | null | undefined,
  allowed?: readonly T[],
): T[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return allowed ? (parsed.filter((v) => allowed.includes(v as T)) as T[]) : (parsed as T[]);
  } catch {
    return [];
  }
}

/** Date → "YYYY-MM-DD" */
export const toDateOnly = (date: Date) => date.toISOString().slice(0, 10);

export const paginationQuery = {
  page: 1,
  pageSize: 20,
  maxPageSize: 100,
} as const;
