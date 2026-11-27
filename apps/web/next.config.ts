import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // geolocation=(self): nút "Lấy vị trí hiện tại" khi ghim cơ sở trên bản đồ ở trang quản trị.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

/** Ảnh tải lên ở trang quản trị được API phục vụ tại <API>/uploads/... */
const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000");
const isLocalApi = ["localhost", "127.0.0.1", "::1"].includes(apiUrl.hostname);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      {
        protocol: apiUrl.protocol.replace(":", "") as "http" | "https",
        hostname: apiUrl.hostname,
        port: apiUrl.port,
        pathname: "/uploads/**",
      },
    ],
    // Chỉ khi API chạy trên máy (dev): Next.js 16 mặc định chặn tối ưu ảnh từ IP nội bộ.
    dangerouslyAllowLocalIP: isLocalApi && process.env.NODE_ENV !== "production",
  },
  experimental: {
    // Trang quản trị tải ảnh tối đa 5MB qua Server Action (+ phần dư cho multipart).
    serverActions: { bodySizeLimit: "6mb" },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
