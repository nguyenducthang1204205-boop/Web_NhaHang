import { BranchForm } from "@/features/admin/branch-form";
import { AdminPageHeader } from "@/features/admin/page-header";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = { title: "Thêm cơ sở" };

export default async function NewBranchPage() {
  await requireAdmin();
  return (
    <>
      <AdminPageHeader title="Thêm cơ sở mới" back={{ href: "/admin/co-so", label: "Cơ sở" }} />
      <BranchForm />
    </>
  );
}
