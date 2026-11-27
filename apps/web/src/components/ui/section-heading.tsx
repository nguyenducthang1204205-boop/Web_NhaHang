import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Reveal } from "./reveal";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "paper";
  className?: string;
  /** Thẻ heading — mặc định h2 để giữ đúng cấu trúc tài liệu. */
  as?: "h1" | "h2";
  /** id cho heading — dùng với aria-labelledby của section. */
  id?: string;
  /** Cỡ tiêu đề: "lg" (mặc định) hoặc "md" cho bố cục hai cột để cả khối vừa một màn hình. */
  size?: "lg" | "md";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
  className,
  as: Heading = "h2",
  id,
  size = "lg",
}: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        "flex max-w-3xl flex-col gap-5",
        align === "center" && "mx-auto items-center text-center",
        className,
      )}
    >
      {eyebrow ? <Eyebrow tone={tone}>{eyebrow}</Eyebrow> : null}
      <Heading
        id={id}
        className={cn(
          "font-display uppercase",
          size === "md" ? "text-display-md" : "text-display-lg",
          tone === "paper" ? "text-on-paper" : "text-foreground",
        )}
      >
        {title}
      </Heading>
      {description ? (
        <p
          className={cn(
            "max-w-2xl text-base leading-relaxed md:text-lg",
            tone === "paper" ? "text-on-paper-muted" : "text-muted",
          )}
        >
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}

export function Eyebrow({
  children,
  tone = "dark",
  className,
}: {
  children: ReactNode;
  tone?: "dark" | "paper";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-2 rounded-pill border-2 border-night-950 bg-surface px-3.5 py-1.5 text-xs font-extrabold tracking-[0.12em] text-night-950 uppercase",
        tone === "paper" && "bg-brand",
        className,
      )}
    >
      <span aria-hidden className="size-2 rounded-full bg-brand" />
      {children}
    </span>
  );
}
