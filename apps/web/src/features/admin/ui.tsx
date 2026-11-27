"use client";

import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import { Button, type ButtonVariant } from "@/components/ui/button";
import { cn } from "@/lib/cn";

import { idleState, type FormState } from "./form-state";

/** Lỗi của một ô trong FormState. */
export const fieldError = (state: FormState, name: string) =>
  state.status === "error" ? state.errors?.[name] : undefined;

/**
 * Gửi form qua Server Action mà KHÔNG để React tự xoá trắng các ô sau khi gửi
 * (React 19 reset form khi dùng `<form action>`) → lỗi xác thực không làm mất dữ liệu đã nhập.
 */
export function submitWith(dispatch: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
}

export function SubmitButton({
  pending,
  children,
  className,
}: {
  pending: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Button type="submit" disabled={pending} aria-busy={pending} className={className}>
      {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
      {pending ? "Đang lưu…" : children}
    </Button>
  );
}

/** Thông báo chung đầu/cuối form (thành công / lỗi). */
export function FormAlert({ state }: { state: FormState }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.status !== "idle")
      ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [state]);

  if (state.status === "idle") return null;
  const ok = state.status === "success";
  return (
    <div
      ref={ref}
      role={ok ? "status" : "alert"}
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
        ok
          ? "border-success/30 bg-success/10 text-success"
          : "border-danger/30 bg-danger/10 text-danger",
      )}
    >
      {ok ? (
        <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
      ) : (
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      )}
      {state.message}
    </div>
  );
}

type Action = (prev: FormState, fd: FormData) => Promise<FormState>;

/**
 * Nút thao tác nhanh trên danh sách (xoá, ẩn/hiện…): một form nhỏ gọi Server Action,
 * có hỏi xác nhận và hiển thị lỗi ngay cạnh nút.
 */
export function ActionButton({
  action,
  fields,
  confirm,
  variant = "outline",
  className,
  title,
  children,
}: {
  action: Action;
  fields: Record<string, string>;
  confirm?: string;
  variant?: ButtonVariant;
  className?: string;
  title?: string;
  children: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, idleState);
  const [dismissed, setDismissed] = useState<FormState | null>(null);
  const error = state.status === "error" && dismissed !== state ? state.message : null;

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className="relative inline-flex"
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <Button
        type="submit"
        size="sm"
        variant={variant}
        disabled={pending}
        title={title}
        aria-label={title}
        className={cn("h-9 px-3", className)}
      >
        {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : children}
      </Button>
      {error ? (
        <p
          role="alert"
          className="absolute top-full right-0 z-20 mt-2 w-72 rounded-xl border border-danger/30 bg-surface p-3 text-left text-xs text-danger shadow-lift"
        >
          {error}
          <button
            type="button"
            onClick={() => setDismissed(state)}
            className="mt-2 block cursor-pointer font-semibold underline"
          >
            Đóng
          </button>
        </p>
      ) : null}
    </form>
  );
}

/** Nhóm ô tích chọn nhiều (nhãn món, tiện ích cơ sở…). */
export function CheckboxGroup({
  legend,
  name,
  options,
  defaultValues,
  hint,
}: {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  defaultValues: readonly string[];
  hint?: string;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm font-medium text-body">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border-strong px-4 text-sm transition-colors hover:border-primary/50 has-checked:border-primary has-checked:bg-primary/10 has-checked:text-primary has-focus-visible:outline-2 has-focus-visible:outline-primary"
          >
            <input
              type="checkbox"
              name={name}
              value={o.value}
              defaultChecked={defaultValues.includes(o.value)}
              className="size-4 accent-[var(--color-primary)]"
            />
            {o.label}
          </label>
        ))}
      </div>
      {hint ? <p className="text-xs text-subtle">{hint}</p> : null}
    </fieldset>
  );
}

/** Công tắc bật/tắt (checkbox gửi "on"). */
export function Switch({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/40 has-checked:border-primary/40 has-checked:bg-primary/5">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span
        aria-hidden
        className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-foreground/15 transition-colors peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
      />
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

/** Khối nhóm các ô trong form. */
export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
      <h2 className="font-display text-2xl">{title}</h2>
      {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}
