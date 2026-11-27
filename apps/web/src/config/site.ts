/**
 * Cấu hình nhận diện cố định của thương hiệu.
 * Hotline, email, Zalo, mạng xã hội, giờ mở cửa: KHÔNG ở đây — sửa tại Trang quản trị → Cài đặt chung
 * (đọc qua `getContactInfo()` ở server hoặc `useContactInfo()` ở client).
 */
export const siteConfig = {
  name: "Nhà Hàng 668 Lẩu Gạch Tôm Sông",
  shortName: "Nhà Hàng 668",
  tagline: "Tinh hoa lẩu gạch tôm sông Bắc Bộ",
  /**
   * Tên cũ trước khi đổi thương hiệu — khai báo để ai tìm "Nhà hàng Luân Béo" trên Google
   * vẫn ra website này (schema.org alternateName, tiêu đề, mô tả, FAQ).
   */
  formerName: "Nhà hàng Luân Béo",
  /** Chủ nhà hàng (tên thường gọi). */
  ownerName: "Luân Béo",
  description:
    "Nhà Hàng 668 (trước đây là Nhà hàng Luân Béo) — chuyên lẩu gạch tôm sông chuẩn vị Bắc Bộ. Tôm sông tươi mỗi sáng, gạch tôm vàng óng, nước dùng ninh 12 giờ. Không gian sang trọng cho gia đình, bạn bè và tiệc công ty.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "vi_VN",

  /** Vị trí nhà hàng — dùng cho copy giao diện & SEO. Địa chỉ từng cơ sở: Trang quản trị → Cơ sở. */
  location: {
    area: "Khu ẩm thực Lê Hồng Phong",
    ward: "Phường Ba Hàng",
    town: "TP. Phổ Yên",
    city: "Thái Nguyên",
  },

  openingHours: {
    /** schema.org openingHours (giờ hiển thị cho khách: Trang quản trị → Cài đặt chung) */
    schema: "Mo-Su 10:00-23:00",
    // Khung giờ nhận đặt bàn & giới hạn số khách: xem `reservationRules` trong @nha-hang-668/shared
  },
} as const;

export type SiteConfig = typeof siteConfig;
