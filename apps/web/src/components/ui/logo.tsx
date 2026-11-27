import Link from "next/link";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

/** Biểu tượng: vòng ấn vàng + "668" + sóng nước (sông) — vẽ bằng SVG, sắc nét mọi kích thước. */
export function LogoMark({ className, id = "logo" }: { className?: string; id?: string }) {
  const gradientId = `${id}-gold`;
  const fill = `url(#${gradientId})`;
  return (
    <svg viewBox="0 0 64 64" className={cn("size-11", className)} aria-hidden>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a88343" />
          <stop offset="0.55" stopColor="#c04b1d" />
          <stop offset="1" stopColor="#8f3613" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="none" stroke={fill} strokeWidth="1.5" />
      <circle cx="32" cy="32" r="26" fill="none" stroke={fill} strokeWidth="0.6" opacity="0.6" />
      <text
        x="32"
        y="35"
        textAnchor="middle"
        fontFamily="var(--font-anton), Impact, sans-serif"
        fontSize="20"
        fontWeight="400"
        fill={fill}
        letterSpacing="0.5"
      >
        668
      </text>
      <path
        d="M17 43c3-2.2 6-2.2 9 0s6 2.2 9 0 6-2.2 9 0 3.4 1.6 3.6 1.4M20 48c2.6-1.6 5.2-1.6 7.8 0s5.2 1.6 7.8 0 5.2-1.6 7.8 0"
        fill="none"
        stroke={fill}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Logo chữ kiểu biển hiệu: "668." Anton cỡ lớn + dòng phụ.
 * `tone="light"` dùng trên nền tối (footer).
 */
export function Logo({
  className,
  tone = "dark",
}: {
  className?: string;
  id?: string;
  tone?: "dark" | "light";
}) {
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} — Trang chủ`}
      className={cn(
        "group flex items-end gap-2.5",
        tone === "light" ? "text-rice-50" : "text-foreground",
        className,
      )}
    >
      <span className="font-display text-[2.6rem] leading-[0.8] transition-transform duration-300 group-hover:-rotate-3">
        668<span className="text-brand">.</span>
      </span>
      <span className="flex flex-col pb-0.5 text-[0.62rem] leading-tight font-extrabold tracking-[0.18em] uppercase">
        <span>Lẩu gạch</span>
        <span>tôm sông</span>
      </span>
    </Link>
  );
}
