"use client";

import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/cn";

interface QuantityControlProps {
  name: string;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
  className?: string;
}

export function QuantityControl({
  name,
  quantity,
  onAdd,
  onRemove,
  className,
}: QuantityControlProps) {
  if (quantity === 0) {
    return (
      <button
        type="button"
        onClick={onAdd}
        aria-label={`Thêm ${name} vào tạm tính`}
        className={cn(
          "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-primary/50 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary",
          className,
        )}
      >
        <Plus className="size-4" aria-hidden />
        Chọn
      </button>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex h-10 items-center rounded-full bg-primary text-on-primary",
        className,
      )}
    >
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Bớt một ${name}`}
        className="grid size-10 cursor-pointer place-items-center rounded-full transition-colors hover:bg-black/10"
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <span className="min-w-6 text-center text-sm font-bold tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onAdd}
        aria-label={`Thêm một ${name}`}
        className="grid size-10 cursor-pointer place-items-center rounded-full transition-colors hover:bg-black/10"
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
