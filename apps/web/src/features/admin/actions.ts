"use server";

import {
  branchInputSchema,
  menuItemInputSchema,
  promotionInputSchema,
  siteImageInputSchema,
  siteSettingsSchema,
  toFieldErrors,
  type AdminBranch,
  type AdminMenuItem,
  type AdminPromotion,
  type SiteImageKey,
  type SiteImageOverrides,
  type SiteSettings,
  type UploadResponse,
} from "@nha-hang-668/shared";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";

import { adminApi, type AdminResult } from "@/lib/admin/api";
import { login, logout, requireAdmin } from "@/lib/admin/session";
import { resolveMediaUrl } from "@/lib/media";

import { bool, lines, list, optionalNumber, paragraphs, str, type FormState } from "./form-state";

/* --------------------------------- Chung --------------------------------- */

/** Làm mới dữ liệu website công khai (theo tag) + các trang quản trị sau khi thay đổi. */
function refresh(...tags: string[]) {
  for (const tag of tags) updateTag(tag);
  revalidatePath("/admin", "layout");
}

function invalid(error: z.ZodError): FormState {
  return {
    status: "error",
    message: "Vui lòng kiểm tra lại các ô được đánh dấu.",
    errors: toFieldErrors(error) as Record<string, string>,
  };
}

function failed(result: Extract<AdminResult<unknown>, { ok: false }>): FormState {
  return { status: "error", message: result.message, errors: result.errors };
}

/* ------------------------------- Đăng nhập ------------------------------- */

export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const result = await login(str(fd, "password"));
  if (!result.ok) return { status: "error", message: result.message };
  const next = str(fd, "next");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

/* ---------------------------------- Ảnh ---------------------------------- */

export type UploadState = { ok: true; path: string; url: string } | { ok: false; message: string };

export async function uploadImageAction(fd: FormData): Promise<UploadState> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Chưa chọn ảnh." };
  if (file.size > 5 * 1024 * 1024) return { ok: false, message: "Ảnh quá lớn (tối đa 5MB)." };

  const body = new FormData();
  body.append("file", file, file.name);
  const result = await adminApi.post<UploadResponse>("/admin/uploads", body);
  if (!result.ok) return { ok: false, message: result.message };
  return { ok: true, path: result.data.path, url: resolveMediaUrl(result.data.path) };
}

/* ------------------------------- Google Maps ------------------------------ */

const MAP_HOSTS = /^(maps\.app\.goo\.gl|goo\.gl|(www\.)?google\.[a-z.]+|maps\.google\.[a-z.]+)$/;

/**
 * Link rút gọn (maps.app.goo.gl/...) → link đầy đủ chứa toạ độ.
 * Chỉ theo dõi chuyển hướng tới tên miền Google (chống SSRF).
 */
export async function resolveMapLinkAction(link: string): Promise<string | null> {
  await requireAdmin();
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  for (let hop = 0; hop < 4; hop++) {
    if (url.protocol !== "https:" || !MAP_HOSTS.test(url.hostname)) return null;
    if (!/goo\.gl$/.test(url.hostname)) return url.toString();
    const res = await fetch(url, { redirect: "manual", cache: "no-store" }).catch(() => null);
    const location = res?.headers.get("location");
    if (!location) return null;
    url = new URL(location, url);
  }
  return url.toString();
}

/* --------------------------------- Món ăn -------------------------------- */

export async function saveMenuItemAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = menuItemInputSchema.safeParse({
    name: str(fd, "name"),
    categoryId: str(fd, "categoryId"),
    description: str(fd, "description"),
    price: str(fd, "price"),
    unit: str(fd, "unit"),
    imageUrl: str(fd, "imageUrl"),
    imageAlt: str(fd, "imageAlt"),
    tags: list(fd, "tags"),
    featured: bool(fd, "featured"),
    available: bool(fd, "available"),
    sortOrder: str(fd, "sortOrder") || 0,
  });
  if (!parsed.success) return invalid(parsed.error);

  const id = str(fd, "id");
  const result = id
    ? await adminApi.patch<AdminMenuItem>(
        `/admin/menu-items/${encodeURIComponent(id)}`,
        parsed.data,
      )
    : await adminApi.post<AdminMenuItem>("/admin/menu-items", parsed.data);
  if (!result.ok) return failed(result);

  refresh("menu");
  redirect(`/admin/mon-an?saved=${encodeURIComponent(result.data.name)}`);
}

