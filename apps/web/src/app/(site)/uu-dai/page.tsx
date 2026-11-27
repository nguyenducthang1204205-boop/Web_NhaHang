import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { PromotionCard } from "@/features/promotions/promotion-card";
import { getPromotions, getSiteImages } from "@/lib/data";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Ưu đãi & tin tức",
  description:
    "Ưu đãi mới nhất tại Nhà Hàng 668: combo lẩu gạch tôm, happy hour bia tươi, quà sinh nhật và ưu đãi tiệc doanh nghiệp.",
  path: "/uu-dai",
});

export default async function PromotionsPage() {
  const img = await getSiteImages();
  const promotions = await getPromotions();
  const [featured, ...rest] = promotions;

  return (
    <>
      <PageHero
        eyebrow="Ưu đãi & tin tức"
        title={
          <>
            Lộc đến <em className="text-gradient-gold">bàn tiệc</em>
          </>
        }
        description="Cập nhật chương trình ưu đãi, combo và sự kiện mới nhất của Nhà Hàng 668."
        image={img["page.promotions"].src}
        breadcrumbs={[{ label: "Trang chủ", href: "/" }, { label: "Ưu đãi" }]}
      />

      <section aria-label="Danh sách ưu đãi" className="container-page pb-24 md:pb-32">
        {featured ? (
          <Reveal>
            <PromotionCard promotion={featured} layout="featured" />
          </Reveal>
        ) : null}
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={i * 100}>
              <PromotionCard promotion={p} className="h-full" />
            </Reveal>
          ))}
        </ul>
      </section>
    </>
  );
}
