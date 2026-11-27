"use client";

import { branchAmenities, type AdminBranch } from "@nha-hang-668/shared";
import Link from "next/link";
import { useActionState, useState } from "react";

import { Field, fieldA11y, Input, Select } from "@/components/ui/field";
import { amenityLabels } from "@/features/branches/amenity-labels";

import { saveBranchAction } from "./actions";
import { idleState } from "./form-state";
import { ImageField } from "./image-field";
import { LocationField } from "./location-field";
import {
  CheckboxGroup,
  fieldError,
  FormAlert,
  FormSection,
  SubmitButton,
  submitWith,
  Switch,
} from "./ui";

export function BranchForm({ branch }: { branch?: AdminBranch }) {
  const [state, action, pending] = useActionState(saveBranchAction, idleState);
  const err = (name: string) => fieldError(state, name);
  const [address, setAddress] = useState({
    address: branch?.address ?? "",
    district: branch?.district ?? "",
    city: branch?.city ?? "Thái Nguyên",
  });
  const addressQuery = [address.address, address.district, address.city].filter(Boolean).join(", ");

  return (
    <form onSubmit={submitWith(action)} noValidate className="flex flex-col gap-6">
      {branch ? <input type="hidden" name="id" value={branch.id} /> : null}
      <FormAlert state={state} />

      <FormSection title="Thông tin cơ sở">
        <Field id="name" label="Tên cơ sở" required error={err("name")}>
          <Input
            {...fieldA11y("name", err("name"))}
            name="name"
            defaultValue={branch?.name}
            placeholder="668 Hoàng Cầu"
          />
        </Field>
        <Field id="phone" label="Số điện thoại cơ sở" required error={err("phone")}>
          <Input
            {...fieldA11y("phone", err("phone"))}
            name="phone"
            type="tel"
            defaultValue={branch?.phone}
            placeholder="024 3333 6688"
          />
        </Field>
        <Field
          id="address"
          label="Địa chỉ"
          required
          error={err("address")}
          className="sm:col-span-2"
        >
          <Input
            {...fieldA11y("address", err("address"))}
            name="address"
            value={address.address}
            onChange={(e) => setAddress((a) => ({ ...a, address: e.target.value }))}
            placeholder="Số 68 Hoàng Cầu"
          />
        </Field>
        <Field id="district" label="Quận / huyện" required error={err("district")}>
          <Input
            {...fieldA11y("district", err("district"))}
            name="district"
            value={address.district}
            onChange={(e) => setAddress((a) => ({ ...a, district: e.target.value }))}
            placeholder="Đống Đa"
          />
        </Field>
        <Field id="city" label="Tỉnh / thành phố" required error={err("city")}>
          <Input
            {...fieldA11y("city", err("city"))}
            name="city"
            value={address.city}
            onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))}
          />
        </Field>
        <Field
          id="openingHours"
          label="Giờ mở cửa"
          required
          hint="Định dạng 10:00 – 23:00 (dùng để hiện “Đang mở cửa”)."
          error={err("openingHours")}
        >
          <Input
            {...fieldA11y("openingHours", err("openingHours"), "x")}
            name="openingHours"
            defaultValue={branch?.openingHours ?? "10:00 – 23:00"}
          />
        </Field>
        <Field id="capacity" label="Sức chứa (khách)" required error={err("capacity")}>
          <Input
            {...fieldA11y("capacity", err("capacity"))}
            name="capacity"
            type="number"
            min={1}
            defaultValue={branch?.capacity ?? 100}
          />
        </Field>
        <div className="sm:col-span-2">
          <CheckboxGroup
            legend="Tiện ích"
            name="amenities"
            options={branchAmenities.map((a) => ({ value: a, label: amenityLabels[a] }))}
            defaultValues={branch?.amenities ?? []}
          />
        </div>
      </FormSection>

      <FormSection
        title="Định vị trên Google Maps"
        description="Ghim toạ độ để nút “Chỉ đường” và bản đồ trên website trỏ đúng cửa nhà hàng."
      >
        <LocationField
          defaultLat={branch?.latitude ?? null}
          defaultLng={branch?.longitude ?? null}
          defaultMapUrl={branch?.mapUrl ?? ""}
          addressQuery={addressQuery}
          errors={{ latitude: err("latitude"), longitude: err("longitude"), mapUrl: err("mapUrl") }}
        />
      </FormSection>

      <FormSection title="Ảnh cơ sở">
        <ImageField
          required
          defaultValue={branch?.imageUrl ?? ""}
          defaultAlt={branch?.imageAlt ?? ""}
          error={err("imageUrl")}
        />
      </FormSection>

      <FormSection title="Trạng thái">
        <Field id="status" label="Tình trạng" error={err("status")}>
          <Select
            {...fieldA11y("status", err("status"))}
            name="status"
            defaultValue={branch?.status ?? "open"}
          >
            <option value="open">Đang hoạt động (nhận đặt bàn)</option>
            <option value="coming-soon">Sắp khai trương (chưa nhận đặt bàn)</option>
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
            defaultValue={branch?.sortOrder ?? 0}
          />
        </Field>
        <Switch
          name="published"
          label="Hiển thị trên website"
          hint="Tắt để ẩn cơ sở (lịch sử đặt bàn vẫn được giữ)."
          defaultChecked={branch?.published ?? true}
        />
      </FormSection>

      <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-end gap-3 border-t border-border bg-background/90 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-card sm:border">
        <Link
          href="/admin/co-so"
          className="text-sm font-semibold text-muted hover:text-foreground"
        >
          Huỷ
        </Link>
        <SubmitButton pending={pending}>{branch ? "Lưu thay đổi" : "Thêm cơ sở"}</SubmitButton>
      </div>
    </form>
  );
}
