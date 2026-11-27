"use client";

import { ArrowUp, MessageCircle, Phone } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import { useContactInfo } from "@/features/settings/contact-provider";

const itemStyles =
  "group relative grid size-14 cursor-pointer place-items-center rounded-full shadow-lift transition-transform duration-300 ease-out-expo hover:scale-110";

function Tooltip({ children }: { children: string }) {
  return (
    <span className="pointer-events-none absolute right-full mr-3 rounded-full bg-foreground px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
      {children}
    </span>
  );
}

/**
 * Cụm nút nổi góc phải (desktop): Zalo, hotline rung nhẹ, và nút lên đầu trang khi đã cuộn.
 * Trên di động đã có MobileActionBar nên ẩn đi để không che nội dung.
 */
export function FloatingActions() {
  const contact = useContactInfo();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 800);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed right-6 bottom-6 z-40 hidden flex-col items-end gap-3 lg:flex">
      <a
        href={contact.zalo}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat Zalo với nhà hàng"
        className={cn(itemStyles, "bg-[#0068ff] text-white")}
      >
        <MessageCircle className="size-6" aria-hidden />
        <span className="absolute -bottom-1 rounded-full bg-white px-1.5 text-[0.6rem] font-bold text-[#0068ff]">
          Zalo
        </span>
        <Tooltip>Chat Zalo</Tooltip>
      </a>

      <a
        href={contact.hotlineHref}
        aria-label={`Gọi hotline ${contact.hotline}`}
        className={cn(itemStyles, "bg-accent text-ink-950")}
      >
        <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-accent/50" />
        <Phone className="relative size-6 animate-ring" aria-hidden />
        <Tooltip>{`Hotline ${contact.hotline}`}</Tooltip>
      </a>

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Lên đầu trang"
        tabIndex={showTop ? 0 : -1}
        aria-hidden={!showTop}
        className={cn(
          itemStyles,
          "size-12 border border-border-strong bg-surface/90 text-primary backdrop-blur",
          showTop ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0",
        )}
      >
        <ArrowUp className="size-5" aria-hidden />
      </button>
    </div>
  );
}
