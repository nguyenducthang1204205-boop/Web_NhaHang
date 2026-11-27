"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";

import { ReservationDialog } from "./reservation-dialog";
import type { ReservationBranchOption } from "./reservation-form";

export interface OpenReservationOptions {
  branchId?: string;
  promotion?: string;
  note?: string;
}

interface ReservationContextValue {
  open: (options?: OpenReservationOptions) => void;
  close: () => void;
}

const ReservationContext = createContext<ReservationContextValue | null>(null);

/**
 * Cung cấp hộp thoại đặt bàn toàn cục. Bất kỳ component nào cũng mở được qua
 * `useReservation().open({ branchId, note })` — không cần truyền props xuyên tầng.
 */
export function ReservationProvider({
  branches,
  promotions,
  children,
}: {
  branches: ReservationBranchOption[];
  promotions: string[];
  children: ReactNode;
}) {
  const [state, setState] = useState<{
    open: boolean;
    options: OpenReservationOptions;
    key: number;
  }>({ open: false, options: {}, key: 0 });

  const open = useCallback((options: OpenReservationOptions = {}) => {
    setState((s) => ({ open: true, options, key: s.key + 1 }));
  }, []);

  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  const value = useMemo(() => ({ open, close }), [open, close]);

  return (
    <ReservationContext value={value}>
      {children}
      <ReservationDialog
        key={state.key}
        open={state.open}
        onClose={close}
        branches={branches}
        promotions={promotions}
        defaults={state.options}
      />
    </ReservationContext>
  );
}

export function useReservation() {
  const ctx = use(ReservationContext);
  if (!ctx) throw new Error("useReservation phải được dùng bên trong <ReservationProvider>");
  return ctx;
}
