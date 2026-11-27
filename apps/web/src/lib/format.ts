import type { Branch } from "@nha-hang-668/shared";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

/** 285000 → "285.000 ₫" */
export function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

/** 285000 → "285K" — dùng cho nhãn giá gọn. */
export function formatPriceShort(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toLocaleString("vi-VN")}TR`;
  return `${Math.round(value / 1000)}K`;
}

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function formatDate(iso: string) {
  return dateFormatter.format(new Date(iso));
}

/** Chuẩn hoá số điện thoại cho href tel: */
export function toTelHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function googleMapsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

type MapTarget = Pick<Branch, "address" | "district" | "city" | "location">;

/** Ưu tiên toạ độ ghim (nhập ở trang quản trị) — chính xác hơn tìm theo địa chỉ. */
export function branchMapQuery(b: MapTarget) {
  return b.location
    ? `${b.location.lat},${b.location.lng}`
    : `${b.address}, ${b.district}, ${b.city}`;
}

/** Link mở Google Maps (chỉ đường) cho một cơ sở. */
export function branchMapUrl(b: MapTarget & Pick<Branch, "mapUrl">) {
  return b.mapUrl ?? googleMapsUrl(branchMapQuery(b));
}

/** Bản đồ nhúng (iframe) — không cần API key. */
export function mapEmbedUrl(query: string, zoom = 16) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&hl=vi&output=embed`;
}
