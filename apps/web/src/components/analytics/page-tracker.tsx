"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { trackEvent } from "@/lib/analytics";

/** Đếm một lượt xem mỗi khi khách mở một trang (kể cả chuyển trang không tải lại). */
export function PageTracker() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);

  useEffect(() => {
    // Chống đếm trùng khi React chạy effect 2 lần (chế độ dev) hoặc render lại cùng trang.
    if (last.current === pathname) return;
    last.current = pathname;
    trackEvent("pageview", pathname);
  }, [pathname]);

  return null;
}
