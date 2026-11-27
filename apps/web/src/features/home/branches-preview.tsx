import { ArrowUpRight, Clock, MapPin, Navigation, Phone, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { amenityLabels } from "@/features/branches/amenity-labels";
import { ReservationButton } from "@/features/reservation/reservation-button";
import { cn } from "@/lib/cn";
import { branchMapUrl } from "@/lib/format";
import type { Branch } from "@nha-hang-668/shared";

/**
 * Địa chỉ nhà hàng trên trang chủ.
 * - 1 địa điểm: ảnh lớn + thẻ thông tin (địa chỉ, giờ, điện thoại, chỉ đường).
 * - Nhiều cơ sở: lưới thẻ ảnh kèm nhãn dán địa chỉ.
 */
export function BranchesPreview({ branches }: { branches: Branch[] }) {
  const open = branches.filter((b) => b.status !== "coming-soon");
  const single = branches.length === 1 ? branches[0] : undefined;
  const { town, city } = siteConfig.location;

  return (
    <section aria-labelledby="branches-title" className="py-16 md:py-24">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            eyebrow={single ? "Địa chỉ" : "Hệ thống cơ sở"}
            id="branches-title"
            title={
              single ? (
                <>
                  Hẹn bạn ở
                  <br />
                  <em className="text-gradient-gold">{town}</em>
                </>
              ) : (
                <>
                  {open.length} điểm hẹn
                  <br />
                  <em className="text-gradient-gold">ở {city}</em>
                </>
              )
            }
          />
          {single ? null : (
            <ButtonLink href="/co-so" variant="outline" className="self-start md:self-auto">
              Xem bản đồ & chi tiết
              <ArrowUpRight className="size-4" aria-hidden />
            </ButtonLink>
          )}
        </div>

        {single ? <SingleLocation branch={single} /> : <BranchGrid branches={branches} />}
      </div>
    </section>
  );
}

function SingleLocation({ branch: b }: { branch: Branch }) {
  const comingSoon = b.status === "coming-soon";
  const rows = [
    { icon: MapPin, label: "Địa chỉ", value: `${b.address}, ${b.district}, ${b.city}` },
    { icon: Clock, label: "Giờ mở cửa", value: `${b.openingHours} hằng ngày` },
    { icon: Phone, label: "Đặt bàn", value: b.phone },
    { icon: Users, label: "Sức chứa", value: `${b.capacity.toLocaleString("vi-VN")} khách` },
  ];

  return (
    <Reveal className="mt-10 grid gap-7 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <div className="relative aspect-[4/3] overflow-hidden card-brutal bg-night-950 lg:aspect-auto lg:min-h-[22rem]">
        <Image
          src={b.image.src}
          alt={b.image.alt}
          fill
          sizes="(min-width: 1024px) 55vw, 100vw"
          className={cn("object-cover", comingSoon && "grayscale")}
        />
        <span className="absolute top-5 left-5 -rotate-3 rounded-pill border-[3px] border-night-950 bg-brand px-4 py-1.5 text-sm font-extrabold uppercase">
          {comingSoon ? "Sắp khai trương" : "Đang mở cửa"}
        </span>
      </div>

      <div className="flex flex-col gap-4 card-brutal bg-surface p-6 md:p-7">
        <h3 className="font-display text-4xl leading-[1.05] uppercase md:text-5xl">{b.name}</h3>

        <dl className="flex flex-col divide-y-2 divide-night-950/10">
          {rows.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-4 py-2.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-night-950 text-rice-50">
                <Icon className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <dt className="text-xs font-extrabold tracking-[0.12em] text-muted uppercase">
                  {label}
                </dt>
                <dd className="mt-0.5 font-semibold">{value}</dd>
              </div>
            </div>
          ))}
        </dl>

        {b.amenities.length ? (
          <ul className="flex flex-wrap gap-2" aria-label="Tiện ích">
            {b.amenities.map((a) => (
              <li
                key={a}
                className="rounded-pill border-2 border-night-950 bg-rice-100 px-3 py-1 text-sm font-bold"
              >
                {amenityLabels[a]}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex flex-wrap gap-3 pt-2">
          <ReservationButton disabled={comingSoon} options={{ branchId: b.id }}>
            {comingSoon ? "Sắp khai trương" : "Đặt bàn"}
          </ReservationButton>
          <ButtonLink href={branchMapUrl(b)} variant="outline" target="_blank" rel="noreferrer">
            <Navigation className="size-4" aria-hidden />
            Chỉ đường
          </ButtonLink>
        </div>
      </div>
    </Reveal>
  );
}

function BranchGrid({ branches }: { branches: Branch[] }) {
  return (
    // auto-fill (không phải auto-fit): giữ cỡ thẻ cố định khi chỉ có ít cơ sở.
    <ul className="mt-10 grid grid-cols-1 gap-6 min-[420px]:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(15rem,1fr))]">
      {branches.map((b, i) => {
        const comingSoon = b.status === "coming-soon";
        return (
          <Reveal as="li" key={b.id} delay={i * 80}>
            <article className="group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden card-brutal bg-night-950 p-4">
              <Image
                src={b.image.src}
                alt={b.image.alt}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className={cn(
                  "-z-10 object-cover transition-transform duration-700 group-hover:scale-105",
                  comingSoon && "grayscale",
                )}
              />
              {comingSoon ? (
                <span className="absolute top-4 right-4 rotate-6 rounded-pill border-2 border-night-950 bg-brand px-3 py-1 text-xs font-extrabold uppercase">
                  Sắp mở
                </span>
              ) : null}
              <div className="rounded-2xl border-[3px] border-night-950 bg-rice-50 p-4">
                <h3 className="font-display text-2xl leading-tight uppercase">
                  <Link href={`/co-so#${b.id}`} className="hover:text-primary">
                    {b.name}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {b.address}, {b.district}
                </p>
                <ReservationButton
                  size="sm"
                  variant="accent"
                  disabled={comingSoon}
                  options={{ branchId: b.id }}
                  className="mt-3 w-full"
                >
                  {comingSoon ? "Sắp khai trương" : "Đặt bàn tại đây"}
                </ReservationButton>
              </div>
            </article>
          </Reveal>
        );
      })}
    </ul>
  );
}
