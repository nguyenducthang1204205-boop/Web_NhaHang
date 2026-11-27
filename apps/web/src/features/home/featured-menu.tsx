import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Eyebrow } from "@/components/ui/section-heading";
import { AddToOrderButton } from "@/features/menu/add-to-order-button";
import { MenuTags } from "@/features/menu/menu-tags";
import { formatCurrency } from "@/lib/format";
import type { MenuItem } from "@nha-hang-668/shared";

/**
 * "Món mới ra lò": lưới 4 cột (điện thoại 2 cột) thẻ món gọn — ảnh vuông, một nhãn,
 * tên, giá và nút Đặt. Danh sách do trang chủ chọn sẵn (tối đa 8 món).
 */
export function FeaturedMenu({ items }: { items: MenuItem[] }) {
  return (
    <section aria-labelledby="featured-title" className="py-16 md:py-24">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-4">
            <Eyebrow>Thực đơn</Eyebrow>
            <h2 id="featured-title" className="font-display text-display-lg uppercase">
              Món mới <em className="text-gradient-gold">ra lò</em>
            </h2>
          </div>
          <ButtonLink href="/thuc-don" variant="outline" className="self-start sm:self-auto">
            Xem thực đơn
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {items.map((item, i) => (
            <Reveal as="li" key={item.id} delay={(i % 4) * 70} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden card-brutal rounded-[1.25rem] bg-surface shadow-brutal-sm transition-[transform,box-shadow] duration-200 hover:-translate-1 hover:shadow-brutal sm:shadow-[6px_6px_0_var(--color-night-950)]">
                <div className="relative aspect-square border-b-[3px] border-night-950 bg-rice-100 lg:aspect-[4/3]">
                  {item.image ? (
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      sizes="(min-width: 1024px) 22vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : null}
                  <MenuTags
                    tags={item.tags?.slice(0, 1)}
                    className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-3 sm:p-3.5">
                  <h3 className="font-display text-base leading-[1.15] uppercase sm:text-xl">
                    <Link
                      href={`/thuc-don#${item.categoryId}`}
                      className="after:absolute after:inset-0"
                    >
                      {item.name}
                    </Link>
                  </h3>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-lg tabular-nums sm:text-xl">
                      {formatCurrency(item.price)}
                    </span>
                    <AddToOrderButton itemId={item.id} itemName={item.name} compact />
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
