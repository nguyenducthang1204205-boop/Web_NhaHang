import { z } from "zod";

/**
 * Các "vị trí ảnh" cố định trên giao diện website (ngoài ảnh món ăn, ưu đãi, cơ sở — vốn đã sửa
 * ở trang quản trị riêng). Quản trị viên thay ảnh cho từng vị trí; vị trí chưa thay dùng ảnh mẫu.
 *
 * Thêm vị trí mới: thêm một dòng ở đây + ảnh mẫu tương ứng ở web (lib/site-images.ts) + dùng
 * `getSiteImages()` trong component.
 */
export const siteImageSlots = [
  /* Trang chủ — hero collage */
  {
    key: "hero.tv-1",
    group: "Trang chủ · Hero",
    label: "Màn hình TV — kênh 1",
    hint: "Ảnh ngang 4:3 — không gian quán",
  },
  {
    key: "hero.tv-2",
    group: "Trang chủ · Hero",
    label: "Màn hình TV — kênh 2",
    hint: "Ảnh ngang 4:3 — nồi lẩu / món ăn",
  },
  {
    key: "hero.torn-photo",
    group: "Trang chủ · Hero",
    label: "Ảnh dán viền xé giấy (bên trái)",
    hint: "Ảnh dọc 4:5 — gạch tôm, món ăn cận cảnh",
  },
  {
    key: "hero.sticker",
    group: "Trang chủ · Hero",
    label: "Sticker tròn “TƯƠI 4:30 SÁNG”",
    hint: "Ảnh vuông — tôm sông tươi",
  },
  {
    key: "hero.polaroid",
    group: "Trang chủ · Hero",
    label: "Ảnh polaroid (góc phải)",
    hint: "Ảnh vuông — bàn tiệc, khách trong quán",
  },

  /* Trang chủ — các mục */
  {
    key: "home.signature",
    group: "Trang chủ · Các mục",
    label: "Món chữ ký — ảnh lớn",
    hint: "Ảnh dọc 4:5 — nồi lẩu chữ ký",
  },
  {
    key: "home.signature-inset",
    group: "Trang chủ · Các mục",
    label: "Món chữ ký — ảnh nhỏ",
    hint: "Ảnh vuông — nguyên liệu tươi",
  },
  {
    key: "home.party",
    group: "Trang chủ · Các mục",
    label: "Khối “Dịch vụ tiệc”",
    hint: "Ảnh ngang — bàn tiệc đông người",
  },
  {
    key: "home.story",
    group: "Trang chủ · Các mục",
    label: "Khối “Câu chuyện 668”",
    hint: "Ảnh dọc 4:5 — đầu bếp / người sáng lập",
  },

  /* Ảnh đầu trang các trang con */
  {
    key: "page.menu",
    group: "Ảnh đầu trang",
    label: "Trang Thực đơn",
    hint: "Ảnh ngang rộng — bàn món ăn",
  },
  {
    key: "page.branches",
    group: "Ảnh đầu trang",
    label: "Trang Địa chỉ",
    hint: "Ảnh ngang rộng — mặt tiền / sảnh quán",
  },
  { key: "page.promotions", group: "Ảnh đầu trang", label: "Trang Ưu đãi", hint: "Ảnh ngang rộng" },
  {
    key: "page.story",
    group: "Ảnh đầu trang",
    label: "Trang Câu chuyện 668",
    hint: "Ảnh ngang rộng",
  },
  { key: "page.contact", group: "Ảnh đầu trang", label: "Trang Liên hệ", hint: "Ảnh ngang rộng" },

  /* Trang Câu chuyện — ảnh từng mục */
  {
    key: "story.khoi-nguon",
    group: "Trang Câu chuyện · Các mục",
    label: "Mục “Khởi nguồn bên dòng sông”",
    hint: "Ảnh ngang",
  },
  {
    key: "story.nguyen-lieu",
    group: "Trang Câu chuyện · Các mục",
    label: "Mục “Kỷ luật từ nguyên liệu”",
    hint: "Ảnh ngang",
  },
  {
    key: "story.con-nguoi",
    group: "Trang Câu chuyện · Các mục",
    label: "Mục “Con người là linh hồn”",
    hint: "Ảnh ngang",
  },
  {
    key: "story.khong-gian",
    group: "Trang Câu chuyện · Các mục",
    label: "Mục “Không gian — trải nghiệm”",
    hint: "Ảnh ngang",
  },
] as const;

export type SiteImageSlot = (typeof siteImageSlots)[number];
export type SiteImageKey = SiteImageSlot["key"];

export const siteImageKeys = siteImageSlots.map((s) => s.key) as [SiteImageKey, ...SiteImageKey[]];

export const isSiteImageKey = (key: string): key is SiteImageKey =>
  (siteImageKeys as readonly string[]).includes(key);

/** Ảnh đã thay cho một vị trí. `url` rỗng khi gửi lên = xoá ảnh đã thay, dùng lại ảnh mẫu. */
export const siteImageInputSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^(https?:\/\/\S+|\/uploads\/[\w.-]+)$/.test(v),
      "Ảnh phải là link http(s) hoặc ảnh tải lên",
    )
    .default(""),
  alt: z.string().trim().max(200, "Mô tả ảnh tối đa 200 ký tự").default(""),
});
export type SiteImageInput = z.output<typeof siteImageInputSchema>;

/** API trả về: chỉ các vị trí đã được thay ảnh. */
export type SiteImageOverrides = Partial<Record<SiteImageKey, { url: string; alt: string }>>;
