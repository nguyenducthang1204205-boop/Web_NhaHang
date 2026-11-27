import { Clock, MapPin, Navigation, Phone, Users } from "lucide-react";
import Image from "next/image";

import { amenityLabels } from "./amenity-labels";
import { OpenStatus } from "./open-status";
import { ReservationButton } from "@/features/reservation/reservation-button";
import { cn } from "@/lib/cn";
import { branchMapUrl, toTelHref } from "@/lib/format";
import type { Branch } from "@nha-hang-668/shared";

export function BranchCard({ branch, className }: { branch: Branch; className?: string }) {
  const comingSoon = branch.status === "coming-soon";
  const mapUrl = branchMapUrl(branch);

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-card border border-border bg-surface transition-colors duration-500 hover:border-primary/40",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={branch.image.src}
          alt={branch.image.alt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={cn(
            "object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-105",
            comingSoon && "grayscale-[60%]",
          )}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent" />
        <span
          className={cn(
            "absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase",
            comingSoon ? "bg-cream-100 text-ink-900" : "bg-white/90 text-primary backdrop-blur",
          )}
        >
          {comingSoon ? "Sắp khai trương" : branch.district}
        </span>
        {comingSoon ? null : (
          <OpenStatus openingHours={branch.openingHours} className="absolute top-4 right-4" />
        )}
        <h3 className="absolute bottom-4 left-5 font-display text-3xl font-medium text-cream-50">
          {branch.name}
        </h3>
      </div>

      <div className="flex flex-1 flex-col gap-5 p-5 sm:p-6">
        <ul className="flex flex-col gap-2.5 text-sm text-body">
          <li className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            {branch.address}, {branch.district}, {branch.city}
          </li>
          <li className="flex items-center gap-3">
            <Clock className="size-4 shrink-0 text-primary" aria-hidden />
            {branch.openingHours}
          </li>
          <li className="flex items-center gap-3">
            <Users className="size-4 shrink-0 text-primary" aria-hidden />
            Sức chứa {branch.capacity} khách
          </li>
          <li className="flex items-center gap-3">
            <Phone className="size-4 shrink-0 text-primary" aria-hidden />
            <a href={toTelHref(branch.phone)} className="hover:text-primary">
              {branch.phone}
            </a>
          </li>
        </ul>

        <ul className="flex flex-wrap gap-2" aria-label="Tiện ích">
          {branch.amenities.map((a) => (
            <li
              key={a}
              className="rounded-full border border-border-strong px-3 py-1 text-xs text-muted"
            >
              {amenityLabels[a]}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex gap-3 pt-1">
          <a
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-border-strong text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
          >
            <Navigation className="size-4" aria-hidden />
            Chỉ đường
          </a>
          <ReservationButton
            size="sm"
            className="h-11 flex-1"
            disabled={comingSoon}
            options={{ branchId: branch.id }}
          >
            Đặt bàn tại đây
          </ReservationButton>
        </div>
      </div>
    </article>
  );
}
