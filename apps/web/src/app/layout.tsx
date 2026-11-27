import type { Metadata, Viewport } from "next";
import { Anton, Be_Vietnam_Pro } from "next/font/google";

import { siteConfig } from "@/config/site";

import "./globals.css";

/** Chữ tiêu đề: Anton — đậm, cô đặc, kiểu biển hiệu chợ đêm. */
const display = Anton({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "lẩu gạch tôm",
    "lẩu gạch tôm sông",
    "nhà hàng 668",
    "lẩu tôm Phổ Yên",
    "nhà hàng Phổ Yên",
    "nhà hàng Thái Nguyên",
    "khu ẩm thực Lê Hồng Phong",
    "đặt bàn nhà hàng",
    "đặt tiệc công ty",
  ],
  openGraph: {
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    type: "website",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#e8551e",
  colorScheme: "light",
};

/** Layout gốc: chỉ font & khung HTML. Website công khai: (site)/layout.tsx — Trang quản trị: admin/. */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
