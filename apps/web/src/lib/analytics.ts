"use client";

import {
  API_PREFIX,
  detectTrafficSource,
  trafficSources,
  type AnalyticsEventType,
  type TrafficSource,
} from "@nha-hang-668/shared";

import { PUBLIC_API_URL } from "@/lib/api/client";

const SOURCE_KEY = "668_src";

/**
 * Khách đến từ đâu (Google, Facebook, Zalo…) — xác định ở trang đầu tiên của phiên,
 * nhớ trong sessionStorage để các trang sau (referrer là chính website) không bị tính là "trực tiếp".
 * Không dùng cookie, không lưu gì định danh khách.
 */
export function getTrafficSource(): TrafficSource {
  try {
    const saved = sessionStorage.getItem(SOURCE_KEY);
    if (saved && (trafficSources as readonly string[]).includes(saved))
      return saved as TrafficSource;
  } catch {
    // sessionStorage bị chặn (chế độ riêng tư) → tính lại mỗi lần.
  }
  const source = detectTrafficSource({
    referrer: document.referrer,
    search: location.search,
    userAgent: navigator.userAgent,
    ownHost: location.hostname,
  });
  try {
    sessionStorage.setItem(SOURCE_KEY, source);
  } catch {
    // bỏ qua
  }
  return source;
}

/**
 * Gửi một sự kiện thống kê. "Bắn rồi quên": lỗi mạng không ảnh hưởng gì tới khách.
 * Content-Type text/plain → trình duyệt không cần hỏi CORS trước (nhẹ hơn, gửi được cả khi đóng trang).
 */
export function trackEvent(type: AnalyticsEventType, path = location.pathname) {
  try {
    const body = JSON.stringify({ type, path, source: getTrafficSource() });
    void fetch(`${PUBLIC_API_URL}${API_PREFIX}/events`, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body,
      keepalive: true,
      credentials: "omit",
    }).catch(() => {});
  } catch {
    // bỏ qua
  }
}
