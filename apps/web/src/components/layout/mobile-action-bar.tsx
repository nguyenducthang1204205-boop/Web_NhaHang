"use client";

import { CalendarDays, Phone } from "lucide-react";

import { ReservationButton } from "@/features/reservation/reservation-button";
import { useContactInfo } from "@/features/settings/contact-provider";

/** Thanh CTA cố định dưới màn hình di động — chuyển đổi cao nhất cho nhà hàng. */
export function MobileActionBar() {
  const contact = useContactInfo();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
      <div className="flex gap-3">
        <a
          href={contact.hotlineHref}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-border-strong text-sm font-semibold"
        >
          <Phone className="size-4 text-primary" aria-hidden />
          Gọi ngay
        </a>
        <ReservationButton className="h-12 flex-[1.4]">
          <CalendarDays className="size-4" aria-hidden />
          Đặt bàn
        </ReservationButton>
      </div>
    </div>
  );
}
