import { ChevronLeft, CircleCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function AdminPageHeader({
  title,
  description,
  back,
  actions,
}: {
  title: string;
  description?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back ? (
          <Link
            href={back.href}
            className="mb-2 inline-flex items-center gap-1 text-sm text-muted hover:text-primary"
          >
            <ChevronLeft className="size-4" aria-hidden />
            {back.label}
          </Link>
        ) : null}
        <h1 className="font-display text-4xl font-medium">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

/** Thông báo sau khi lưu (đọc từ ?saved=<tên>). */
export function SavedBanner({ name }: { name?: string }) {
  if (!name) return null;
  return (
    <p
      role="status"
      className="mb-6 flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success"
    >
      <CircleCheck className="size-4 shrink-0" aria-hidden />
      Đã lưu “{name}” — website đã cập nhật.
    </p>
  );
}

/** Ô trạng thái nhỏ (Đang bán, Ẩn, Hết hạn…). */
export function StatusPill({
  tone,
  children,
}: {
  tone: "success" | "muted" | "warning" | "primary";
  children: ReactNode;
}) {
  const tones = {
    success: "bg-success/10 text-success",
    muted: "bg-foreground/8 text-muted",
    warning: "bg-accent/20 text-gold-700",
    primary: "bg-primary/10 text-primary",
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/** Ảnh Unsplash: xin bản nhỏ cho ảnh thu nhỏ (ảnh gốc 1600px+ rất nặng). */
const thumbnailUrl = (src: string) =>
  src.includes("images.unsplash.com") ? src.replace(/([?&])w=\d+/, "$1w=160") : src;

/** Ảnh thu nhỏ trong bảng danh sách. */
export function Thumb({ src }: { src: string }) {
  return (
    <span className="relative block size-14 shrink-0 overflow-hidden rounded-lg bg-surface-raised">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumbnailUrl(src)}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
    </span>
  );
}
