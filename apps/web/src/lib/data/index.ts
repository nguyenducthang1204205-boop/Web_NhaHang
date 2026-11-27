/**
 * DATA ACCESS LAYER (Repository pattern)
 * ------------------------------------------------------------
 * Toàn bộ UI chỉ lấy dữ liệu qua các hàm tại đây — nguồn dữ liệu là REST API (apps/api).
 * Component/page không biết API nằm ở đâu, gọi thế nào, cache ra sao.
 */
import "server-only";

import type {
  Branch,
  ImageAsset,
  MenuCategoryId,
  MenuItem,
  MenuResponse,
  Promotion,
  SiteImageKey,
  SiteImageOverrides,
  SiteSettings,
  StoryResponse,
  Testimonial,
} from "@nha-hang-668/shared";

import { storyIntro } from "@/content/story-intro";
import { apiGet, apiGetOrNull } from "@/lib/api/server";
import { toContactInfo } from "@/lib/contact";
import { resolveMediaUrl } from "@/lib/media";
import { siteImageDefaults, type DefaultedSiteImageKey } from "@/lib/site-images";

/** Ảnh tải lên ở trang quản trị lưu dạng "/uploads/..." → đổi thành URL đầy đủ của API. */
const withImage = <T extends { image?: ImageAsset }>(entity: T): T =>
  entity.image
    ? { ...entity, image: { ...entity.image, src: resolveMediaUrl(entity.image.src) } }
    : entity;

/* ------------------------------ Cài đặt chung ----------------------------- */

export async function getSiteSettings() {
  return apiGet<SiteSettings>("/settings", { tags: ["settings"] });
}

/** Hotline, email, Zalo, mạng xã hội — sửa ở Trang quản trị → Cài đặt chung. */
export async function getContactInfo() {
  return toContactInfo(await getSiteSettings());
}

/* --------------------------------- Menu --------------------------------- */

const getMenu = async () => {
  const menu = await apiGet<MenuResponse>("/menu", { tags: ["menu"] });
  return { ...menu, items: menu.items.map(withImage) };
};

export async function getMenuCategories() {
  return (await getMenu()).categories;
}

export async function getMenuItems(categoryId?: MenuCategoryId) {
  const { items } = await getMenu();
  return categoryId ? items.filter((i) => i.categoryId === categoryId) : items;
}

export async function getFeaturedMenuItems() {
  const items = await apiGet<MenuItem[]>("/menu/items?featured=true", { tags: ["menu"] });
  return items.map(withImage);
}

/**
 * Món cho mục "Món mới ra lò" ở trang chủ: món nổi bật trước, thiếu thì bổ sung
 * từ thực đơn (bỏ đồ nhúng thêm & đồ uống) cho đủ `limit` món — lưới 4 cột luôn kín hàng.
 */
export async function getHomeMenuPicks(limit = 8) {
  const [featured, all] = await Promise.all([getFeaturedMenuItems(), getMenuItems()]);
  const picked = new Set(featured.map((i) => i.id));
  const extra = all.filter(
    (i) => !picked.has(i.id) && i.categoryId !== "nhung-lau" && i.categoryId !== "do-uong",
  );
  return [...featured, ...extra].slice(0, limit);
}

/** Món gắn nhãn "signature" (đặt ở trang quản trị); không có thì lấy món đầu tiên. */
export async function getSignatureDish(): Promise<MenuItem | null> {
  const { items } = await getMenu();
  return items.find((item) => item.tags?.includes("signature")) ?? items[0] ?? null;
}

/* -------------------------------- Branches ------------------------------- */

export async function getBranches() {
  const branches = await apiGet<Branch[]>("/branches", { tags: ["branches"] });
  return branches.map(withImage);
}

/* ------------------------------- Promotions ------------------------------ */

export async function getPromotions(limit?: number) {
  const query = typeof limit === "number" ? `?limit=${limit}` : "";
  const promotions = await apiGet<Promotion[]>(`/promotions${query}`, { tags: ["promotions"] });
  return promotions.map(withImage);
}

export async function getPromotionBySlug(slug: string) {
  const promotion = await apiGetOrNull<Promotion>(`/promotions/${encodeURIComponent(slug)}`, {
    tags: ["promotions"],
  });
  return promotion ? withImage(promotion) : null;
}

/* --------------------------------- Others -------------------------------- */

export async function getTestimonials() {
  return apiGet<Testimonial[]>("/testimonials", { tags: ["testimonials"] });
}

export async function getStory() {
  const [{ sections, faq }, overrides] = await Promise.all([
    apiGet<StoryResponse>("/story", { tags: ["story"], revalidate: 3600 }),
    getSiteImageOverrides(),
  ]);
  // Ảnh từng mục: ưu tiên ảnh quản trị viên đã thay (vị trí "story.<id>"), không thì ảnh sẵn có.
  const withOverride = sections.map((section) => {
    const custom = overrides[`story.${section.id}` as SiteImageKey];
    const image = custom
      ? { src: custom.url, alt: custom.alt || section.image?.alt || section.title }
      : section.image;
    return withImage({ ...section, image });
  });
  return { intro: storyIntro, sections: withOverride, faq };
}

/* ---------------------------- Hình ảnh giao diện --------------------------- */

/** Chỉ các vị trí quản trị viên đã thay ảnh (Trang quản trị → Hình ảnh giao diện). */
export async function getSiteImageOverrides(): Promise<SiteImageOverrides> {
  return apiGet<SiteImageOverrides>("/site-images", { tags: ["site-images"] });
}

/**
 * Ảnh cho mọi vị trí cố định trên giao diện: ảnh đã thay (nếu có) đè lên ảnh mẫu.
 * Dùng: `const img = await getSiteImages(); <Image src={img["hero.tv-1"].src} … />`
 */
export async function getSiteImages(): Promise<Record<DefaultedSiteImageKey, ImageAsset>> {
  const overrides = await getSiteImageOverrides();
  const keys = Object.keys(siteImageDefaults) as DefaultedSiteImageKey[];
  return Object.fromEntries(
    keys.map((key) => {
      const fallback = siteImageDefaults[key];
      const custom = overrides[key];
      return [
        key,
        custom ? { src: resolveMediaUrl(custom.url), alt: custom.alt || fallback.alt } : fallback,
      ];
    }),
  ) as Record<DefaultedSiteImageKey, ImageAsset>;
}
