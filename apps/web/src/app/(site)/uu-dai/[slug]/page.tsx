import { CalendarDays, Check } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { PromotionCard } from "@/features/promotions/promotion-card";
import { ReservationButton } from "@/features/reservation/reservation-button";
import { getContactInfo, getPromotionBySlug, getPromotions } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { createMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const promo = await getPromotionBySlug(slug);
  if (!promo) return {};
  return createMetadata({
    title: promo.title,
    description: promo.excerpt,
    path: `/uu-dai/${promo.slug}`,
    image: promo.image.src,
  });
}

export default async function PromotionDetailPage({ params }: Props) {
  const contact = await getContactInfo();
  const { slug } = await params;
  const promo = await getPromotionBySlug(slug);
  if (!promo) notFound();

  const others = (await getPromotions()).filter((p) => p.slug !== promo.slug).slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow={promo.badge ?? "Ưu đãi"}
        title={promo.title}
        description={promo.excerpt}
        image={promo.image.src}
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Ưu đãi", href: "/uu-dai" },
          { label: promo.title },
        ]}
      />

      <article className="container-page grid gap-12 pb-24 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <Reveal className="relative aspect-[16/10] overflow-hidden rounded-[2rem]">
            <Image
              src={promo.image.src}
              alt={promo.image.alt}
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
          </Reveal>
          <div className="mt-12 flex flex-col gap-6 text-lg leading-relaxed text-body">
            {promo.body.map((paragraph, i) => (
              <Reveal as="p" key={i} delay={i * 80}>
                {paragraph}
              </Reveal>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-32 rounded-card border border-border bg-surface p-8">
            <dl className="grid grid-cols-2 gap-6 border-b border-border pb-6">
              <div>
                <dt className="text-xs tracking-[0.2em] text-subtle uppercase">Bắt đầu</dt>
                <dd className="mt-1 font-semibold">{formatDate(promo.publishedAt)}</dd>
              </div>
              <div>
                <dt className="text-xs tracking-[0.2em] text-subtle uppercase">Kết thúc</dt>
                <dd className="mt-1 font-semibold">
                  {promo.validUntil ? formatDate(promo.validUntil) : "Không giới hạn"}
                </dd>
              </div>
            </dl>

            {promo.terms?.length ? (
              <div className="py-6">
                <h2 className="font-display text-2xl">Điều kiện áp dụng</h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {promo.terms.map((term) => (
                    <li key={term} className="flex gap-3 text-sm text-body">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                      {term}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <ReservationButton size="lg" className="w-full" options={{ promotion: promo.title }}>
              <CalendarDays className="size-5" aria-hidden />
              Đặt bàn nhận ưu đãi
            </ReservationButton>
            <p className="mt-4 text-center text-sm text-muted">
              Hoặc gọi{" "}
              <a href={contact.hotlineHref} className="font-semibold text-primary">
                {contact.hotline}
              </a>
            </p>
          </div>
        </aside>
      </article>

      {others.length > 0 ? (
        <section aria-labelledby="others-title" className="container-page pb-24 md:pb-32">
          <h2 id="others-title" className="font-display text-display-md">
            Ưu đãi khác
          </h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => (
              <li key={p.slug}>
                <PromotionCard promotion={p} className="h-full" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
