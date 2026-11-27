import { MenuItemForm } from "@/features/admin/menu-item-form";
import { AdminPageHeader } from "@/features/admin/page-header";
import { requireAdmin } from "@/lib/admin/session";
import { getMenuCategories } from "@/lib/data";

export const metadata = { title: "Thêm món" };

export default async function NewMenuItemPage() {
  await requireAdmin();
  const categories = await getMenuCategories();
  return (
    <>
      <AdminPageHeader title="Thêm món mới" back={{ href: "/admin/mon-an", label: "Thực đơn" }} />
      <MenuItemForm categories={categories} />
    </>
  );
}
