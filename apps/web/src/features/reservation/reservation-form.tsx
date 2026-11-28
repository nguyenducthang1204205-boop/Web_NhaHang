"use client";

import { CalendarCheck2, CircleCheck, LoaderCircle, Minus, Plus } from "lucide-react";
import { useEffect, useId, useMemo, useState, type FormEvent } from "react";

import {
  addDays,
  getTimeSlots,
  reservationRules,
  reservationSchema,
  toFieldErrors,
  toISODate,
  toMinutes,
  type CreateReservationResponse,
  type FieldErrors,
  type ReservationInput,
} from "@nha-hang-668/shared";

import { Button } from "@/components/ui/button";
import { Field, fieldA11y, Input, Select, Textarea } from "@/components/ui/field";
import { getTrafficSource, trackEvent } from "@/lib/analytics";
import { apiPost } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { formDataToObject } from "@/lib/form";

import type { OpenReservationOptions } from "./reservation-provider";

/** Dữ liệu tối giản về cơ sở gửi xuống client (không lộ dữ liệu thừa). */
export interface ReservationBranchOption {
  id: string;
  label: string;
  disabled?: boolean;
}

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; code: string; summary: string }
  | { kind: "error"; message: string };

const ALL_SLOTS = getTimeSlots();

/** Khung giờ còn đặt được: nếu là hôm nay thì bỏ các giờ đã qua (+ thời gian chuẩn bị). */
function availableSlots(date: string, now: Date) {
  if (date !== toISODate(now)) return ALL_SLOTS;
  const minMinutes = now.getHours() * 60 + now.getMinutes() + reservationRules.leadMinutes;
  return ALL_SLOTS.filter((slot) => toMinutes(slot) >= minMinutes);
}

interface ReservationFormProps {
  branches: ReservationBranchOption[];
  promotions: string[];
  defaults: OpenReservationOptions;
  onDone: () => void;
  /** Báo tiến độ điền form (0–100) và form đã có dữ liệu khách nhập hay chưa. */
  onProgress?: (progress: ReservationProgress) => void;
}

export interface ReservationProgress {
  percent: number;
  dirty: boolean;
}

/** Các trường bắt buộc dùng để tính % tiến độ trên thanh progress. */
const REQUIRED_COUNT = 6;

