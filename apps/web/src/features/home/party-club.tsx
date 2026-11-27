import { Check, Crown, PartyPopper } from "lucide-react";
import Image from "next/image";

import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Eyebrow } from "@/components/ui/section-heading";
import { ReservationButton } from "@/features/reservation/reservation-button";
import { getContactInfo, getSiteImages } from "@/lib/data";

// ⚠️ Nội dung mẫu — chỉnh quyền lợi tiệc & hội viên cho đúng chính sách thật.
const partyPerks = [
  "Phòng VIP riêng tư 10 – 40 khách, sảnh tiệc tới 300 khách",
  "Âm thanh, mic, máy chiếu và MC theo yêu cầu",
  "Trang trí sinh nhật, kỷ niệm, tất niên miễn phí",
  "Thực đơn set tiệc linh hoạt theo ngân sách",
];

const clubPerks = [
  "Giảm đến 10% mỗi hoá đơn cho hội viên",
  "Tặng nồi lẩu gạch tôm nhỏ dịp sinh nhật",
  "Ưu tiên giữ bàn tối cuối tuần & ngày lễ",
  "Nhận ưu đãi độc quyền sớm nhất qua Zalo",
];

function PerkList({ perks }: { perks: string[] }) {
  return (
    <ul className="mt-6 flex flex-col gap-3">
      {perks.map((perk) => (
        <li key={perk} className="flex items-start gap-3 text-body">
          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-night-950 text-rice-50">
            <Check className="size-3" aria-hidden strokeWidth={3} />
          </span>
          {perk}
        </li>
      ))}
    </ul>
  );
}

/** Hai khối dịch vụ: đặt tiệc trọn gói & chương trình hội viên. */
export async function PartyClub() {
  const img = await getSiteImages();
  const contact = await getContactInfo();
  return (
    <section aria-label="Dịch vụ tiệc và hội viên" className="container-page pb-16 md:pb-24">
      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal className="group relative isolate flex min-h-[28rem] flex-col justify-end overflow-hidden card-brutal p-8 md:p-12">
          <Image
            src={img["home.party"].src}
            alt={img["home.party"].alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="-z-10 object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-105"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/90 to-background/65" />
          <Eyebrow>
            <PartyPopper className="size-4" aria-hidden />
            Dịch vụ tiệc
          </Eyebrow>
          <h2 className="mt-5 font-display text-display-md uppercase">
            Tiệc tùng <em className="text-gradient-gold">hết nấc</em>, chủ tiệc nhàn tênh
          </h2>
          <PerkList perks={partyPerks} />
          <div className="mt-8 flex flex-wrap gap-3">
            <ReservationButton options={{ note: "Đặt tiệc — cần tư vấn thực đơn & không gian" }}>
              Đặt tiệc ngay
            </ReservationButton>
            <ButtonLink href={contact.hotlineHref} variant="outline">
              Tư vấn {contact.hotline}
            </ButtonLink>
          </div>
        </Reveal>

        <Reveal
          delay={120}
          className="relative isolate flex flex-col justify-end overflow-hidden card-brutal bg-surface-raised p-8 md:p-12"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-primary/20 blur-3xl"
          />
          <p
            aria-hidden
            className="pointer-events-none absolute top-6 right-8 -z-10 font-display text-[9rem] leading-none font-semibold text-primary/10 md:text-[12rem]"
          >
            668
          </p>
          <Eyebrow>
            <Crown className="size-4" aria-hidden />
            Hội Tôm Sông 668
          </Eyebrow>
          <h2 className="relative mt-5 font-display text-display-md uppercase">
            Anh em chung nồi, <em className="text-gradient-gold">ưu đãi</em> chung vui
          </h2>
          <p className="relative mt-4 max-w-lg text-muted">
            Quan tâm Zalo Official của 668 để trở thành hội viên — miễn phí, kích hoạt ngay lần ghé
            quán tiếp theo.
          </p>
          <PerkList perks={clubPerks} />
          <div className="relative mt-8">
            <ButtonLink href={contact.zalo} target="_blank" rel="noreferrer" variant="accent">
              Tham gia qua Zalo
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