export async function deleteMenuItemAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const result = await adminApi.delete(`/admin/menu-items/${encodeURIComponent(str(fd, "id"))}`);
  if (!result.ok) return failed(result);
  refresh("menu");
  return { status: "success", message: "Đã xoá món." };
}

/** Bật/tắt nhanh "Hiển thị" hoặc "Nổi bật" ngay trên danh sách. */
export async function toggleMenuItemAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const field = str(fd, "field");
  if (field !== "available" && field !== "featured")
    return { status: "error", message: "Thao tác không hợp lệ." };
  const result = await adminApi.patch(`/admin/menu-items/${encodeURIComponent(str(fd, "id"))}`, {
    [field]: str(fd, "value") === "true",
  });
  if (!result.ok) return failed(result);
  refresh("menu");
  return { status: "success", message: "Đã cập nhật." };
}

/* --------------------------------- Ưu đãi -------------------------------- */

export async function savePromotionAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = promotionInputSchema.safeParse({
    title: str(fd, "title"),
    excerpt: str(fd, "excerpt"),
    body: paragraphs(fd, "body"),
    imageUrl: str(fd, "imageUrl"),
    imageAlt: str(fd, "imageAlt"),
    badge: str(fd, "badge"),
    publishedAt: str(fd, "publishedAt"),
    validUntil: str(fd, "validUntil"),
    terms: lines(fd, "terms"),
    published: bool(fd, "published"),
  });
  if (!parsed.success) return invalid(parsed.error);

  const slug = str(fd, "slug");
  const result = slug
    ? await adminApi.put<AdminPromotion>(
        `/admin/promotions/${encodeURIComponent(slug)}`,
        parsed.data,
      )
    : await adminApi.post<AdminPromotion>("/admin/promotions", parsed.data);
  if (!result.ok) return failed(result);

  refresh("promotions");
  redirect(`/admin/uu-dai?saved=${encodeURIComponent(result.data.title)}`);
}

export async function deletePromotionAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const result = await adminApi.delete(`/admin/promotions/${encodeURIComponent(str(fd, "slug"))}`);
  if (!result.ok) return failed(result);
  refresh("promotions");
  return { status: "success", message: "Đã xoá chương trình." };
}

export async function togglePromotionAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const slug = str(fd, "slug");
  const current = await adminApi.get<AdminPromotion>(
    `/admin/promotions/${encodeURIComponent(slug)}`,
  );
  if (!current.ok) return failed(current);
  const p = current.data;
  const result = await adminApi.put(`/admin/promotions/${encodeURIComponent(slug)}`, {
    title: p.title,
    excerpt: p.excerpt,
    body: p.body,
    imageUrl: p.imageUrl,
    imageAlt: p.imageAlt,
    badge: p.badge,
    publishedAt: p.publishedAt,
    validUntil: p.validUntil,
    terms: p.terms,
    published: str(fd, "value") === "true",
  });
  if (!result.ok) return failed(result);
  refresh("promotions");
  return { status: "success", message: "Đã cập nhật." };
}

/* --------------------------------- Cơ sở --------------------------------- */

export async function saveBranchAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = branchInputSchema.safeParse({
    name: str(fd, "name"),
    address: str(fd, "address"),
    district: str(fd, "district"),
    city: str(fd, "city"),
    phone: str(fd, "phone"),
    openingHours: str(fd, "openingHours"),
    capacity: str(fd, "capacity"),
    amenities: list(fd, "amenities"),
    imageUrl: str(fd, "imageUrl"),
    imageAlt: str(fd, "imageAlt"),
    status: str(fd, "status") || "open",
    latitude: optionalNumber(fd, "latitude"),
    longitude: optionalNumber(fd, "longitude"),
    mapUrl: str(fd, "mapUrl"),
    published: bool(fd, "published"),
    sortOrder: str(fd, "sortOrder") || 0,
  });
  if (!parsed.success) return invalid(parsed.error);
  if ((parsed.data.latitude === null) !== (parsed.data.longitude === null)) {
    return {
      status: "error",
      message: "Cần nhập đủ cả vĩ độ và kinh độ (hoặc để trống cả hai).",
      errors: { latitude: "Nhập đủ cả hai toạ độ" },
    };
  }

  const id = str(fd, "id");
  const result = id
    ? await adminApi.patch<AdminBranch>(`/admin/branches/${encodeURIComponent(id)}`, parsed.data)
    : await adminApi.post<AdminBranch>("/admin/branches", parsed.data);
  if (!result.ok) return failed(result);

  refresh("branches");
  redirect(`/admin/co-so?saved=${encodeURIComponent(result.data.name)}`);
}

