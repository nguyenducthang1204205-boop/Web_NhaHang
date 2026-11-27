import type { SiteSettings } from "@nha-hang-668/shared";

import { AdminPageHeader } from "@/features/admin/page-header";
import { SettingsForm } from "@/features/admin/settings-form";
import { adminApi } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = { title: "Liên hệ & mạng xã hội" };

export default async function AdminSettingsPage() {
  await requireAdmin();
  // Đọc qua endpoint công khai nhưng không cache → luôn thấy giá trị mới nhất.
  const result = await adminApi.get<SiteSettings>("/settings");
  if (!result.ok) throw new Error(result.message);

  return (
    <>
      <AdminPageHeader
        title="Liên hệ & mạng xã hội"
        description="Hotline, email, Zalo, Facebook, Instagram, TikTok, YouTube và giờ mở cửa hiển thị trên toàn website."
      />
      <SettingsForm settings={result.data} />
    </>
  );
}
