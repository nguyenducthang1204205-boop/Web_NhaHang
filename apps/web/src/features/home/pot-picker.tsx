import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/ui/reveal";
import { ReservationButton } from "@/features/reservation/reservation-button";
import { cn } from "@/lib/cn";
import { formatCurrency } from "@/lib/format";
import type { MenuItem } from "@nha-hang-668/shared";

interface PotOption {
  people: string;
  label: string;
  text: string;
  price: string | null;
  note: string;
  featured?: boolean;
}

/**
 * "Đi mấy người?" — giúp khách chọn nhanh theo số người.
 * Nồi nhỏ = món signature, nồi nhóm = nồi lẩu giá cao nhất; tên & giá lấy từ dữ liệu thực đơn.
 */
export function PotPicker({
  signature,
  hotpots,
}: {
  signature: MenuItem | null;
  hotpots: MenuItem[];
}) {
  const small = signature ?? hotpots[0] ?? null;
  const group = [...hotpots].sort((a, b) => b.price - a.price).find((p) => p.id !== small?.id);

  const options: PotOption[] = [
    ...(small
      ? [
          {
            people: "2–3",
            label: "người",
            text: `${small.name} cho bữa tối đôi bạn, hẹn hò hay gia đình nhỏ.`,
            price: formatCurrency(small.price),
            note: `Muốn thưởng thức: ${small.name}`,
          },
        ]
      : []),
    ...(group
      ? [
          {
            people: "4–5",
            label: "người · chọn nhiều nhất",
            text: `${group.name}: nồi lớn, đủ đầy cho cả hội.`,
            price: formatCurrency(group.price),
            note: `Muốn thưởng thức: ${group.name}`,
            featured: true,
          },
        ]
      : []),
    {
      people: "10+",
      label: "người",
      text: "Phòng VIP 10 – 40 khách, sảnh tiệc tới 300 khách cho liên hoan, tất niên.",
      price: null,
      note: "Đặt tiệc — cần tư vấn thực đơn & không gian",
    },
  ];

  return (
    <section aria-labelledby="pots-title" className="bg-night-950 py-16 text-rice-50 md:py-24">
      <div className="container-page">
        <Reveal>
          <h2 id="pots-title" className="font-display text-display-lg uppercase">
            Đi mấy <span className="text-brand">người?</span>
          </h2>
        </Reveal>

        <ul
          className={cn(
            "mt-10 grid overflow-hidden rounded-card border-[3px] border-rice-50",
            options.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2",
          )}
        >
          {options.map((o) => (
            <li
              key={o.people}
              className={cn(
                "flex flex-col gap-4 border-rice-50 p-8 not-last:border-b-[3px] md:p-10 lg:not-last:border-r-[3px] lg:not-last:border-b-0",
                o.featured && "bg-brand text-on-brand",
              )}
            >
              <p className="flex flex-col gap-2">
                <span
                  className={cn(
                    "font-display text-8xl leading-[0.85] tabular-nums md:text-9xl",
                    !o.featured && "text-brand",
                  )}
                >
                  {o.people}
                </span>
                <span className="text-sm font-extrabold tracking-wide uppercase">{o.label}</span>
              </p>
              <p className={cn("max-w-sm", o.featured ? "font-semibold" : "text-rice-100/80")}>
                {o.text}
              </p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4">
                <span className="font-display text-4xl tabular-nums">
                  {o.price ?? "Báo giá theo set"}
                </span>
                <ReservationButton
                  variant={o.featured ? "primary" : "paper"}
                  options={{ note: o.note }}
                >
                  Đặt bàn
                  <ArrowRight className="size-4" aria-hidden />
                </ReservationButton>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
