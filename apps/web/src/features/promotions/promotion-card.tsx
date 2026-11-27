import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import type { Promotion } from "@nha-hang-668/shared";

interface PromotionCardProps {
  promotion: Promotion;
  /** "featured": bố cục ngang 2 cột, chữ lớn — dùng cho ưu đãi nổi bật đầu trang. */
  layout?: "default" | "featured";
  className?: string;
}

export function PromotionCard({ promotion, layout = "default", className }: PromotionCardProps) {
  const featured = layout === "featured";

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-card border border-border bg-surface transition-[border-color,transform] duration-500 ease-out-expo hover:-translate-y-1 hover:border-primary/40",
        featured && "md:grid md:grid-cols-2",
        className,
      )}
    >
      <div
        className={cn(
          "relative aspect-[16/10] overflow-hidden",
          featured && "md:aspect-auto md:min-h-[26rem]",
        )}
      >
        <Image
          src={promotion.image.src}
          alt={promotion.image.alt}
          fill
          sizes={
            featured
              ? "(min-width: 768px) 50vw, 100vw"
              : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 90vw"
          }
          className="object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/40 via-transparent" />
        {promotion.badge ? (
          <span className="absolute top-4 left-4 rounded-full bg-accent px-3 py-1 text-xs font-bold tracking-wider text-ink-950 uppercase">
            {promotion.badge}
          </span>
        ) : null}
      </div>
      <div
        className={cn("flex flex-1 flex-col gap-3 p-6", featured && "md:justify-center md:p-12")}
      >
        <p className="text-xs tracking-[0.2em] text-subtle uppercase">
          <time dateTime={promotion.publishedAt}>{formatDate(promotion.publishedAt)}</time>
          {promotion.validUntil ? <> · Đến {formatDate(promotion.validUntil)}</> : null}
        </p>
        <h3
          className={cn(
            "font-display text-2xl leading-tight font-medium",
            featured && "md:text-4xl lg:text-5xl",
          )}
        >
          <Link href={`/uu-dai/${promotion.slug}`} className="after:absolute after:inset-0">
            {promotion.title}
          </Link>
        </h3>
        <p
          className={cn(
            "text-sm leading-relaxed text-muted",
            featured ? "md:text-base" : "line-clamp-2",
          )}
        >
          {promotion.excerpt}
        </p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-primary md:mt-4">
          Xem chi tiết
          <ArrowUpRight
            className="size-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden
          />
        </span>
      </div>
    </article>
  );
}
