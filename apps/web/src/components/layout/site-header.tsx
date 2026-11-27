"use client";

import { CalendarDays, Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Logo } from "@/components/ui/logo";
import { SocialIcon } from "@/components/ui/social-icon";
import { mainNav } from "@/config/navigation";
import { ReservationButton } from "@/features/reservation/reservation-button";
import { cn } from "@/lib/cn";
import { useContactInfo } from "@/features/settings/contact-provider";

export function SiteHeader() {
  const contact = useContactInfo();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Đóng menu khi đổi trang.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
        scrolled || menuOpen
          ? "border-b-[3px] border-night-950 bg-background"
          : "border-b-[3px] border-transparent bg-transparent",
      )}
    >
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Bỏ qua tới nội dung chính
      </a>

      <div
        className={cn(
          "container-page flex items-center justify-between gap-6 transition-[height] duration-500",
          scrolled || menuOpen ? "h-18" : "h-22",
        )}
      >
        <Logo id="logo-header" />

        <nav aria-label="Điều hướng chính" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "rounded-full border-2 px-4 py-1.5 text-sm font-extrabold uppercase transition-colors",
                    isActive(item.href)
                      ? "border-night-950 bg-night-950 text-rice-50"
                      : "border-transparent text-foreground hover:border-night-950",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={contact.hotlineHref}
            className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-extrabold text-foreground transition-colors hover:underline xl:flex"
          >
            <Phone className="size-4" aria-hidden />
            {contact.hotline}
          </a>
          <ReservationButton size="sm" className="hidden sm:inline-flex">
            <CalendarDays className="size-4" aria-hidden />
            Đặt bàn
          </ReservationButton>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            className="grid size-11 cursor-pointer place-items-center rounded-full border-[3px] border-night-950 bg-surface text-foreground transition-colors hover:bg-brand lg:hidden"
          >
            {menuOpen ? (
              <X className="size-5" aria-hidden />
            ) : (
              <Menu className="size-5" aria-hidden />
            )}
          </button>
        </div>
      </div>

      {/* ------------------------------ Mobile menu ------------------------------ */}
      <div
        id="mobile-menu"
        hidden={!menuOpen}
        className="h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-border bg-background lg:hidden"
      >
        <nav aria-label="Điều hướng di động" className="container-page flex flex-col py-8">
          <ul className="flex flex-col">
            {mainNav.map((item, i) => (
              <li key={item.href} className="border-b border-border">
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex items-baseline justify-between py-5 font-display text-4xl uppercase transition-colors hover:text-primary",
                    isActive(item.href) ? "text-primary" : "text-foreground",
                  )}
                >
                  {item.label}
                  <span className="font-sans text-xs tracking-[0.3em] text-subtle">0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-col gap-3">
            <ReservationButton size="lg" onClickCapture={() => setMenuOpen(false)}>
              <CalendarDays className="size-5" aria-hidden />
              Đặt bàn ngay
            </ReservationButton>
            <a
              href={contact.hotlineHref}
              className="flex h-14 items-center justify-center gap-2 rounded-full border border-border-strong font-semibold"
            >
              <Phone className="size-5 text-primary" aria-hidden />
              {contact.hotline}
            </a>
          </div>

          <div className="mt-10 flex gap-3">
            {contact.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="grid size-11 place-items-center rounded-full border border-border-strong text-muted transition-colors hover:border-primary hover:text-primary"
              >
                <SocialIcon name={s.label} className="size-5" />
              </a>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
