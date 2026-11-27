import { ArrowRight } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { PromotionCard } from "@/features/promotions/promotion-card";
import type { Promotion } from "@nha-hang-668/shared";

export function PromotionsPreview({ promotions }: { promotions: Promotion[] }) {
  return (
    <section aria-labelledby="promo-title" className="py-16 md:py-24">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Ưu đãi đang diễn ra"
            id="promo-title"
            title={<>Lộc đến bàn tiệc</>}
            description="Combo tiết kiệm, quà sinh nhật và ưu đãi tiệc doanh nghiệp — cập nhật mỗi tháng."
          />
          <ButtonLink href="/uu-dai" variant="outline" className="self-start md:self-auto">
            Tất cả ưu đãi
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>

        {/* Mobile: cuộn ngang có snap · Desktop: lưới 3 cột */}
        <ul className="-mx-4 mt-10 no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {promotions.map((promo, i) => (
            <Reveal
              as="li"
              key={promo.slug}
              delay={i * 120}
              className="w-[85%] shrink-0 snap-start sm:w-[60%] md:w-auto"
            >
              <PromotionCard promotion={promo} className="h-full" />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
