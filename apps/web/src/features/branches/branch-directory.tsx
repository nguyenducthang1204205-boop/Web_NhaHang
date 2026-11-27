"use client";

import { useMemo, useState } from "react";

import { MapPin } from "lucide-react";

import { cn } from "@/lib/cn";
import { branchMapQuery, mapEmbedUrl } from "@/lib/format";
import type { Branch } from "@nha-hang-668/shared";

type DirectoryBranch = Pick<Branch, "id" | "name" | "address" | "district" | "city" | "location">;

/**
 * Lọc cơ sở theo quận + bản đồ Google Maps của cơ sở đang chọn. Nhận các BranchCard đã render sẵn ở server qua `cards`
 * → client chỉ lo phần lọc, không phải tải lại logic hiển thị.
 */
export function BranchDirectory({
  branches,
  cards,
}: {
  branches: DirectoryBranch[];
  cards: Record<string, React.ReactNode>;
}) {
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of branches) map.set(b.district, (map.get(b.district) ?? 0) + 1);
    return map;
  }, [branches]);
  const districts = Array.from(counts.keys());
  const [district, setDistrict] = useState<string | null>(null);
  const visible = district ? branches.filter((b) => b.district === district) : branches;
  const [mapId, setMapId] = useState<string | null>(null);
  const mapBranch = visible.find((b) => b.id === mapId) ?? visible[0];

  return (
    <>
      <div role="group" aria-label="Lọc theo quận" className="flex flex-wrap gap-2">
        {[null, ...districts].map((d) => (
          <button
            key={d ?? "all"}
            type="button"
            aria-pressed={district === d}
            onClick={() => setDistrict(d)}
            className={cn(
              "h-11 cursor-pointer rounded-full border px-5 text-sm font-medium transition-colors",
              district === d
                ? "border-primary bg-primary text-on-primary"
                : "border-border-strong text-body hover:border-primary hover:text-primary",
            )}
          >
            {d ?? "Tất cả"}
            <span
              className={cn(
                "ml-2 inline-grid min-w-6 place-items-center rounded-full px-1.5 text-xs tabular-nums",
                district === d ? "bg-white/25" : "bg-foreground/8 text-muted",
              )}
            >
              {d ? counts.get(d) : branches.length}
            </span>
          </button>
        ))}
      </div>

      {mapBranch ? (
        <div className="mt-8 overflow-hidden rounded-card border border-border bg-surface">
          <div
            role="tablist"
            aria-label="Chọn cơ sở trên bản đồ"
            className="no-scrollbar flex gap-2 overflow-x-auto border-b border-border p-3"
          >
            {visible.map((b) => (
              <button
                key={b.id}
                type="button"
                role="tab"
                aria-selected={b.id === mapBranch.id}
                onClick={() => setMapId(b.id)}
                className={cn(
                  "inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors",
                  b.id === mapBranch.id
                    ? "bg-primary/10 text-primary"
                    : "text-muted hover:bg-foreground/5 hover:text-foreground",
                )}
              >
                <MapPin className="size-4" aria-hidden />
                {b.name}
              </button>
            ))}
          </div>
          <iframe
            key={mapBranch.id}
            title={`Bản đồ ${mapBranch.name}`}
            src={mapEmbedUrl(branchMapQuery(mapBranch))}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block aspect-[4/3] w-full border-0 sm:aspect-[21/8]"
          />
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        Đang hiển thị {visible.length} cơ sở
      </p>

      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((b) => (
          <li key={b.id} id={b.id} className="scroll-mt-32">
            {cards[b.id]}
          </li>
        ))}
      </ul>
    </>
  );
}
