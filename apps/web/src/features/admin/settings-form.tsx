"use client";

import type { SiteSettings } from "@nha-hang-668/shared";
import { useActionState } from "react";

import { Field, fieldA11y, Input } from "@/components/ui/field";
import { SocialIcon } from "@/components/ui/social-icon";

import { saveSettingsAction } from "./actions";
import { idleState } from "./form-state";
import { fieldError, FormAlert, FormSection, SubmitButton, submitWith } from "./ui";

const SOCIALS = [
  {
    name: "facebook",
    label: "Facebook",
    icon: "Facebook",
    placeholder: "https://facebook.com/nhahang668",
  },
  {
    name: "instagram",
    label: "Instagram",
    icon: "Instagram",
    placeholder: "https://instagram.com/nhahang668",
  },
  {
    name: "tiktok",
    label: "TikTok",
    icon: "TikTok",
    placeholder: "https://tiktok.com/@nhahang668",
  },
  {
    name: "youtube",
    label: "YouTube",
    icon: "YouTube",
    placeholder: "https://youtube.com/@nhahang668",
  },
] as const;

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, action, pending] = useActionState(saveSettingsAction, idleState);
  const err = (name: string) => fieldError(state, name);

  return (
    <form onSubmit={submitWith(action)} noValidate className="flex flex-col gap-6">
      <FormAlert state={state} />

      <FormSection
        title="Liên hệ"
        description="Hiện ở đầu trang, chân trang, nút gọi nổi, trang Liên hệ và hộp thoại đặt bàn."
      >
        <Field id="hotline" label="Hotline đặt bàn" required error={err("hotline")}>
          <Input
            {...fieldA11y("hotline", err("hotline"))}
            name="hotline"
            type="tel"
            defaultValue={settings.hotline}
          />
        </Field>
        <Field
          id="email"
          label="Email"
          required
          hint="Hiện trên website và nhận email báo mỗi khi có đơn đặt bàn mới."
          error={err("email")}
        >
          <Input
            {...fieldA11y("email", err("email"))}
            name="email"
            type="email"
            defaultValue={settings.email}
          />
        </Field>
        <Field
          id="zalo"
          label="Link Zalo"
          hint="Ví dụ: https://zalo.me/0868668668 hoặc link Zalo OA"
          error={err("zalo")}
        >
          <Input
            {...fieldA11y("zalo", err("zalo"), "x")}
            name="zalo"
            defaultValue={settings.zalo}
            placeholder="https://zalo.me/…"
          />
        </Field>
        <Field id="openingHours" label="Giờ mở cửa (hiển thị)" required error={err("openingHours")}>
          <Input
            {...fieldA11y("openingHours", err("openingHours"))}
            name="openingHours"
            defaultValue={settings.openingHours}
          />
        </Field>
      </FormSection>

      <FormSection
        title="Mạng xã hội"
        description="Để trống mạng nào thì biểu tượng đó sẽ ẩn khỏi website."
      >
        {SOCIALS.map((s) => (
          <Field key={s.name} id={s.name} label={s.label} error={err(s.name)}>
            <div className="relative">
              <SocialIcon
                name={s.icon}
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted"
              />
              <Input
                {...fieldA11y(s.name, err(s.name))}
                name={s.name}
                defaultValue={settings[s.name]}
                placeholder={s.placeholder}
                className="pl-11"
              />
            </div>
          </Field>
        ))}
      </FormSection>

      <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-end gap-3 border-t border-border bg-background/90 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-card sm:border">
        <SubmitButton pending={pending}>Lưu cài đặt</SubmitButton>
      </div>
    </form>
  );
}
