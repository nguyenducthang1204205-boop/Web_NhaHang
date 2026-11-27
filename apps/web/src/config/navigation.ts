export interface NavItem {
  label: string;
  href: string;
}

export const mainNav: NavItem[] = [
  { label: "Thực đơn", href: "/thuc-don" },
  { label: "Địa chỉ", href: "/co-so" },
  { label: "Ưu đãi", href: "/uu-dai" },
  { label: "Câu chuyện 668", href: "/cau-chuyen" },
  { label: "Liên hệ", href: "/lien-he" },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Khám phá",
    items: [
      { label: "Thực đơn", href: "/thuc-don" },
      { label: "Địa chỉ", href: "/co-so" },
      { label: "Ưu đãi & tin tức", href: "/uu-dai" },
    ],
  },
  {
    title: "Về chúng tôi",
    items: [
      { label: "Câu chuyện 668", href: "/cau-chuyen" },
      { label: "Liên hệ & hợp tác", href: "/lien-he" },
      { label: "Đặt tiệc công ty", href: "/lien-he#dat-tiec" },
    ],
  },
];
