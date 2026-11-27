import { cn } from "@/lib/cn";
import type { MenuTag } from "@nha-hang-668/shared";

const tagConfig: Record<MenuTag, { label: string; className: string }> = {
  signature: { label: "Signature", className: "bg-primary text-on-primary" },
  "best-seller": { label: "Bán chạy", className: "bg-accent text-ink-950" },
  new: { label: "Mới", className: "bg-river-400 text-ink-950" },
  spicy: { label: "Cay", className: "bg-roe-700 text-cream-50" },
  "for-group": { label: "Nhóm đông", className: "bg-cream-100 text-ink-900" },
};

/** Nhãn tiếng Việt của từng tag (dùng cả ở trang quản trị). */
export const menuTagLabels = Object.fromEntries(
  Object.entries(tagConfig).map(([tag, c]) => [tag, c.label]),
) as Record<MenuTag, string>;

export function MenuTags({ tags, className }: { tags?: MenuTag[]; className?: string }) {
  if (!tags?.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)} aria-label="Nhãn món">
      {tags.map((tag) => (
        <li
          key={tag}
          className={cn(
            "rounded-full px-2.5 py-1 text-[0.68rem] font-bold tracking-wider uppercase",
            tagConfig[tag].className,
          )}
        >
          {tagConfig[tag].label}
        </li>
      ))}
    </ul>
  );
}
