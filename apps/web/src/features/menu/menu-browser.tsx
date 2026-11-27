"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import { formatCurrency } from "@/lib/format";
import type { MenuCategory, MenuItem } from "@nha-hang-668/shared";

import { MenuTags } from "./menu-tags";
import { OrderBar, OrderSidebar } from "./order-summary";
import { QuantityControl } from "./quantity-control";
import { useOrder, type OrderApi } from "./use-order";

interface MenuBrowserProps {
  categories: MenuCategory[];
  items: MenuItem[];
}

/** Theo dõi danh mục đang hiển thị để làm nổi bật tab tương ứng (scroll-spy). */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0] ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

export function MenuBrowser({ categories, items }: MenuBrowserProps) {
  const order = useOrder(items);
  const [ids] = useState(() => categories.map((c) => c.id));
  const active = useActiveSection(ids);

  return (
    <>
      {/* Thanh danh mục dính */}
      <nav
        aria-label="Danh mục thực đơn"
        className="sticky top-18 z-30 border-y border-border bg-background/90 backdrop-blur-xl"
      >
        <ul className="container-page no-scrollbar flex gap-2 overflow-x-auto py-3">
          {categories.map((c) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                aria-current={active === c.id ? "true" : undefined}
                className={cn(
                  "inline-flex h-10 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors",
                  active === c.id
                    ? "bg-primary text-on-primary"
                    : "text-body hover:bg-foreground/5 hover:text-primary",
                )}
              >
                {c.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-page grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="flex flex-col gap-24 lg:col-span-8">
          {categories.map((category) => {
            const list = items.filter((i) => i.categoryId === category.id);
            const withImage = list.some((i) => i.image);
            return (
              <section
                key={category.id}
                id={category.id}
                aria-labelledby={`${category.id}-title`}
                className="scroll-mt-40"
              >
                <header className="mb-8 border-b border-border pb-6">
                  <h2 id={`${category.id}-title`} className="font-display text-4xl md:text-5xl">
                    {category.name}
                  </h2>
                  <p className="mt-2 text-muted">{category.description}</p>
                </header>

                {withImage ? (
                  <ul className="grid gap-5 sm:grid-cols-2">
                    {list.map((item) => (
                      <MenuCard key={item.id} item={item} order={order} />
                    ))}
                  </ul>
                ) : (
                  <ul className="flex flex-col">
                    {list.map((item) => (
                      <MenuRow key={item.id} item={item} order={order} />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>

        <div className="lg:col-span-4">
          <OrderSidebar order={order} />
        </div>
      </div>

      <OrderBar order={order} />
    </>
  );
}

function MenuCard({ item, order }: { item: MenuItem; order: OrderApi }) {
  return (
    <li className="group flex flex-col overflow-hidden rounded-card border border-border bg-surface transition-colors duration-500 hover:border-primary/40">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-raised">
        {item.image ? (
          <Image
            src={item.image.src}
            alt={item.image.alt}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-105"
          />
        ) : null}
        <MenuTags tags={item.tags} className="absolute top-3 left-3" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-display text-2xl leading-tight">{item.name}</h3>
        <p className="text-sm leading-relaxed text-muted">{item.description}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p>
            <span className="block text-lg font-semibold text-primary">
              {formatCurrency(item.price)}
            </span>
            <span className="text-xs text-subtle">{item.unit}</span>
          </p>
          <QuantityControl
            name={item.name}
            quantity={order.quantities[item.id] ?? 0}
            onAdd={() => order.add(item.id)}
            onRemove={() => order.remove(item.id)}
          />
        </div>
      </div>
    </li>
  );
}

/** Kiểu thực đơn cổ điển: tên — đường chấm — giá. */
function MenuRow({ item, order }: { item: MenuItem; order: OrderApi }) {
  return (
    <li className="flex items-center gap-4 border-b border-border py-5">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <h3 className="font-display text-2xl">{item.name}</h3>
          <span
            aria-hidden
            className="mb-1.5 hidden flex-1 border-b border-dotted border-border-strong sm:block"
          />
          <span className="font-semibold whitespace-nowrap text-primary">
            {formatCurrency(item.price)}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted">
          {item.description} <span className="text-subtle">· {item.unit}</span>
        </p>
      </div>
      <QuantityControl
        name={item.name}
        quantity={order.quantities[item.id] ?? 0}
        onAdd={() => order.add(item.id)}
        onRemove={() => order.remove(item.id)}
      />
    </li>
  );
}
