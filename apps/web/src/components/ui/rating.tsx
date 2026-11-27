import { Star } from "lucide-react";

import { cn } from "@/lib/cn";

export function Rating({ value, className }: { value: number; className?: string }) {
  return (
    <div
      className={cn("flex items-center gap-1 text-primary", className)}
      role="img"
      aria-label={`Đánh giá ${value} trên 5 sao`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          className={cn("size-4", i < value ? "fill-current" : "opacity-30")}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}
