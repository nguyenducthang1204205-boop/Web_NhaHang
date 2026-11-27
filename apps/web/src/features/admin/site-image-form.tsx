"use client";

import type { SiteImageKey } from "@nha-hang-668/shared";
import { RotateCcw } from "lucide-react";
import { startTransition, useActionState, useMemo } from "react";

import { resolveMediaUrl } from "@/lib/media";

import { saveSiteImageAction } from "./actions";
import { idleState } from "./form-state";
import { ImageField } from "./image-field";
import { fieldError, FormAlert, SubmitButton, submitWith } from "./ui";

/**
 * Thẻ sửa ảnh cho MỘT vị trí trên giao diện: xem ảnh mẫu đang dùng, tải ảnh thật lên / dán link,
 * hoặc bỏ ảnh đã thay để quay về ảnh mẫu.
 */
export function SiteImageForm({
  slotKey,
  label,
  hint,
  defaultImage,
  current,
}: {
  slotKey: SiteImageKey;
  label: string;
  hint: string;
  /** Ảnh mẫu (dùng khi chưa thay) */
  defaultImage?: { src: string; alt: string };
  /** Ảnh đã thay (nếu có) */
  current?: { url: string; alt: string };
}) {
  const save = useMemo(() => saveSiteImageAction.bind(null, slotKey), [slotKey]);
  const [state, action, pending] = useActionState(save, idleState);

  const resetToDefault = () => {
    const fd = new FormData();
    fd.set("imageUrl", "");
    fd.set("imageAlt", "");
    startTransition(() => action(fd));
  };

  return (
    <form
      onSubmit={submitWith(action)}
      noValidate
      className="flex flex-col gap-4 rounded-card border border-border bg-surface p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-foreground">{label}</h3>
          <p className="mt-0.5 text-sm text-muted">{hint}</p>
        </div>
        <span
          className={
            current
              ? "rounded-pill bg-success/15 px-3 py-1 text-xs font-bold text-success"
              : "rounded-pill bg-surface-raised px-3 py-1 text-xs font-bold text-muted"
          }
        >
          {current ? "Đã thay ảnh" : "Đang dùng ảnh mẫu"}
        </span>
      </div>

      {!current && defaultImage ? (
        <div className="flex items-center gap-3 rounded-xl bg-surface-raised p-2.5">
          {/* Ảnh mẫu xem trước trong trang quản trị — không cần next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveMediaUrl(defaultImage.src)}
            alt=""
            className="size-14 shrink-0 rounded-lg object-cover"
          />
          <p className="text-xs text-muted">
            Ảnh mẫu đang hiện trên website. Tải ảnh thật lên bên dưới rồi bấm <b>Lưu ảnh</b>.
          </p>
        </div>
      ) : null}

      <ImageField
        label="Ảnh mới"
        defaultValue={current?.url ?? ""}
        defaultAlt={current?.alt ?? ""}
        error={fieldError(state, "imageUrl")}
        className="sm:col-span-1"
      />

      <FormAlert state={state} />

      <div className="flex flex-wrap gap-2">
        <SubmitButton pending={pending}>Lưu ảnh</SubmitButton>
        {current ? (
          <button
            type="button"
            onClick={resetToDefault}
            disabled={pending}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border-2 border-border-strong px-5 text-sm font-semibold text-muted transition-colors hover:text-foreground disabled:opacity-60"
          >
            <RotateCcw className="size-4" aria-hidden />
            Dùng lại ảnh mẫu
          </button>
        ) : null}
      </div>
    </form>
  );
}
