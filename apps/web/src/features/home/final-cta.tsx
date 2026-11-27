import { CalendarDays, Phone } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { ReservationButton } from "@/features/reservation/reservation-button";
import { getContactInfo } from "@/lib/data";

/** Khối kêu gọi đặt bàn cuối trang: tấm "tem" cam lớn, viền mực, bóng khối. */
export async function FinalCta({
  title = "Hẹn nhau ở 668",
  description = "Giữ chỗ trước để không phải chờ — đặc biệt tối thứ Sáu, cuối tuần và ngày lễ.",
}: {
  title?: string;
  description?: string;
}) {
  const contact = await getContactInfo();
  return (
    <section aria-labelledby="cta-title" className="container-page pb-16 md:pb-24">
      <Reveal className="relative overflow-hidden rounded-[2rem] border-4 border-night-950 bg-brand px-6 py-14 text-on-brand shadow-brutal-lg sm:px-12 md:py-20">
        <p
          aria-hidden
          className="pointer-events-none absolute -right-6 -bottom-10 font-display text-[12rem] leading-none text-night-950/10 select-none md:text-[18rem]"
        >
          668
        </p>
        <div className="relative max-w-3xl">
          <h2 id="cta-title" className="font-display text-display-lg uppercase">
            {title}
          </h2>
          <p className="mt-6 max-w-xl text-lg font-semibold">{description}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ReservationButton size="lg">
              <CalendarDays className="size-5" aria-hidden />
              Đặt bàn trực tuyến
            </ReservationButton>
            <ButtonLink href={contact.hotlineHref} variant="outline" size="lg">
              <Phone className="size-5" aria-hidden />
              {contact.hotline}
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
