/**
 * Domain models — hợp đồng dữ liệu giữa API (NestJS) và Web (Next.js).
 * API luôn trả về đúng các kiểu này; Web chỉ hiển thị, không tự suy diễn cấu trúc.
 */

export interface ImageAsset {
  src: string;
  alt: string;
}

/* ------------------------------- Thực đơn ------------------------------- */

export const menuCategoryIds = [
  "lau",
  "tom-song",
  "khai-vi",
  "nuong",
  "nhung-lau",
  "do-uong",
] as const;
export type MenuCategoryId = (typeof menuCategoryIds)[number];

export interface MenuCategory {
  id: MenuCategoryId;
  name: string;
  description: string;
}

export const menuTags = ["signature", "best-seller", "new", "spicy", "for-group"] as const;
export type MenuTag = (typeof menuTags)[number];

export interface MenuItem {
  id: string;
  categoryId: MenuCategoryId;
  name: string;
  description: string;
  /** Giá niêm yết (VND). */
  price: number;
  /** Đơn vị tính hiển thị, ví dụ "nồi", "đĩa", "phần 2 người". */
  unit: string;
  image?: ImageAsset;
  tags?: MenuTag[];
  /** Món nổi bật ở trang chủ. */
  featured?: boolean;
}

/* -------------------------------- Cơ sở -------------------------------- */

export const branchAmenities = [
  "vip-room",
  "car-parking",
  "outdoor",
  "rooftop",
  "kids",
  "events",
] as const;
export type BranchAmenity = (typeof branchAmenities)[number];

export const branchStatuses = ["open", "coming-soon"] as const;
export type BranchStatus = (typeof branchStatuses)[number];

export interface Branch {
  id: string;
  name: string;
  address: string;
  district: string;
  city: string;
  phone: string;
  openingHours: string;
  /** Sức chứa (số khách). */
  capacity: number;
  amenities: BranchAmenity[];
  image: ImageAsset;
  /** Link Google Maps; nếu bỏ trống web sẽ tự sinh từ địa chỉ. */
  mapUrl?: string;
  /** Toạ độ ghim trên bản đồ (nhập ở trang quản trị). */
  location?: { lat: number; lng: number };
  status: BranchStatus;
}

/* -------------------------------- Ưu đãi ------------------------------- */

export interface Promotion {
  slug: string;
  title: string;
  excerpt: string;
  /** Nội dung bài viết, mỗi phần tử là một đoạn văn. */
  body: string[];
  image: ImageAsset;
  /** YYYY-MM-DD */
  publishedAt: string;
  /** YYYY-MM-DD */
  validUntil?: string;
  badge?: string;
  terms?: string[];
}

/* ------------------------------ Đánh giá ------------------------------- */

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  quote: string;
  rating: 1 | 2 | 3 | 4 | 5;
}

/* ------------------------------ Câu chuyện ----------------------------- */

export interface StorySection {
  id: string;
  title: string;
  paragraphs: string[];
  image?: ImageAsset;
  pullQuote?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}
