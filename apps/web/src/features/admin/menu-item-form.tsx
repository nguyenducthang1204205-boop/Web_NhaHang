"use client";

import { menuTags, type AdminMenuItem, type MenuCategory } from "@nha-hang-668/shared";
import Link from "next/link";
import { useActionState, useState } from "react";

import { Field, fieldA11y, Input, Select, Textarea } from "@/components/ui/field";
import { menuTagLabels } from "@/features/menu/menu-tags";
import { formatCurrency } from "@/lib/format";

import { saveMenuItemAction } from "./actions";
import { idleState } from "./form-state";
import { ImageField } from "./image-field";
import {
  CheckboxGroup,
  fieldError,
  FormAlert,
  FormSection,
  SubmitButton,
  submitWith,
  Switch,
} from "./ui";

export function MenuItemForm({
  item,
  categories,
}: {
  item?: AdminMenuItem;
  categories: MenuCategory[];
}) {
  const [state, action, pending] = useActionState(saveMenuItemAction, idleState);
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const err = (name: string) => fieldError(state, name);

  return (
    <form onSubmit={submitWith(action)} noValidate className="flex flex-col gap-6">
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <FormAlert state={state} />

      <FormSection title="Thông tin món">
        <Field id="name" label="Tên món" required error={err("name")} className="sm:col-span-2">
          <Input
            {...fieldA11y("name", err("name"))}
            name="name"
            defaultValue={item?.name}
            placeholder="Lẩu Gạch Tôm Sông 668"
          />
        </Field>
        <Field id="categoryId" label="Danh mục" required error={err("categoryId")}>
          <Select
            {...fieldA11y("categoryId", err("categoryId"))}
            name="categoryId"
            defaultValue={item?.categoryId ?? categories[0]?.id}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          id="sortOrder"
          label="Thứ tự hiển thị"
          hint="Số nhỏ đứng trước"
          error={err("sortOrder")}
        >
          <Input
            {...fieldA11y("sortOrder", err("sortOrder"), "x")}
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={item?.sortOrder ?? 0}
          />
        </Field>
        <Field
          id="price"
          label="Giá (VNĐ)"
          required
          error={err("price")}
          hint={
            price && !Number.isNaN(Number(price))
              ? `= ${formatCurrency(Number(price))}`
              : "Ví dụ: 468000"
          }
        >
          <Input
            {...fieldA11y("price", err("price"), "x")}
            name="price"
            type="number"
            min={0}
            step={1000}
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </Field>
        <Field id="unit" label="Đơn vị tính" required error={err("unit")}>
          <Input
            {...fieldA11y("unit", err("unit"))}
            name="unit"
            defaultValue={item?.unit}
            placeholder="nồi 2–3 người, đĩa, phần…"
          />
        </Field>
        <Field id="description" label="Mô tả" error={err("description")} className="sm:col-span-2">
          <Textarea
            {...fieldA11y("description", err("description"))}
            name="description"
            rows={3}
            defaultValue={item?.description}
            placeholder="Nguyên liệu, cách chế biến, hương vị…"
          />
        </Field>
      </FormSection>

      <FormSection title="Ảnh món">
        <ImageField
          defaultValue={item?.imageUrl ?? ""}
          defaultAlt={item?.imageAlt ?? ""}
          error={err("imageUrl")}
        />
      </FormSection>

      <FormSection title="Hiển thị trên website">
        <div className="sm:col-span-2">
          <CheckboxGroup
            legend="Nhãn món"
            name="tags"
            options={menuTags.map((t) => ({ value: t, label: menuTagLabels[t] }))}
            defaultValues={item?.tags ?? []}
            hint="“Signature” = món đặc trưng, hiển thị nổi bật ở trang chủ."
          />
        </div>
        <Switch
          name="available"
          label="Đang bán (hiện trên thực đơn)"
          hint="Tắt khi tạm hết món — không cần xoá."
          defaultChecked={item?.available ?? true}
        />
        <Switch
          name="featured"
          label="Món nổi bật ở trang chủ"
          hint="Hiện trong mục “Những món khách gọi lại nhiều nhất”."
          defaultChecked={item?.featured ?? false}
        />
      </FormSection>

      <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-end gap-3 border-t border-border bg-background/90 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-card sm:border">
        <Link
          href="/admin/mon-an"
          className="text-sm font-semibold text-muted hover:text-foreground"
        >
          Huỷ
        </Link>
        <SubmitButton pending={pending}>{item ? "Lưu thay đổi" : "Thêm món"}</SubmitButton>
      </div>
    </form>
  );
}
