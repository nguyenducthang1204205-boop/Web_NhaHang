"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type { MenuItem } from "@nha-hang-668/shared";

export const ORDER_STORAGE_KEY = "668:order:v1";
const STORAGE_KEY = ORDER_STORAGE_KEY;

type Quantities = Record<string, number>;

function readStorage(): Quantities {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? (parsed as Quantities) : {};
  } catch {
    return {};
  }
}

/**
 * Thêm 1 phần món vào tạm tính đã lưu — dùng ở các trang ngoài thực đơn (vd trang chủ).
 * Trả về số lượng mới của món đó.
 */
export function addToStoredOrder(id: string): number {
  const current = readStorage();
  const qty = Math.min((current[id] ?? 0) + 1, 99);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, [id]: qty }));
  } catch {
    /* bộ nhớ bị chặn — bỏ qua */
  }
  return qty;
}

/**
 * Giỏ "tạm tính" — khách chọn món trước khi đặt bàn.
 * Lưu localStorage (chỉ là tiện ích phía khách; mất cũng không sao).
 */
export function useOrder(items: MenuItem[]) {
  const [quantities, setQuantities] = useState<Quantities>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Đồng bộ một lần từ localStorage sau khi mount (tránh lệch hydration).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuantities(readStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities));
    } catch {
      /* bộ nhớ bị chặn — bỏ qua */
    }
  }, [quantities, hydrated]);

  const setQuantity = useCallback((id: string, qty: number) => {
    setQuantities((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id];
      else next[id] = Math.min(qty, 99);
      return next;
    });
  }, []);

  const add = useCallback(
    (id: string) => setQuantities((p) => ({ ...p, [id]: (p[id] ?? 0) + 1 })),
    [],
  );
  const remove = useCallback(
    (id: string) =>
      setQuantities((p) => {
        const qty = (p[id] ?? 0) - 1;
        const next = { ...p };
        if (qty <= 0) delete next[id];
        else next[id] = qty;
        return next;
      }),
    [],
  );
  const clear = useCallback(() => setQuantities({}), []);

  const lines = useMemo(() => {
    const byId = new Map(items.map((i) => [i.id, i]));
    return Object.entries(quantities).flatMap(([id, qty]) => {
      const item = byId.get(id);
      return item ? [{ item, qty, subtotal: item.price * qty }] : [];
    });
  }, [items, quantities]);

  const total = lines.reduce((sum, l) => sum + l.subtotal, 0);
  const count = lines.reduce((sum, l) => sum + l.qty, 0);

  return { quantities, lines, total, count, add, remove, setQuantity, clear };
}

export type OrderApi = ReturnType<typeof useOrder>;
