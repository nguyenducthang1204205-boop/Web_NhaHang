/**
 * Hợp đồng cho TRANG QUẢN TRỊ: schema nhập liệu (Zod) dùng chung cho
 * form ở web (báo lỗi ngay dưới ô) và API (validate lại phía server).
 */
import { z } from "zod";

import { branchAmenities, branchStatuses, menuCategoryIds, menuTags } from "./domain.js";

/* -------------------------------- Tiện ích ------------------------------- */

/** "Lẩu Gạch Tôm Đặc Biệt" → "lau-gach-tom-dac-biet" */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const text = (label: string, min: number, max: number) =>
  z
    .string({ error: `Vui lòng nhập ${label}` })
    .trim()
    .min(min, min <= 1 ? `Vui lòng nhập ${label}` : `${label} tối thiểu ${min} ký tự`)
    .max(max, `${label} tối đa ${max} ký tự`);

const optionalText = (label: string, max: number) =>
  z.string().trim().max(max, `${label} tối đa ${max} ký tự`).default("");

/** Ảnh: link http(s) hoặc ảnh đã tải lên máy chủ (/uploads/...). */
const IMAGE_URL = /^(https?:\/\/\S+|\/uploads\/[\w.-]+)$/;
const imageUrl = z
  .string({ error: "Vui lòng chọn ảnh" })
  .trim()
  .regex(IMAGE_URL, "Ảnh phải là link http(s) hoặc ảnh tải lên");
const optionalImageUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || IMAGE_URL.test(v), "Ảnh phải là link http(s) hoặc ảnh tải lên")
  .default("");

const optionalLink = (label: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), `${label} phải bắt đầu bằng https://`)
    .default("");

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const int = (label: string, min: number, max: number) =>
  z.coerce
    .number({ error: `${label} phải là số` })
    .int(`${label} phải là số nguyên`)
    .min(min, `${label} tối thiểu ${min.toLocaleString("vi-VN")}`)
    .max(max, `${label} tối đa ${max.toLocaleString("vi-VN")}`);

/* ------------------------------- Cài đặt chung ----------------------------- */

export const siteSettingsSchema = z.object({
  hotline: z
    .string({ error: "Vui lòng nhập hotline" })
    .trim()
    .regex(/^[+\d][\d\s.-]{5,19}$/, "Hotline chỉ gồm số, khoảng trắng, dấu chấm/gạch"),
  email: z.email("Email chưa đúng định dạng").trim(),
  zalo: optionalLink("Link Zalo"),
  facebook: optionalLink("Link Facebook"),
  instagram: optionalLink("Link Instagram"),
  tiktok: optionalLink("Link TikTok"),
  youtube: optionalLink("Link YouTube"),
  openingHours: text("giờ mở cửa", 3, 60),
});
export type SiteSettings = z.output<typeof siteSettingsSchema>;

/** Giá trị mặc định khi chưa cấu hình ở trang quản trị (dữ liệu mẫu). */
export const defaultSiteSettings: SiteSettings = {
  hotline: "0868 668 668",
  email: "datban@nhahang668.vn",
  zalo: "https://zalo.me/0868668668",
  facebook: "https://facebook.com/",
  instagram: "https://instagram.com/",
  tiktok: "https://tiktok.com/",
  youtube: "https://youtube.com/",
  openingHours: "10:00 – 23:00 hằng ngày",
};
export type SiteSettingsInput = z.input<typeof siteSettingsSchema>;

/* --------------------------------- Món ăn -------------------------------- */

export const menuItemInputSchema = z.object({
  name: text("tên món", 2, 120),
  categoryId: z.enum(menuCategoryIds, { error: "Vui lòng chọn danh mục" }),
  description: optionalText("Mô tả", 600),
  price: int("Giá", 0, 100_000_000),
  unit: text("đơn vị tính", 1, 40),
  imageUrl: optionalImageUrl,
  imageAlt: optionalText("Mô tả ảnh", 200),
  tags: z.array(z.enum(menuTags)).default([]),
  featured: z.boolean().default(false),
  available: z.boolean().default(true),
  sortOrder: int("Thứ tự", 0, 9999).default(0),
});
export type MenuItemInput = z.output<typeof menuItemInputSchema>;
export const menuItemPatchSchema = menuItemInputSchema.partial();
export type MenuItemPatch = z.output<typeof menuItemPatchSchema>;
export interface AdminMenuItem extends MenuItemInput {
  id: string;
  updatedAt: string;
}

/* --------------------------------- Ưu đãi -------------------------------- */

export const promotionInputSchema = z
  .object({
    title: text("tiêu đề", 3, 160),
    excerpt: text("mô tả ngắn", 10, 300),
    body: z
      .array(z.string().trim().min(1))
      .min(1, "Vui lòng nhập nội dung chương trình")
      .max(30, "Tối đa 30 đoạn"),
    imageUrl,
    imageAlt: optionalText("Mô tả ảnh", 200),
    badge: optionalText("Nhãn", 30),
    publishedAt: z.string().regex(ISO_DATE, "Ngày bắt đầu chưa đúng"),
    validUntil: z
      .string()
      .refine((v) => v === "" || ISO_DATE.test(v), "Ngày kết thúc chưa đúng")
      .default(""),
    terms: z.array(z.string().trim().min(1)).max(20, "Tối đa 20 điều kiện").default([]),
    published: z.boolean().default(true),
  })
  .refine((p) => !p.validUntil || p.validUntil >= p.publishedAt, {
    path: ["validUntil"],
    message: "Ngày kết thúc phải sau ngày bắt đầu",
  });
export type PromotionInput = z.output<typeof promotionInputSchema>;
export interface AdminPromotion extends PromotionInput {
  slug: string;
  updatedAt: string;
}

/* --------------------------------- Cơ sở --------------------------------- */

const coordinate = (label: string, limit: number) =>
  z
    .number({ error: `${label} phải là số` })
    .min(-limit, `${label} không hợp lệ`)
    .max(limit, `${label} không hợp lệ`)
    .nullable()
    .default(null);

export const branchInputSchema = z.object({
  name: text("tên cơ sở", 2, 80),
  address: text("địa chỉ", 5, 200),
  district: text("quận/huyện", 2, 60),
  city: text("tỉnh/thành phố", 2, 60),
  phone: z
    .string({ error: "Vui lòng nhập số điện thoại" })
    .trim()
    .regex(/^[+\d][\d\s.-]{7,19}$/, "Số điện thoại chưa đúng định dạng"),
  openingHours: z
    .string()
    .trim()
    .regex(/^\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2}$/, "Định dạng giờ: 10:00 – 23:00"),
  capacity: int("Sức chứa", 1, 5000),
  amenities: z.array(z.enum(branchAmenities)).default([]),
  imageUrl,
  imageAlt: optionalText("Mô tả ảnh", 200),
  status: z.enum(branchStatuses).default("open"),
  latitude: coordinate("Vĩ độ", 90),
  longitude: coordinate("Kinh độ", 180),
  mapUrl: optionalLink("Link Google Maps"),
  published: z.boolean().default(true),
  sortOrder: int("Thứ tự", 0, 9999).default(0),
});
export type BranchInput = z.output<typeof branchInputSchema>;
export interface AdminBranch extends BranchInput {
  id: string;
  reservationCount: number;
  updatedAt: string;
}

export interface UploadResponse {
  /** Đường dẫn lưu vào DB, ví dụ "/uploads/abc.webp" */
  path: string;
}
