"use client";

import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";

import { useReservation, type OpenReservationOptions } from "./reservation-provider";

type ReservationButtonProps = Omit<ComponentProps<typeof Button>, "onClick"> & {
  options?: OpenReservationOptions;
};

/** Nút mở hộp thoại đặt bàn — dùng được trong cả Server Component. */
export function ReservationButton({ options, children, ...rest }: ReservationButtonProps) {
  const { open } = useReservation();
  return (
    <Button aria-haspopup="dialog" onClick={() => open(options)} {...rest}>
      {children}
    </Button>
  );
}
