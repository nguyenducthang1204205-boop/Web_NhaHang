import { AdminPageHeader } from "@/features/admin/page-header";
import { PromotionForm } from "@/features/admin/promotion-form";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = { title: "Thêm ưu đãi" };

export default async function NewPromotionPage() {
  await requireAdmin();
  return (
    <>
      <AdminPageHeader
        title="Thêm chương trình ưu đãi"
        back={{ href: "/admin/uu-dai", label: "Ưu đãi" }}
      />
      <PromotionForm />
    </>
  );
}
