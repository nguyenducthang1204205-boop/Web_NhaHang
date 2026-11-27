import { ChevronDown, Quote } from "lucide-react";
import Image from "next/image";

import { PageHero } from "@/components/layout/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/ui/reveal";
import { FinalCta } from "@/features/home/final-cta";
import { getSiteImages, getStory } from "@/lib/data";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Câu chuyện 668",
  description:
    "Câu chuyện thương hiệu Nhà Hàng 668 Lẩu Gạch Tôm Sông (trước đây là Nhà hàng Luân Béo) — từ ký ức nồi lẩu quê bên sông đến nhà hàng được yêu mến tại Khu ẩm thực Lê Hồng Phong, Phổ Yên, Thái Nguyên.",
  path: "/cau-chuyen",
});

export default async function StoryPage() {
  const img = await getSiteImages();
  const { intro, sections, faq } = await getStory();

  return (
    <>
      <PageHero
        eyebrow={intro.eyebrow}
        title={intro.title}
        description={intro.lead}
        image={img["page.story"].src}
        breadcrumbs={[{ label: "Trang chủ", href: "/" }, { label: "Câu chuyện 668" }]}
      />

      <div className="container-page grid gap-12 pb-24 lg:grid-cols-12 lg:gap-16">
        {/* Mục lục — như bài viết tham khảo, giúp đọc lướt & SEO (jump links) */}
        <aside className="lg:col-span-3">
          <nav
            aria-labelledby="toc-title"
            className="sticky top-32 rounded-card border border-border bg-surface p-6"
          >
            <h2
              id="toc-title"
              className="text-xs font-semibold tracking-[0.3em] text-primary uppercase"
            >
              Mục lục
            </h2>
            <ol className="mt-5 flex flex-col gap-3 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="flex gap-3 text-body transition-colors hover:text-primary"
                  >
                    <span className="text-subtle tabular-nums">0{i + 1}</span>
                    {s.title}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#faq"
                  className="flex gap-3 text-body transition-colors hover:text-primary"
                >
                  <span className="text-subtle tabular-nums">0{sections.length + 1}</span>
                  Câu hỏi thường gặp
                </a>
              </li>
            </ol>
          </nav>
        </aside>

        <article className="flex flex-col gap-24 lg:col-span-9">
          {sections.map((section, i) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
              className="scroll-mt-32"
            >
              <Reveal>
                <p className="font-display text-lg text-subtle tabular-nums">0{i + 1}</p>
                <h2
                  id={`${section.id}-title`}
                  className="mt-2 font-display text-display-md font-medium"
                >
                  {section.title}
                </h2>
              </Reveal>

              <div className="mt-8 grid gap-10 md:grid-cols-2 md:items-start">
                <div
                  className={`flex flex-col gap-5 text-lg leading-relaxed text-body ${section.image ? "" : "md:col-span-2 md:max-w-3xl"}`}
                >
                  {section.paragraphs.map((p, j) => (
                    <Reveal as="p" key={j} delay={j * 80}>
                      {p}
                    </Reveal>
                  ))}
                </div>
                {section.image ? (
                  <Reveal
                    delay={120}
                    className={`relative aspect-[4/5] overflow-hidden rounded-card ${i % 2 ? "md:order-first" : ""}`}
                  >
                    <Image
                      src={section.image.src}
                      alt={section.image.alt}
                      fill
                      sizes="(min-width: 1024px) 35vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </Reveal>
                ) : null}
              </div>

              {section.pullQuote ? (
                <Reveal
                  as="blockquote"
                  className="relative mt-12 rounded-card border border-primary/30 bg-gradient-to-br from-primary/10 to-accent/5 p-10 md:p-14"
                >
                  <Quote className="size-10 text-primary" aria-hidden />
                  <p className="mt-6 font-display text-3xl leading-snug italic md:text-4xl">
                    {section.pullQuote}
                  </p>
                </Reveal>
              ) : null}
            </section>
          ))}

          <section id="faq" aria-labelledby="faq-title" className="scroll-mt-32">
            <h2 id="faq-title" className="font-display text-display-md font-medium">
              Câu hỏi thường gặp
            </h2>
            <div className="mt-8 flex flex-col">
              {faq.map((item) => (
                <details
                  key={item.question}
                  className="group border-b border-border py-6 first:border-t"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <ChevronDown
                      className="size-5 shrink-0 text-primary transition-transform duration-300 group-open:rotate-180"
                      aria-hidden
                    />
                  </summary>
                  <p className="mt-4 max-w-3xl leading-relaxed text-muted">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>
        </article>
      </div>

      <FinalCta title="Đến 668 để cảm nhận câu chuyện" />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
    </>
  );
}
