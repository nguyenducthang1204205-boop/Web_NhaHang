"use client";

import { TriangleAlert, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

import type { OpenReservationOptions } from "./reservation-provider";
import { ReservationForm } from "./reservation-form";
import type { ReservationBranchOption, ReservationProgress } from "./reservation-form";
import { useContactInfo } from "@/features/settings/contact-provider";

interface ReservationDialogProps {
  open: boolean;
  onClose: () => void;
  branches: ReservationBranchOption[];
  promotions: string[];
  defaults: OpenReservationOptions;
}

/**
 * Dùng <dialog> gốc của trình duyệt: tự có focus-trap, phím Esc, inert nền
 * và đọc đúng vai trò với trình đọc màn hình.
 */
export function ReservationDialog({
  open,
  onClose,
  branches,
  promotions,
  defaults,
}: ReservationDialogProps) {
  const contact = useContactInfo();
  const ref = useRef<HTMLDialogElement>(null);
  const [progress, setProgress] = useState<ReservationProgress>({ percent: 0, dirty: false });
  const [confirming, setConfirming] = useState(false);

  /** Đóng an toàn: nếu khách đã nhập dở thì hỏi lại trước khi bỏ. */
  const requestClose = () => {
    if (progress.dirty) setConfirming(true);
    else onClose();
  };

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="reservation-title"
      onClose={onClose}
      onCancel={(e) => {
        // Phím Esc: chặn đóng ngay, đi qua bước xác nhận.
        e.preventDefault();
        if (confirming) setConfirming(false);
        else requestClose();
      }}
      onClick={(e) => {
        // Bấm ra ngoài vùng nội dung (backdrop) để đóng.
        if (e.target === e.currentTarget) requestClose();
      }}
      className="m-auto max-h-[100dvh] w-full max-w-none bg-transparent p-0 text-foreground backdrop:bg-transparent sm:max-h-[92dvh] sm:max-w-2xl"
    >
      <div className="grain relative flex max-h-[100dvh] flex-col overflow-hidden border-border-strong bg-surface sm:max-h-[92dvh] sm:rounded-[1.75rem] sm:border">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -right-24 size-80 rounded-full bg-accent/25 blur-3xl"
        />
        <header className="relative flex items-start justify-between gap-4 border-b border-border px-6 pt-6 pb-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
              Đặt bàn trực tuyến
            </p>
            <h2
              id="reservation-title"
              className="mt-2 font-display text-3xl font-medium sm:text-4xl"
            >
              Giữ chỗ cho cuộc vui
            </h2>
            <p className="mt-2 text-sm text-muted">
              Hoặc gọi{" "}
              <a
                href={contact.hotlineHref}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                {contact.hotline}
              </a>{" "}
              — xác nhận trong 15 phút.
            </p>
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Đóng hộp thoại đặt bàn"
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-border-strong text-muted transition-colors hover:border-primary hover:text-primary"
          >
            <X className="size-5" aria-hidden />
          </button>
        </header>

        <div className="relative flex items-center gap-3 border-b border-border px-6 py-3 sm:px-8">
          <div
            role="progressbar"
            aria-label="Tiến độ điền thông tin đặt bàn"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.percent}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold-400 to-roe-500 transition-[width] duration-500 ease-out-expo"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <span className="w-10 text-right text-xs font-semibold text-primary tabular-nums">
            {progress.percent}%
          </span>
        </div>

        <div className="relative overflow-y-auto overscroll-contain px-6 py-6 sm:px-8">
          {open ? (
            <ReservationForm
              branches={branches}
              promotions={promotions}
              defaults={defaults}
              onDone={onClose}
              onProgress={setProgress}
            />
          ) : null}
        </div>

        {confirming ? (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reservation-confirm-title"
            aria-describedby="reservation-confirm-desc"
            className="absolute inset-0 z-10 grid place-items-center bg-background/85 p-6 backdrop-blur-sm"
          >
            <div className="w-full max-w-sm rounded-card border border-border-strong bg-surface-raised p-6 text-center shadow-lift">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent/15 text-accent">
                <TriangleAlert className="size-7" aria-hidden />
              </span>
              <h3 id="reservation-confirm-title" className="mt-4 font-display text-2xl">
                Đóng cửa sổ đặt bàn?
              </h3>
              <p id="reservation-confirm-desc" className="mt-2 text-sm text-muted">
                Thông tin bạn vừa nhập sẽ không được lưu lại.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
                <Button autoFocus className="flex-1" onClick={() => setConfirming(false)}>
                  Tiếp tục đặt bàn
                </Button>
                <Button variant="outline" className="flex-1" onClick={onClose}>
                  Huỷ đặt bàn
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
