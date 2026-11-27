import { images } from "./images.js";
import type { Promotion } from "@nha-hang-668/shared";

/** ⚠️ Dữ liệu mẫu — có thể chuyển sang CMS (Sanity, Strapi, Notion…) qua lớp repository. */
export const promotions: Promotion[] = [
  {
    slug: "lau-gach-tom-668k-cho-4-nguoi",
    title: "Combo Lộc Phát 668K — Lẩu gạch tôm cho 4 người",
    excerpt:
      "Trọn nồi lẩu gạch tôm sông, đĩa tôm rang muối, chả tôm lá lốt và 4 cốc bia tươi chỉ 668.000₫.",
    body: [
      "Con số 668 với người Việt là “lộc lộc phát” — và đó cũng là tinh thần của combo đặc biệt này: một bữa đầy đặn, trọn vẹn, để những cuộc hội ngộ thêm may mắn.",
      "Combo gồm: 01 nồi Lẩu Gạch Tôm Sông 668, 01 đĩa Tôm Sông Rang Muối, 01 đĩa Chả Tôm Cuốn Lá Lốt và 04 cốc bia tươi 668.",
      "Áp dụng cho cả bữa trưa và bữa tối, tại tất cả cơ sở đang hoạt động.",
    ],
    image: { src: images.hotpotPan, alt: "Combo lẩu gạch tôm 668K" },
    publishedAt: "2026-11-01",
    validUntil: "2026-12-31",
    badge: "HOT",
    terms: [
      "Áp dụng cho nhóm từ 4 khách.",
      "Không áp dụng đồng thời với chương trình khác.",
      "Vui lòng đặt bàn trước để giữ suất combo.",
    ],
  },
  {
    slug: "happy-hour-bia-tuoi",
    title: "Happy Hour 14:00 – 17:00: Bia tươi đồng giá 19K",
    excerpt: "Chiều nhẹ nhàng, bia lạnh đồng giá — đón cuộc vui sớm cùng hội bạn.",
    body: [
      "Từ thứ Hai đến thứ Sáu, khung giờ 14:00 – 17:00, bia tươi 668 đồng giá chỉ 19.000₫/cốc.",
      "Kết hợp cùng các món nhậu đưa cay như Chả Tôm Cuốn Lá Lốt, Bánh Tôm Hồ Tây để trọn vị buổi chiều.",
    ],
    image: { src: images.beer, alt: "Cốc bia tươi mát lạnh" },
    publishedAt: "2026-10-20",
    badge: "Mỗi ngày",
    terms: ["Áp dụng thứ Hai – thứ Sáu.", "Tối đa 6 cốc/khách."],
  },
  {
    slug: "sinh-nhat-tang-lau",
    title: "Sinh nhật tại 668 — Tặng nồi lẩu cho chủ tiệc",
    excerpt: "Mừng tuổi mới: tặng 01 nồi lẩu gạch tôm cho nhóm từ 6 khách trong tuần sinh nhật.",
    body: [
      "Chúng tôi tin rằng mỗi tuổi mới đều xứng đáng được nâng ly ở nơi ấm áp nhất.",
      "Nhóm từ 6 khách tổ chức sinh nhật tại 668 sẽ được tặng 01 nồi Lẩu Gạch Tôm Sông 668, kèm bánh mừng và set trang trí bàn.",
    ],
    image: { src: images.friendsDining, alt: "Nhóm bạn mừng sinh nhật" },
    publishedAt: "2026-09-15",
    badge: "Quà tặng",
    terms: [
      "Xuất trình CCCD trong vòng 7 ngày quanh sinh nhật.",
      "Đặt bàn trước tối thiểu 24 giờ.",
    ],
  },
  {
    slug: "tiec-cuoi-nam-cong-ty",
    title: "Tiệc tất niên doanh nghiệp — Ưu đãi đến 15%",
    excerpt:
      "Không gian riêng tư, thực đơn may đo và đội ngũ phục vụ chuyên nghiệp cho tiệc 20–300 khách.",
    body: [
      "Mùa tất niên, 668 mở nhận tiệc doanh nghiệp với không gian riêng, hệ thống âm thanh – màn chiếu và MC theo yêu cầu.",
      "Giảm 10% cho tiệc từ 30 khách, 15% cho tiệc từ 80 khách. Tặng rượu mơ Yên Tử cho mỗi bàn.",
    ],
    image: { src: images.interiorDark, alt: "Sảnh tiệc rộng rãi" },
    publishedAt: "2026-11-10",
    validUntil: "2027-01-31",
    badge: "Doanh nghiệp",
  },
];
