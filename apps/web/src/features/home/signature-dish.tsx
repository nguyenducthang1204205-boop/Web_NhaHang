import { Flame, Shrimp, Soup } from "lucide-react";
import Image from "next/image";

import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { ReservationButton } from "@/features/reservation/reservation-button";
import { formatCurrency } from "@/lib/format";
import type { MenuItem } from "@nha-hang-668/shared";
import { getSiteImages } from "@/lib/data";

const steps = [
  {
    icon: Shrimp,
    title: "Tôm sông chọn lọc",
    text: "Nhập từ hộ đánh bắt vùng sông Hồng mỗi sáng sớm. Không đạt độ tươi — không vào bếp.",
  },
  {
    icon: Flame,
    title: "Gạch tôm phi thủ công",
    text: "Tách gạch bằng tay, phi cùng mỡ hành trên lửa nhỏ để giữ màu vàng son tự nhiên.",
  },
  {
    icon: Soup,
    title: "Nước dùng 12 giờ",
    text: "Ninh từ xương ống và đầu tôm, ngọt thanh tự nhiên — không bột ngọt công nghiệp.",
  },
];

export async function SignatureDish({ dish }: { dish: MenuItem }) {
  const img = await getSiteImages();
  return (
    <section id="signature" aria-labelledby="signature-title" className="relative py-16 md:py-24">
      <div className="container-page grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        {/* Ảnh */}
        <Reveal className="relative lg:col-span-6">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-lift lg:aspect-auto lg:h-[min(72svh,40rem)]">
            <Image
              src={img["home.signature"].src}
              alt={img["home.signature"].alt}
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/35 via-transparent" />
          </div>
          <div className="absolute -right-4 -bottom-8 hidden w-40 overflow-hidden rounded-card border-4 border-background shadow-lift sm:block lg:-right-12 xl:w-48">
            <div className="relative aspect-square">
              <Image
                src={img["home.signature-inset"].src}
                alt={img["home.signature-inset"].alt}
                fill
                sizes="224px"
                className="object-cover"
              />
            </div>
          </div>
          <div className="absolute top-6 left-6 rounded-2xl border border-border-strong bg-surface/85 px-5 py-4 shadow-lift backdrop-blur-xl">
            <p className="text-xs tracking-[0.25em] text-subtle uppercase">Signature</p>
            <p className="mt-1 font-display text-3xl text-primary">{formatCurrency(dish.price)}</p>
            <p className="text-xs text-muted">{dish.unit}</p>
          </div>
        </Reveal>

        {/* Nội dung */}
        <div className="lg:col-span-6">
          <SectionHeading
            eyebrow="Món tạo nên tên tuổi"
            size="md"
            title={
              <>
                Một nồi lẩu,
                <br />
                <em className="text-gradient-gold">mười hai giờ</em> chờ đợi
              </>
            }
            description={dish.description}
          />

          <ol className="mt-8 flex flex-col">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <Reveal
                as="li"
                key={title}
                delay={i * 120}
                className="group flex gap-6 border-t border-border py-4 last:border-b"
              >
                <span className="font-display text-lg text-subtle tabular-nums">0{i + 1}</span>
                <div className="flex-1">
                  <h3 className="flex items-center gap-3 text-lg font-semibold">
                    <Icon className="size-5 text-accent" aria-hidden />
                    {title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ReservationButton size="lg" options={{ note: `Muốn thưởng thức: ${dish.name}` }}>
              Đặt bàn thưởng thức
            </ReservationButton>
            <ButtonLink href="/thuc-don" variant="ghost" size="lg">
              Xem thực đơn đầy đủ →
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
