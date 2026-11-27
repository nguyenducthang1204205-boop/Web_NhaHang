"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import { nowInVietnam, toMinutes } from "@nha-hang-668/shared";

/** Đọc "10:00 – 23:00" → [600, 1380]. Trả null nếu chuỗi không đúng định dạng. */
function parseHours(label: string): [number, number] | null {
  const match = label.match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);
  if (!match?.[1] || !match[2]) return null;
  return [toMinutes(match[1].padStart(5, "0")), toMinutes(match[2].padStart(5, "0"))];
}

function isOpen(hours: [number, number], minutes: number) {
  const [open, close] = hours;
  // Hỗ trợ giờ đóng qua nửa đêm (vd 10:00 – 01:00).
  return close > open ? minutes >= open && minutes < close : minutes >= open || minutes < close;
}

/**
 * Nhãn "Đang mở cửa / Đã đóng cửa" tính theo giờ Việt Nam, cập nhật mỗi phút.
 * Render ở client để không bị cache cùng HTML trang.
 */
export function OpenStatus({
  openingHours,
  className,
}: {
  openingHours: string;
  className?: string;
}) {
  const [open, setOpen] = useState<boolean | null>(null);

  useEffect(() => {
    const hours = parseHours(openingHours);
    if (!hours) return;
    const update = () => setOpen(isOpen(hours, nowInVietnam().minutes));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [openingHours]);

  if (open === null) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase backdrop-blur",
        open ? "bg-white/90 text-success" : "bg-ink-950/70 text-cream-200",
        className,
      )}
    >
      <span className="relative flex size-2">
        {open ? (
          <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-75" />
        ) : null}
        <span className={cn("relative size-2 rounded-full", open ? "bg-success" : "bg-subtle")} />
      </span>
      {open ? "Đang mở cửa" : "Đã đóng cửa"}
    </span>
  );
}
