import { defaultSiteSettings, type SiteSettings } from "@nha-hang-668/shared";

import { toTelHref } from "@/lib/format";

export interface SocialLink {
  label: "Facebook" | "Instagram" | "TikTok" | "YouTube";
  href: string;
}

/** Thông tin liên hệ đã sẵn sàng hiển thị (sửa ở Trang quản trị → Cài đặt chung). */
export interface ContactInfo {
  hotline: string;
  hotlineHref: string;
  email: string;
  zalo: string;
  openingHours: string;
  /** Chỉ gồm các mạng xã hội đã nhập link. */
  socials: SocialLink[];
}

export function toContactInfo(settings: SiteSettings = defaultSiteSettings): ContactInfo {
  const socials: SocialLink[] = [
    { label: "Facebook" as const, href: settings.facebook },
    { label: "TikTok" as const, href: settings.tiktok },
    { label: "Instagram" as const, href: settings.instagram },
    { label: "YouTube" as const, href: settings.youtube },
  ].filter((s) => s.href);

  return {
    hotline: settings.hotline,
    hotlineHref: toTelHref(settings.hotline),
    email: settings.email,
    zalo: settings.zalo,
    openingHours: settings.openingHours,
    socials,
  };
}