export async function deleteBranchAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const result = await adminApi.delete(`/admin/branches/${encodeURIComponent(str(fd, "id"))}`);
  if (!result.ok) return failed(result);
  refresh("branches");
  return { status: "success", message: "Đã xoá cơ sở." };
}

export async function toggleBranchAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const result = await adminApi.patch(`/admin/branches/${encodeURIComponent(str(fd, "id"))}`, {
    published: str(fd, "value") === "true",
  });
  if (!result.ok) return failed(result);
  refresh("branches");
  return { status: "success", message: "Đã cập nhật." };
}

/* ------------------------------ Cài đặt chung ----------------------------- */

export async function saveSettingsAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = siteSettingsSchema.safeParse({
    hotline: str(fd, "hotline"),
    email: str(fd, "email"),
    zalo: str(fd, "zalo"),
    facebook: str(fd, "facebook"),
    instagram: str(fd, "instagram"),
    tiktok: str(fd, "tiktok"),
    youtube: str(fd, "youtube"),
    openingHours: str(fd, "openingHours"),
  });
  if (!parsed.success) return invalid(parsed.error);

  const result = await adminApi.put<SiteSettings>("/admin/settings", parsed.data);
  if (!result.ok) return failed(result);
  refresh("settings");
  return { status: "success", message: "Đã lưu — website đã cập nhật thông tin mới." };
}

/* --------------------------- Hình ảnh giao diện --------------------------- */

/** Thay ảnh cho một vị trí trên giao diện; ảnh rỗng = dùng lại ảnh mẫu. */
export async function saveSiteImageAction(
  key: SiteImageKey,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  await requireAdmin();
  const parsed = siteImageInputSchema.safeParse({
    url: str(fd, "imageUrl"),
    alt: str(fd, "imageAlt"),
  });
  if (!parsed.success) {
    const state = invalid(parsed.error);
    // Ô ảnh trong form tên "imageUrl" — đổi tên lỗi cho khớp.
    if (state.status === "error" && state.errors?.url) state.errors.imageUrl = state.errors.url;
    return state;
  }

  const result = await adminApi.put<SiteImageOverrides>(
    `/admin/site-images/${encodeURIComponent(key)}`,
    parsed.data,
  );
  if (!result.ok) return failed(result);
  refresh("site-images", "story");
  return {
    status: "success",
    message: parsed.data.url
      ? "Đã lưu — website đang dùng ảnh mới."
      : "Đã bỏ ảnh đã thay — website quay về ảnh mẫu.",
  };
}

/* ------------------------------ Đơn đặt bàn ------------------------------ */

const reservationStatusLabels: Record<string, string> = {
  pending: "Đã mở lại đơn.",
  confirmed: "Đã xác nhận đơn.",
  completed: "Đã ghi nhận khách đến ăn.",
  cancelled: "Đã huỷ đơn.",
};

/** Xác nhận / Khách đã đến / Huỷ / Mở lại — ngay trên danh sách đơn. */
export async function updateReservationStatusAction(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  await requireAdmin();
  const status = str(fd, "status");
  if (!(status in reservationStatusLabels))
    return { status: "error", message: "Thao tác không hợp lệ." };
  const result = await adminApi.patch(
    `/reservations/${encodeURIComponent(str(fd, "code"))}/status`,
    { status },
  );
  if (!result.ok) return failed(result);
  revalidatePath("/admin", "layout");
  return { status: "success", message: reservationStatusLabels[status] ?? "Đã cập nhật." };
}
