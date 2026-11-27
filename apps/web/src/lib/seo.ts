import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import type { Branch, MenuItem } from "@nha-hang-668/shared";

import { images } from "./images";
import type { ContactInfo } from "@/lib/contact";

interface PageMetaInput {
  title: string;
  description?: string;
  path: string;
  image?: string;
}

/** Tạo metadata chuẩn SEO/Open Graph cho từng trang — một chỗ duy nhất để chỉnh. */
export function createMetadata({ title, description, path, image }: PageMetaInput): Metadata {
  const desc = description ?? siteConfig.description;
  const ogImage = image ?? images.heroHotpot;
  return {
    title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: desc,
      url: path,
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description: desc, images: [ogImage] },
  };
}

/** schema.org Restaurant — giúp Google hiển thị rich result (giờ mở cửa, món ăn, đặt bàn). */
export function restaurantJsonLd(branches: Branch[], contact: ContactInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: siteConfig.name,
    // Tên khác / tên cũ — Google dùng để nhận ra "Nhà hàng Luân Béo" chính là nhà hàng này.
    alternateName: [siteConfig.formerName, siteConfig.shortName, "Nhà hàng 668 Luân Béo"],
    founder: { "@type": "Person", name: siteConfig.ownerName },
    url: siteConfig.url,
    telephone: contact.hotline,
    email: contact.email,
    image: images.heroHotpot,
    servesCuisine: ["Vietnamese", "Hotpot", "Seafood"],
    priceRange: "₫₫",
    openingHours: siteConfig.openingHours.schema,
    acceptsReservations: true,
    sameAs: contact.socials.map((s) => s.href),
    menu: `${siteConfig.url}/thuc-don`,
    department: branches
      .filter((b) => b.status !== "coming-soon")
      .map((b) => ({
        "@type": "Restaurant",
        name: `${siteConfig.shortName} — ${b.name}`,
        telephone: b.phone,
        address: {
          "@type": "PostalAddress",
          streetAddress: b.address,
          addressLocality: b.district,
          addressRegion: b.city,
          addressCountry: "VN",
        },
      })),
  };
}

export function menuJsonLd(items: MenuItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: `Thực đơn ${siteConfig.shortName}`,
    hasMenuItem: items.map((item) => ({
      "@type": "MenuItem",
      name: item.name,
      description: item.description,
      offers: { "@type": "Offer", price: item.price, priceCurrency: "VND" },
    })),
  };
}
