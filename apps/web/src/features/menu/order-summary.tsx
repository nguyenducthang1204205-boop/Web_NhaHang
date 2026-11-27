"use client";

import { ChevronUp, Download, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { useReservation } from "@/features/reservation/reservation-provider";
import { cn } from "@/lib/cn";
import { formatCurrency } from "@/lib/format";

import { QuantityControl } from "./quantity-control";
import type { OrderApi } from "./use-order";
import { useContactInfo } from "@/features/settings/contact-provider";

function buildNote(order: OrderApi) {
  const lines = order.lines.map((l) => `• ${l.item.name} × ${l.qty}`);
  return `Thực đơn chọn trước (tạm tính ${formatCurrency(order.total)}):\n${lines.join("\n")}`;
}

/** Tải bảng tạm tính về máy dưới dạng file .txt — tiện gửi cho bạn bè chốt món. */
function downloadOrder(order: OrderApi, hotline: string) {
  const now = new Date();
  const content = [
    siteConfig.name.toUpperCase(),
    `Bảng tạm tính — ${now.toLocaleString("vi-VN")}`,
    "".padEnd(40, "-"),
    ...order.lines.map(
      (l) => `${l.item.name} × ${l.qty}`.padEnd(30) + formatCurrency(l.subtotal).padStart(12),
    ),
    "".padEnd(40, "-"),
    "Tổng tạm tính".padEnd(30) + formatCurrency(order.total).padStart(12),
    "",
    "Giá tham khảo, chưa gồm VAT & phụ phí.",
    `Hotline đặt bàn: ${hotline}`,
  ].join("\r\n");

  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `tam-tinh-668-${now.toISOString().slice(0, 10)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

function SaveButton({ order, className }: { order: OrderApi; className?: string }) {
  const { hotline } = useContactInfo();
  return (
    <button
      type="button"
      onClick={() => downloadOrder(order, hotline)}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 text-xs text-subtle transition-colors hover:text-primary",
        className,
      )}
    >
      <Download className="size-3.5" aria-hidden />
      Lưu về máy
    </button>
  );
}

function OrderLines({ order }: { order: OrderApi }) {
  return (
    <ul className="flex flex-col divide-y divide-border">
      {order.lines.map(({ item, qty, subtotal }) => (
        <li key={item.id} className="flex items-center gap-3 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{item.name}</p>
            <p className="text-xs text-subtle">{formatCurrency(subtotal)}</p>
          </div>
          <QuantityControl
            name={item.name}
            quantity={qty}
            onAdd={() => order.add(item.id)}
            onRemove={() => order.remove(item.id)}
            className="h-9 [&>button]:size-9"
          />
        </li>
      ))}
    </ul>
  );
}

/** Desktop: thẻ dính bên phải. */
export function OrderSidebar({ order }: { order: OrderApi }) {
  const { open } = useReservation();

  return (
    <aside
      aria-labelledby="order-title"
      className="sticky top-40 hidden max-h-[calc(100dvh-12rem)] flex-col rounded-card border border-border bg-surface lg:flex"
    >
      <header className="flex items-center justify-between border-b border-border px-6 py-5">
        <h2 id="order-title" className="flex items-center gap-2 font-display text-2xl">
          <ShoppingBag className="size-5 text-primary" aria-hidden />
          Tạm tính
        </h2>
        {order.count > 0 ? (
          <div className="flex items-center gap-4">
            <SaveButton order={order} />
            <button
              type="button"
              onClick={order.clear}
              className="inline-flex cursor-pointer items-center gap-1 text-xs text-subtle transition-colors hover:text-danger"
            >
              <Trash2 className="size-3.5" aria-hidden />
              Xoá hết
            </button>
          </div>
        ) : null}
      </header>

      <div className="flex-1 overflow-y-auto px-6">
        {order.count === 0 ? (
          <p className="py-10 text-center text-sm leading-relaxed text-muted">
            Chọn món để xem tạm tính và gửi kèm khi đặt bàn — bếp sẽ chuẩn bị sẵn khi bạn đến.
          </p>
        ) : (
          <OrderLines order={order} />
        )}
      </div>

      <footer className="border-t border-border px-6 py-5">
        <p className="flex items-baseline justify-between">
          <span className="text-sm text-muted">{order.count} món</span>
          <span className="font-display text-3xl text-primary">{formatCurrency(order.total)}</span>
        </p>
        <p className="mt-1 text-xs text-subtle">Giá tham khảo, chưa gồm VAT & phụ phí.</p>
        <Button
          className="mt-5 w-full"
          disabled={order.count === 0}
          onClick={() => open({ note: buildNote(order) })}
        >
          Đặt bàn với thực đơn này
        </Button>
      </footer>
    </aside>
  );
}

/** Mobile: thanh nổi phía trên thanh CTA, bấm để mở rộng danh sách. */
export function OrderBar({ order }: { order: OrderApi }) {
  const { open } = useReservation();
  const [expanded, setExpanded] = useState(false);

  if (order.count === 0) return null;

  return (
    <div className="fixed inset-x-3 bottom-[5.25rem] z-30 overflow-hidden rounded-2xl border border-primary/40 bg-surface/95 shadow-lift backdrop-blur-xl lg:hidden">
      <div id="order-bar-lines" hidden={!expanded} className="max-h-[45dvh] overflow-y-auto px-4">
        <OrderLines order={order} />
        <div className="flex justify-between border-t border-border py-3">
          <SaveButton order={order} />
          <button
            type="button"
            onClick={order.clear}
            className="inline-flex cursor-pointer items-center gap-1 text-xs text-subtle transition-colors hover:text-danger"
          >
            <Trash2 className="size-3.5" aria-hidden />
            Xoá hết
          </button>
        </div>
      </div>
      <div className="flex items-center gap-3 p-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-controls="order-bar-lines"
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
        >
          <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
            <ShoppingBag className="size-5" aria-hidden />
            <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-accent text-[0.65rem] font-bold text-ink-950">
              {order.count}
            </span>
          </span>
          <span className="min-w-0">
            <span className="block text-xs text-subtle">Tạm tính</span>
            <span className="block truncate font-semibold text-primary">
              {formatCurrency(order.total)}
            </span>
          </span>
          <ChevronUp
            className={cn("size-4 text-muted transition-transform", !expanded && "rotate-180")}
            aria-hidden
          />
        </button>
        <Button size="sm" onClick={() => open({ note: buildNote(order) })}>
          Đặt bàn
        </Button>
      </div>
    </div>
  );
}
