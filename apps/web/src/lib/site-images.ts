import type { ImageAsset, SiteImageKey } from "@nha-hang-668/shared";

import { images } from "./images";

/**
 * Ảnh mẫu cho từng vị trí ảnh trên giao diện — dùng khi quản trị viên chưa thay ảnh
 * (Trang quản trị → Hình ảnh giao diện). Ảnh các mục trang Câu chuyện không có ở đây:
 * mặc định lấy ảnh lưu sẵn trong nội dung câu chuyện.
 */
export const siteImageDefaults = {
  "hero.tv-1": { src: images.interiorDark, alt: "Không gian Nhà Hàng 668 buổi tối" },
  "hero.tv-2": { src: images.noodleBowl, alt: "Nồi lẩu gạch tôm sông 668" },
  "hero.torn-photo": { src: images.roeSauce, alt: "Gạch tôm sông vàng óng" },
  "hero.sticker": { src: images.shrimpBowl, alt: "Tôm sông tươi" },
  "hero.polaroid": { src: images.sharingTable, alt: "Bàn tiệc tại Nhà Hàng 668" },

  "home.signature": { src: images.roeSauce, alt: "Gạch tôm sông phi vàng óng sánh mịn" },
  "home.signature-inset": { src: images.seafoodIce, alt: "Tôm sông tươi trên đá lạnh" },
  "home.party": { src: images.sharingTable, alt: "Bàn tiệc đông người tại Nhà Hàng 668" },
  "home.story": { src: images.chef, alt: "Đầu bếp Nhà Hàng 668 đang sơ chế nguyên liệu" },

  "page.menu": { src: images.seafoodPlatter, alt: "" },
  "page.branches": { src: images.interiorDark, alt: "" },
  "page.promotions": { src: images.cocktails, alt: "" },
  "page.story": { src: images.chef, alt: "" },
  "page.contact": { src: images.sharingTable, alt: "" },
} satisfies Partial<Record<SiteImageKey, ImageAsset>>;

export type DefaultedSiteImageKey = keyof typeof siteImageDefaults;
