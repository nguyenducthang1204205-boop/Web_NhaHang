import type { AdminBranch } from "@nha-hang-668/shared";
import { notFound } from "next/navigation";

import { BranchForm } from "@/features/admin/branch-form";
import { AdminPageHeader } from "@/features/admin/page-header";
import { adminApi } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = { title: "Sửa cơ sở" };

export default async function EditBranchPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const result = await adminApi.get<AdminBranch>(`/admin/branches/${encodeURIComponent(id)}`);
  if (!result.ok) {
    if (result.status === 404) notFound();
    throw new Error(result.message);
  }

  return (
    <>
      <AdminPageHeader title={result.data.name} back={{ href: "/admin/co-so", label: "Cơ sở" }} />
      <BranchForm branch={result.data} />
    </>
  );
}
