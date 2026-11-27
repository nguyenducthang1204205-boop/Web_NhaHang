"use client";

import type { AdminPromotion } from "@nha-hang-668/shared";
import Link from "next/link";
import { useActionState } from "react";

import { Field, fieldA11y, Input, Textarea } from "@/components/ui/field";

import { savePromotionAction } from "./actions";
import { idleState } from "./form-state";
import { ImageField } from "./image-field";
import { fieldError, FormAlert, FormSection, SubmitButton, submitWith, Switch } from "./ui";

const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

export function PromotionForm({ promotion }: { promotion?: AdminPromotion }) {
  const [state, action, pending] = useActionState(savePromotionAction, idleState);
  const err = (name: string) => fieldError(state, name);

  return (
    <form onSubmit={submitWith(action)} noValidate className="flex flex-col gap-6">
      {promotion ? <input type="hidden" name="slug" value={promotion.slug} /> : null}
      <FormAlert state={state} />

      <FormSection title="Nội dung chương trình">
        <Field id="title" label="Tiêu đề" required error={err("title")} className="sm:col-span-2">
          <Input
            {...fieldA11y("title", err("title"))}
            name="title"
            defaultValue={promotion?.title}
            placeholder="Combo Lộc Phát 668K — Lẩu gạch tôm cho 4 người"
          />
        </Field>
        <Field
          id="excerpt"
          label="Mô tả ngắn"
          required
          hint="Hiện trên thẻ ưu đãi (1–2 câu)."
          error={err("excerpt")}
          className="sm:col-span-2"
        >
          <Textarea
            {...fieldA11y("excerpt", err("excerpt"), "x")}
            name="excerpt"
            rows={2}
            defaultValue={promotion?.excerpt}
          />
        </Field>
        <Field
          id="body"
          label="Nội dung chi tiết"
          required
          hint="Mỗi đoạn cách nhau một dòng trống."
          error={err("body")}
          className="sm:col-span-2"
        >
          <Textarea
            {...fieldA11y("body", err("body"), "x")}
            name="body"
            rows={7}
            defaultValue={promotion?.body.join("\n\n")}
          />
        </Field>
        <Field
          id="terms"
          label="Điều kiện áp dụng"
          hint="Mỗi dòng một điều kiện."
          error={err("terms")}
          className="sm:col-span-2"
        >
          <Textarea
            {...fieldA11y("terms", err("terms"), "x")}
            name="terms"
            rows={4}
            defaultValue={promotion?.terms.join("\n")}
            placeholder={"Áp dụng từ 4 khách\nKhông áp dụng ngày lễ"}
          />
        </Field>
      </FormSection>

      <FormSection title="Thời gian & nhãn">
        <Field id="publishedAt" label="Ngày bắt đầu" required error={err("publishedAt")}>
          <Input
            {...fieldA11y("publishedAt", err("publishedAt"))}
            name="publishedAt"
            type="date"
            defaultValue={promotion?.publishedAt ?? today()}
          />
        </Field>
        <Field
          id="validUntil"
          label="Ngày kết thúc"
          hint="Để trống nếu không giới hạn."
          error={err("validUntil")}
        >
          <Input
            {...fieldA11y("validUntil", err("validUntil"), "x")}
            name="validUntil"
            type="date"
            defaultValue={promotion?.validUntil}
          />
        </Field>
        <Field id="badge" label="Nhãn trên ảnh" hint="Ví dụ: HOT, MỚI, -20%" error={err("badge")}>
          <Input
            {...fieldA11y("badge", err("badge"), "x")}
            name="badge"
            defaultValue={promotion?.badge}
            maxLength={30}
          />
        </Field>
        <Switch
          name="published"
          label="Hiển thị trên website"
          hint="Tắt để tạm ẩn chương trình."
          defaultChecked={promotion?.published ?? true}
        />
      </FormSection>

      <FormSection title="Ảnh chương trình">
        <ImageField
          required
          defaultValue={promotion?.imageUrl ?? ""}
          defaultAlt={promotion?.imageAlt ?? ""}
          error={err("imageUrl")}
        />
      </FormSection>

      <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-end gap-3 border-t border-border bg-background/90 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-card sm:border">
        <Link
          href="/admin/uu-dai"
          className="text-sm font-semibold text-muted hover:text-foreground"
        >
          Huỷ
        </Link>
        <SubmitButton pending={pending}>
          {promotion ? "Lưu thay đổi" : "Thêm chương trình"}
        </SubmitButton>
      </div>
    </form>
  );
}
