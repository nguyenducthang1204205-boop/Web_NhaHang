import type { AdminMenuItem } from "@nha-hang-668/shared";
import { notFound } from "next/navigation";

import { MenuItemForm } from "@/features/admin/menu-item-form";
import { AdminPageHeader } from "@/features/admin/page-header";
import { adminApi } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";
import { getMenuCategories } from "@/lib/data";

export const metadata = { title: "Sửa món" };

export default async function EditMenuItemPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [result, categories] = await Promise.all([
    adminApi.get<AdminMenuItem>(`/admin/menu-items/${encodeURIComponent(id)}`),
    getMenuCategories(),
  ]);
  if (!result.ok) {
    if (result.status === 404) notFound();
    throw new Error(result.message);
  }

  return (
    <>
      <AdminPageHeader
        title={result.data.name}
        description="Sửa thông tin món — lưu xong website cập nhật ngay."
        back={{ href: "/admin/mon-an", label: "Thực đơn" }}
      />
      <MenuItemForm item={result.data} categories={categories} />
    </>
  );
}
