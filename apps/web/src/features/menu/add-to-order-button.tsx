"use client";

import { Check, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";

import { addToStoredOrder } from "./use-order";

/**
 * Nút "Đặt món" dùng ngoài trang thực đơn: thêm món vào tạm tính (localStorage),
 * rồi gợi ý sang /thuc-don để xem tổng và đặt bàn kèm thực đơn.
 */
export function AddToOrderButton({
  itemId,
  itemName,
  className,
  compact = false,
}: {
  itemId: string;
  itemName: string;
  className?: string;
  /** Nút gọn cho thẻ món nhỏ: chữ "Đặt", cao 40px. */
  compact?: boolean;
}) {
  const [qty, setQty] = useState(0);

  useEffect(() => {
    if (qty === 0) return;
    const timer = window.setTimeout(() => setQty(0), 3500);
    return () => window.clearTimeout(timer);
  }, [qty]);

  return (
    <div className={cn("relative z-10 flex flex-wrap items-center gap-x-3 gap-y-1", className)}>
      <button
        type="button"
        onClick={() => setQty(addToStoredOrder(itemId))}
        aria-label={`Thêm ${itemName} vào tạm tính`}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border-[3px] border-night-950 font-extrabold transition-colors duration-200",
          compact ? "h-10 px-3.5 text-sm" : "h-11 px-4 text-sm",
          qty > 0
            ? "bg-surface text-success"
            : "bg-night-950 text-rice-50 hover:bg-brand hover:text-on-brand",
        )}
      >
        {qty > 0 ? (
          <Check className="size-4" aria-hidden />
        ) : (
          <Plus className="size-4" aria-hidden />
        )}
        {qty > 0 ? `Đã thêm (${qty})` : compact ? "Đặt" : "Đặt món"}
      </button>
      <span aria-live="polite" className="text-xs">
        {qty > 0 ? (
          <Link
            href="/thuc-don"
            className="font-semibold text-foreground underline underline-offset-4 hover:text-primary"
          >
            Xem tạm tính
          </Link>
        ) : null}
      </span>
    </div>
  );
}
