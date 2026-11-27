import { images } from "./images.js";
import type { FaqItem, StorySection } from "@nha-hang-668/shared";

/**
 * Câu chuyện thương hiệu — cấu trúc tham khảo bài "Founder" của website mẫu.
 * ⚠️ Nội dung mẫu: hãy thay bằng câu chuyện thật của người sáng lập.
 */
export const storySections: StorySection[] = [
  {
    id: "khoi-nguon",
    title: "Khởi nguồn bên dòng sông",
    paragraphs: [
      "Người sáng lập 668 lớn lên ở một làng ven sông Bắc Bộ, nơi tôm sông được đánh bắt mỗi sớm và bán ngay tại bến. Món lẩu gạch tôm khi ấy chỉ xuất hiện vào những dịp đặc biệt — giỗ chạp, cưới hỏi, hay khi có khách quý.",
      "Rời quê lập nghiệp, anh nhận ra hương vị ấy gần như vắng bóng giữa phố thị. Những nồi lẩu tôm ngoài hàng hoặc dùng tôm nuôi, hoặc thay gạch tôm bằng bột màu. Và thế là 668 ra đời — một nồi lẩu đúng vị quê, ngay giữa khu ẩm thực Lê Hồng Phong, Phổ Yên.",
    ],
    image: { src: images.chef, alt: "Đầu bếp sơ chế nguyên liệu tươi" },
  },
  {
    id: "y-nghia-668",
    title: "Vì sao là “668”?",
    paragraphs: [
      "Trong văn hoá Việt, 6 là “lộc”, 8 là “phát”. 668 — lộc lộc phát — là lời chúc mà mỗi nồi lẩu muốn gửi đến thực khách: một bữa ăn trọn vẹn, một cuộc gặp gỡ may mắn.",
      "Đó cũng là lời nhắc nhở với chính đội ngũ: chỉ khi khách hàng nhận được nhiều hơn những gì họ trả, nhà hàng mới thật sự “phát”.",
    ],
    pullQuote: "Chúng tôi không chỉ bán một nồi lẩu. Chúng tôi bán cảm giác được trở về nhà.",
  },
  {
    id: "nguyen-lieu",
    title: "Kỷ luật từ nguyên liệu",
    paragraphs: [
      "Tôm sông được nhập trực tiếp từ các hộ đánh bắt tại vùng sông Hồng, sông Đáy mỗi sáng sớm. Mỗi mẻ tôm đều được kiểm tra độ tươi trước khi vào bếp — không đạt, không dùng.",
      "Gạch tôm được tách thủ công, phi cùng mỡ hành trên lửa nhỏ để giữ màu vàng son tự nhiên. Nước dùng ninh từ xương ống và đầu tôm suốt 12 giờ — không bột ngọt công nghiệp, không phẩm màu.",
    ],
    image: { src: images.seafoodIce, alt: "Hải sản tươi trên đá lạnh" },
  },
  {
    id: "con-nguoi",
    title: "Con người là linh hồn",
    paragraphs: [
      "Một nhà hàng chỉ bền vững khi đội ngũ được tôn trọng. Tại 668, mọi nhân sự đều có hợp đồng rõ ràng, lương thưởng minh bạch và lộ trình phát triển cụ thể — từ phục vụ lên quản lý nhà hàng.",
      "Quy trình được chuẩn hoá thành tài liệu, đào tạo diễn ra hằng ngày. Bởi chúng tôi tin: nụ cười của nhân viên là gia vị đầu tiên khách hàng cảm nhận.",
    ],
    image: { src: images.sharingTable, alt: "Bàn tiệc sẻ chia" },
  },
  {
    id: "khong-gian",
    title: "Không gian — trải nghiệm — kỷ niệm",
    paragraphs: [
      "668 nằm giữa khu ẩm thực Lê Hồng Phong, Phường Phổ Yên, Thái Nguyên: sảnh rộng cho nhóm đông, phòng VIP cho tiệc riêng, chỗ đỗ xe thuận tiện. Tinh thần thì vẫn vậy: lịch sự, ấm cúng và không ồn ào.",
      "Đó là nơi dân văn phòng tìm về sau giờ làm, nơi gia đình đoàn viên cuối tuần, và nơi doanh nghiệp tri ân đối tác.",
    ],
    image: { src: images.interiorWarm, alt: "Không gian nhà hàng ấm cúng" },
  },
];

export const storyFaq: FaqItem[] = [
  {
    question: "Nhà Hàng 668 có phải là Nhà hàng Luân Béo không?",
    answer:
      "Đúng vậy. Nhà Hàng 668 Lẩu Gạch Tôm Sông chính là Nhà hàng Luân Béo trước đây — vẫn do chủ quán Luân Béo trực tiếp quản lý, nay đổi sang tên mới. Khách quen vẫn tìm đến tại Khu ẩm thực Lê Hồng Phong, Phổ Yên, Thái Nguyên.",
  },
  {
    question: "Lẩu gạch tôm sông khác gì lẩu tôm thông thường?",
    answer:
      "Lẩu gạch tôm sông dùng phần gạch (trứng và tuỷ) của tôm sông tươi, phi thơm với mỡ hành để tạo nên nước dùng màu vàng son, béo ngậy và ngọt thanh — khác hoàn toàn vị lẩu tôm nấu từ tôm nuôi hay hải sản biển.",
  },
  {
    question: "Nhà hàng có nhận đặt tiệc công ty, sinh nhật không?",
    answer:
      "Có. Nhà hàng có phòng VIP và sảnh tiệc cho nhóm từ 10 đến 300 khách, kèm âm thanh, màn chiếu và thực đơn may đo theo ngân sách.",
  },
  {
    question: "Tôi có cần đặt bàn trước không?",
    answer:
      "Chúng tôi khuyến khích đặt bàn trước, đặc biệt vào tối thứ Sáu, cuối tuần và ngày lễ. Bạn có thể đặt online trên website hoặc gọi hotline — nhà hàng sẽ xác nhận trong vòng 15 phút.",
  },
];
