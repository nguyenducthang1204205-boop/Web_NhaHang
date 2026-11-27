/** Kết quả trả về từ Server Action quản trị → form hiển thị lỗi theo từng ô / thông báo chung. */
export type FormState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string; errors?: Record<string, string> };

export const idleState: FormState = { status: "idle" };

/* ------------------------- Đọc FormData thành dữ liệu ------------------------ */

export const str = (fd: FormData, name: string) => {
  const v = fd.get(name);
  return typeof v === "string" ? v : "";
};

export const bool = (fd: FormData, name: string) => fd.get(name) === "on";

export const list = (fd: FormData, name: string) =>
  fd.getAll(name).filter((v): v is string => typeof v === "string");

/** Textarea mỗi dòng một mục (điều kiện áp dụng…). */
export const lines = (fd: FormData, name: string) =>
  str(fd, name)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/** Textarea các đoạn văn cách nhau bởi dòng trống. */
export const paragraphs = (fd: FormData, name: string) =>
  str(fd, name)
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter(Boolean);

/** Ô số tuỳ chọn: rỗng → null, chữ → NaN (để schema báo lỗi). */
export const optionalNumber = (fd: FormData, name: string) => {
  const v = str(fd, name).trim().replace(",", ".");
  return v === "" ? null : Number(v);
};
