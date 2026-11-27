import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge cần biết các token tuỳ biến trong globals.css (@theme),
 * nếu không nó sẽ hiểu nhầm `text-display-md` là màu chữ và xoá mất khi gặp `text-foreground`.
 * ➜ Thêm token mới vào @theme thì nhớ khai báo ở đây.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display-xl", "display-lg", "display-md"],
      radius: ["card", "pill"],
      shadow: ["glow", "lift"],
    },
  },
});

/** Gộp className có điều kiện và loại bỏ class Tailwind xung đột. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
