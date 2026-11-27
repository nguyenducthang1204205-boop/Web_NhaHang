import { Quote } from "lucide-react";
import Image from "next/image";

import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Eyebrow } from "@/components/ui/section-heading";
import { getSiteImages } from "@/lib/data";

/** Section nền giấy (sáng) tạo nhịp điệu thị giác giữa các section tối. */
export async function StoryTeaser() {
  const img = await getSiteImages();
  return (
    <section
      aria-labelledby="story-title"
      className="grain relative overflow-hidden bg-paper py-16 text-on-paper md:py-24"
    >
      <div className="container-page grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <Reveal className="relative lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] lg:aspect-auto lg:h-[min(70svh,38rem)]">
            <Image
              src={img["home.story"].src}
              alt={img["home.story"].alt}
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
          <p className="absolute -bottom-6 left-6 rounded-full bg-ink-900 px-6 py-3 font-display text-xl text-cream-50 italic">
            “Lộc lộc phát” — 6 · 6 · 8
          </p>
        </Reveal>

        <div className="lg:col-span-7">
          <Reveal>
            <Eyebrow tone="paper">Câu chuyện 668</Eyebrow>
            <h2 id="story-title" className="mt-5 font-display text-display-md font-medium">
              Từ một nồi lẩu quê đến bàn tiệc phố Phổ Yên
            </h2>
          </Reveal>

          <Reveal
            delay={120}
            as="blockquote"
            className="relative mt-8 border-l-2 border-roe-500 pl-8"
          >
            <Quote
              className="absolute -top-2 -left-5 size-10 fill-paper text-roe-500"
              aria-hidden
            />
            <p className="font-display text-3xl leading-snug text-ink-900 italic md:text-4xl">
              Chúng tôi không chỉ bán một nồi lẩu. Chúng tôi bán cảm giác được trở về nhà.
            </p>
            <footer className="mt-5 text-sm font-semibold tracking-[0.2em] text-on-paper-muted uppercase">
              — Người sáng lập Nhà Hàng 668
            </footer>
          </Reveal>

          <Reveal delay={200}>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-on-paper-muted">
              Lớn lên bên dòng sông Bắc Bộ, nơi tôm được đánh bắt mỗi sớm, người sáng lập mang theo
              ký ức về nồi lẩu gạch tôm của mẹ lên phố. 668 ra đời để gìn giữ hương vị ấy — bằng kỷ
              luật nguyên liệu và sự tận tâm của từng con người.
            </p>
            <ButtonLink href="/cau-chuyen" variant="paper" size="lg" className="mt-8">
              Đọc câu chuyện đầy đủ
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
