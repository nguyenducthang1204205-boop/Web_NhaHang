import { Clock, Mail, MessageCircle, Phone, PartyPopper } from "lucide-react";

import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { ContactForm } from "@/features/contact/contact-form";
import { ReservationButton } from "@/features/reservation/reservation-button";
import { createMetadata } from "@/lib/seo";
import type { ContactInfo } from "@/lib/contact";
import { getContactInfo, getSiteImages } from "@/lib/data";

export const metadata = createMetadata({
  title: "Liên hệ",
  description:
    "Liên hệ Nhà Hàng 668: hotline đặt bàn, đặt tiệc công ty, góp ý dịch vụ và hợp tác. Phản hồi nhanh trong 24 giờ.",
  path: "/lien-he",
});

const channelsFor = (contact: ContactInfo) => [
  {
    icon: Phone,
    title: "Hotline đặt bàn",
    value: contact.hotline,
    href: contact.hotlineHref,
  },
  {
    icon: MessageCircle,
    title: "Zalo",
    value: "Nhắn tin tư vấn",
    href: contact.zalo,
  },
  {
    icon: Mail,
    title: "Email",
    value: contact.email,
    href: `mailto:${contact.email}`,
  },
  { icon: Clock, title: "Giờ mở cửa", value: contact.openingHours },
];

export default async function ContactPage() {
  const img = await getSiteImages();
  const channels = channelsFor(await getContactInfo());
  return (
    <>
      <PageHero
        eyebrow="Liên hệ"
        title={
          <>
            Chúng tôi luôn <em className="text-gradient-gold">lắng nghe</em>
          </>
        }
        description="Đặt bàn, đặt tiệc, góp ý hay hợp tác — hãy để lại lời nhắn, đội ngũ 668 sẽ phản hồi sớm nhất."
        image={img["page.contact"].src}
        breadcrumbs={[{ label: "Trang chủ", href: "/" }, { label: "Liên hệ" }]}
      />

      <div className="container-page grid gap-12 pb-24 md:pb-32 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col gap-4 lg:col-span-5">
          {channels.map(({ icon: Icon, title, value, href }, i) => {
            const content = (
              <>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-xs tracking-[0.2em] text-subtle uppercase">
                    {title}
                  </span>
                  <span className="mt-1 block text-lg font-semibold">{value}</span>
                </span>
              </>
            );
            return (
              <Reveal key={title} delay={i * 80}>
                {href ? (
                  <a
                    href={href}
                    {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                    className="flex items-center gap-5 rounded-card border border-border bg-surface p-6 transition-colors hover:border-primary/50"
                  >
                    {content}
                  </a>
                ) : (
                  <div className="flex items-center gap-5 rounded-card border border-border bg-surface p-6">
                    {content}
                  </div>
                )}
              </Reveal>
            );
          })}

          <Reveal
            delay={320}
            className="mt-4 rounded-card border border-primary/30 bg-gradient-to-br from-primary/10 to-accent/10 p-8"
          >
            <div id="dat-tiec" className="scroll-mt-32">
              <PartyPopper className="size-8 text-primary" aria-hidden />
              <h2 className="mt-4 font-display text-3xl">Đặt tiệc & sự kiện</h2>
              <p className="mt-3 text-body">
                Tiệc công ty, sinh nhật, liên hoan 20 – 300 khách. Thực đơn may đo, phòng riêng, âm
                thanh – màn chiếu theo yêu cầu.
              </p>
              <ReservationButton
                className="mt-6"
                options={{ note: "Tôi muốn được tư vấn đặt tiệc/sự kiện." }}
              >
                Yêu cầu tư vấn tiệc
              </ReservationButton>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <h2 className="sr-only">Gửi lời nhắn</h2>
          <ContactForm />
        </div>
      </div>
    </>
  );
}
