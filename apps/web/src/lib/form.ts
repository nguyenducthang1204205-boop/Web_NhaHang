/** Đọc FormData thành object thuần để đưa vào schema. */
export function formDataToObject(form: HTMLFormElement) {
  return Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
}
