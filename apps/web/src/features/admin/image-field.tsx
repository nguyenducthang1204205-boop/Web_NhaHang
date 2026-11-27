"use client";

import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";

import { Field, fieldA11y, Input } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { resolveMediaUrl } from "@/lib/media";

import { uploadImageAction } from "./actions";

/**
 * Chọn ảnh: tải từ máy lên (JPG/PNG/WebP/AVIF ≤ 5MB) hoặc dán link ảnh.
 * Giá trị gửi đi qua ô ẩn `name` (đường dẫn "/uploads/..." hoặc link http).
 */
export function ImageField({
  name = "imageUrl",
  altName = "imageAlt",
  label = "Ảnh",
  defaultValue,
  defaultAlt,
  required,
  error,
  className,
}: {
  name?: string;
  altName?: string;
  label?: string;
  defaultValue: string;
  defaultAlt: string;
  required?: boolean;
  error?: string;
  className?: string;
}) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const upload = (file: File) => {
    setUploadError(null);
    startTransition(async () => {
      const fd = new FormData();
      fd.append("file", file);
      const result = await uploadImageAction(fd);
      if (result.ok) setValue(result.path);
      else setUploadError(result.message);
      if (fileRef.current) fileRef.current.value = "";
    });
  };

  const message = uploadError ?? error;

  return (
    <div className={cn("flex flex-col gap-3 sm:col-span-2", className)}>
      <span className="text-sm font-medium text-body">
        {label}
        {required ? (
          <span className="ml-0.5 text-accent" aria-hidden>
            *
          </span>
        ) : null}
      </span>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div
          className={cn(
            "relative grid aspect-[4/3] w-full shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed bg-surface-raised sm:w-56",
            message ? "border-danger" : "border-border-strong",
          )}
        >
          {value ? (
            // Ảnh xem trước trong trang quản trị — không cần tối ưu qua next/image.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolveMediaUrl(value)}
              alt=""
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            <span className="px-4 text-center text-xs text-subtle">Chưa có ảnh</span>
          )}
          {pending ? (
            <span className="absolute inset-0 grid place-items-center bg-background/70">
              <LoaderCircle className="size-6 animate-spin text-primary" aria-hidden />
            </span>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <label
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover",
                pending && "pointer-events-none opacity-60",
              )}
            >
              <ImagePlus className="size-4" aria-hidden />
              {value ? "Đổi ảnh" : "Tải ảnh lên"}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) upload(file);
                }}
              />
            </label>
            {value ? (
              <button
                type="button"
                onClick={() => setValue("")}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong px-4 text-sm text-muted transition-colors hover:border-danger hover:text-danger"
              >
                <Trash2 className="size-4" aria-hidden />
                Bỏ ảnh
              </button>
            ) : null}
          </div>

          <Field id={`${id}-url`} label="Hoặc dán link ảnh" error={message}>
            <Input
              {...fieldA11y(`${id}-url`, message)}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="https://… hoặc tải ảnh lên"
            />
          </Field>
          <Field id={`${id}-alt`} label="Mô tả ảnh (cho Google & người khiếm thị)">
            <Input id={`${id}-alt`} name={altName} defaultValue={defaultAlt} />
          </Field>
          <p className="text-xs text-subtle">
            JPG, PNG, WebP hoặc AVIF · tối đa 5MB · nên dùng ảnh ngang.
          </p>
        </div>
      </div>
      <input type="hidden" name={name} value={value} />
    </div>
  );
}