export function ReservationForm({
  branches,
  promotions,
  defaults,
  onDone,
  onProgress,
}: ReservationFormProps) {
  const uid = useId();
  const id = (name: keyof ReservationInput) => `${uid}-${name}`;

  const [now] = useState(() => new Date());
  const today = toISODate(now);
  const tomorrow = toISODate(addDays(now, 1));
  const maxDate = toISODate(addDays(now, reservationRules.maxDaysAhead));

  const [guests, setGuests] = useState(4);
  const [date, setDate] = useState(() =>
    availableSlots(today, now).length > 0 ? today : tomorrow,
  );
  const slots = useMemo(() => availableSlots(date, now), [date, now]);
  const [time, setTime] = useState(() => slots.find((s) => s >= "18:30") ?? slots[0] ?? "");
  const [errors, setErrors] = useState<FieldErrors<ReservationInput>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [text, setText] = useState({
    branchId: defaults.branchId ?? "",
    name: "",
    phone: "",
    note: defaults.note ?? "",
  });

  const filled = [
    text.branchId,
    guests >= reservationRules.minGuests ? "ok" : "",
    date,
    time,
    text.name.trim(),
    text.phone.trim(),
  ].filter(Boolean).length;
  const done = status.kind === "success";
  const percent = done ? 100 : Math.round((filled / REQUIRED_COUNT) * 100);
  const dirty =
    !done &&
    Boolean(
      text.name.trim() ||
      text.phone.trim() ||
      text.branchId !== (defaults.branchId ?? "") ||
      text.note !== (defaults.note ?? ""),
    );

  useEffect(() => {
    onProgress?.({ percent, dirty });
  }, [onProgress, percent, dirty]);

  // Thống kê: form chỉ được tạo khi khách mở hộp thoại đặt bàn → bước "Mở form" của phễu.
  useEffect(() => {
    trackEvent("form_open");
  }, []);

  const { minGuests, maxGuests } = reservationRules;
  const todayAvailable = availableSlots(today, now).length > 0;
  const daysToSaturday = (6 - now.getDay() + 7) % 7;
  const weekend = toISODate(
    addDays(now, daysToSaturday === 0 && !todayAvailable ? 1 : daysToSaturday),
  );
  const noteHint = "Ví dụ: sinh nhật, cần ghế trẻ em, phòng riêng…";

  const clearError = (field: keyof ReservationInput) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const changeDate = (value: string) => {
    setDate(value);
    clearError("date");
    const next = availableSlots(value, now);
    if (!next.includes(time)) setTime(next[0] ?? "");
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = formDataToObject(event.currentTarget);
    const parsed = reservationSchema.safeParse(raw);

    if (!parsed.success) {
      const fieldErrors = toFieldErrors(parsed.error);
      setErrors(fieldErrors);
      // Đưa focus tới ô lỗi đầu tiên.
      const first = Object.keys(fieldErrors)[0] as keyof ReservationInput | undefined;
      if (first) document.getElementById(id(first))?.focus();
      return;
    }

    setStatus({ kind: "submitting" });
    const result = await apiPost<CreateReservationResponse>("/reservations", {
      ...parsed.data,
      source: getTrafficSource(),
    });

    if (!result.ok) {
      if (result.errors) setErrors(result.errors as FieldErrors<ReservationInput>);
      setStatus({ kind: "error", message: result.message });
      return;
    }

    const branch = branches.find((b) => b.id === parsed.data.branchId);
    const [y, m, d] = parsed.data.date.split("-");
    setStatus({
      kind: "success",
      code: result.data.code,
      summary: `${parsed.data.guests} khách · ${parsed.data.time} ngày ${d}/${m}/${y} · ${branch?.label ?? ""}`,
    });
  }

  if (status.kind === "success") {
    return (
      <div className="flex flex-col items-center py-6 text-center" role="status">
        <span className="grid size-20 place-items-center rounded-full bg-primary/15 text-primary">
          <CircleCheck className="size-10" aria-hidden strokeWidth={1.5} />
        </span>
        <h3 className="mt-6 font-display text-3xl">Đặt bàn thành công!</h3>
        <p className="mt-3 max-w-md text-muted">
          Mã đặt bàn <strong className="text-foreground">{status.code}</strong>. Nhà hàng sẽ gọi
          điện xác nhận trong vòng 15 phút.
        </p>
        <p className="mt-4 rounded-full border border-border-strong px-5 py-2 text-sm text-body">
          {status.summary}
        </p>
        <Button className="mt-8" onClick={onDone}>
          Hoàn tất
        </Button>
      </div>
    );
  }

  const submitting = status.kind === "submitting";

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onChange={(e) => {
        const fd = formDataToObject(e.currentTarget);
        setText({
          branchId: fd.branchId ?? "",
          name: fd.name ?? "",
          phone: fd.phone ?? "",
          note: fd.note ?? "",
        });
      }}
      className="grid grid-cols-1 gap-5 sm:grid-cols-2"
    >
      <Field
        id={id("branchId")}
        label="Cơ sở"
        required
        error={errors.branchId}
        className="sm:col-span-2"
      >
        <Select
          {...fieldA11y(id("branchId"), errors.branchId)}
          name="branchId"
          defaultValue={defaults.branchId ?? ""}
          onChange={() => clearError("branchId")}
          required
        >
          <option value="" disabled>
            Chọn cơ sở gần bạn
          </option>
          {branches.map((b) => (
            <option key={b.id} value={b.id} disabled={b.disabled}>
              {b.label}
              {b.disabled ? " — Sắp khai trương" : ""}
            </option>
          ))}
        </Select>
      </Field>

      <Field id={id("guests")} label="Số khách" required error={errors.guests}>
        <div className="flex h-12 items-center rounded-xl border border-border-strong bg-surface">
          <button
            type="button"
            aria-label="Giảm số khách"
            onClick={() => setGuests((g) => Math.max(minGuests, g - 1))}
            className="grid h-full w-12 cursor-pointer place-items-center text-muted transition-colors hover:text-primary"
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <input
            {...fieldA11y(id("guests"), errors.guests)}
            name="guests"
            type="number"
            inputMode="numeric"
            min={minGuests}
            max={maxGuests}
            value={guests}
            onChange={(e) => {
              setGuests(Number(e.target.value) || 0);
              clearError("guests");
            }}
            className="h-full w-full min-w-0 [appearance:textfield] bg-transparent text-center font-semibold focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            type="button"
            aria-label="Tăng số khách"
            onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))}
            className="grid h-full w-12 cursor-pointer place-items-center text-muted transition-colors hover:text-primary"
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
      </Field>

      <Field id={id("date")} label="Ngày" required error={errors.date}>
        <Input
          {...fieldA11y(id("date"), errors.date)}
          type="date"
          min={today}
          max={maxDate}
          value={date}
          onChange={(e) => changeDate(e.target.value)}
          className="[color-scheme:light]"
        />
      </Field>

      <div className="flex flex-wrap gap-2 sm:col-span-2" role="group" aria-label="Chọn nhanh ngày">
        {[
          { label: "Hôm nay", value: today, disabled: !todayAvailable },
          { label: "Ngày mai", value: tomorrow },
          { label: "Cuối tuần này", value: weekend },
        ].map((chip) => (
          <button
            key={chip.label}
            type="button"
            disabled={chip.disabled}
            onClick={() => changeDate(chip.value)}
            aria-pressed={date === chip.value}
            className={cn(
              "h-10 cursor-pointer rounded-full border px-4 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40",
              date === chip.value
                ? "border-primary bg-primary/10 text-primary"
                : "border-border-strong text-muted hover:border-primary/50 hover:text-foreground",
            )}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <Field id={id("time")} label="Giờ đến" required error={errors.time} className="sm:col-span-2">
        {slots.length === 0 ? (
          <p className="text-sm text-muted">Hôm nay đã hết khung giờ, vui lòng chọn ngày khác.</p>
        ) : (
          <div
            role="radiogroup"
            aria-label="Khung giờ"
            className="-mx-1 no-scrollbar flex snap-x gap-2 overflow-x-auto [mask-image:linear-gradient(to_right,black_88%,transparent)] px-1 pb-1"
          >
            {slots.map((slot) => (
              <button
                key={slot}
                type="button"
                role="radio"
                aria-checked={time === slot}
                onClick={() => {
                  setTime(slot);
                  clearError("time");
                }}
                className={cn(
                  "h-11 shrink-0 cursor-pointer snap-start rounded-xl border px-4 text-sm font-medium tabular-nums transition-colors",
                  time === slot
                    ? "border-primary bg-primary text-on-primary"
                    : "border-border-strong text-body hover:border-primary/60",
                )}
              >
                {slot}
              </button>
            ))}
          </div>
        )}
        <input type="hidden" name="time" value={time} />
        <input type="hidden" name="date" value={date} />
      </Field>

      <Field id={id("name")} label="Họ và tên" required error={errors.name}>
        <Input
          {...fieldA11y(id("name"), errors.name)}
          name="name"
          autoComplete="name"
          placeholder="Nguyễn Văn A"
          onChange={() => clearError("name")}
        />
      </Field>

      <Field id={id("phone")} label="Số điện thoại" required error={errors.phone}>
        <Input
          {...fieldA11y(id("phone"), errors.phone)}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="09xx xxx xxx"
          onChange={() => clearError("phone")}
        />
      </Field>

      {promotions.length > 0 ? (
        <Field id={id("promotion")} label="Ưu đãi áp dụng" className="sm:col-span-2">
          <Select
            {...fieldA11y(id("promotion"))}
            name="promotion"
            defaultValue={defaults.promotion ?? ""}
          >
            <option value="">Không áp dụng</option>
            {promotions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
        </Field>
      ) : null}

      <Field
        id={id("note")}
        label="Ghi chú"
        hint={noteHint}
        error={errors.note}
        className="sm:col-span-2"
      >
        <Textarea
          {...fieldA11y(id("note"), errors.note, noteHint)}
          name="note"
          rows={3}
          defaultValue={defaults.note ?? ""}
        />
      </Field>

      {status.kind === "error" ? (
        <p
          role="alert"
          className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger sm:col-span-2"
        >
          {status.message}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-3 pt-2 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-subtle">
          Bằng việc đặt bàn, bạn đồng ý để nhà hàng liên hệ xác nhận qua số điện thoại.
        </p>
        <Button type="submit" size="lg" disabled={submitting} aria-busy={submitting}>
          {submitting ? (
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
          ) : (
            <CalendarCheck2 className="size-5" aria-hidden />
          )}
          {submitting ? "Đang gửi…" : "Đặt bàn ngay"}
        </Button>
      </div>
    </form>
  );
}
