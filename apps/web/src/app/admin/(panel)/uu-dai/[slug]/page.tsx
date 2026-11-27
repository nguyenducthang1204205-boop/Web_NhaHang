import type { AdminPromotion } from "@nha-hang-668/shared";
import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/features/admin/page-header";
import { PromotionForm } from "@/features/admin/promotion-form";
import { adminApi } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = { title: "Sửa ưu đãi" };

export default async function EditPromotionPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const result = await adminApi.get<AdminPromotion>(
    `/admin/promotions/${encodeURIComponent(slug)}`,
  );
  if (!result.ok) {
    if (result.status === 404) notFound();
    throw new Error(result.message);
  }

  return (
    <>
      <AdminPageHeader
        title={result.data.title}
        back={{ href: "/admin/uu-dai", label: "Ưu đãi" }}
      />
      <PromotionForm promotion={result.data} />
    </>
  );
}
