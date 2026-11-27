import type { AdminBranch } from "@nha-hang-668/shared";
import { Eye, EyeOff, MapPin, MapPinOff, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { deleteBranchAction, toggleBranchAction } from "@/features/admin/actions";
import { AdminPageHeader, SavedBanner, StatusPill, Thumb } from "@/features/admin/page-header";
import { ActionButton } from "@/features/admin/ui";
import { adminLoad } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";
import { branchMapUrl } from "@/lib/format";
import { resolveMediaUrl } from "@/lib/media";

export const metadata = { title: "Cơ sở" };

export default async function AdminBranchesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { saved } = await searchParams;
  const branches = await adminLoad<AdminBranch[]>("/admin/branches");

  return (
    <>
      <AdminPageHeader
        title="Cơ sở & bản đồ"
        description="Địa chỉ, giờ mở cửa, số điện thoại và vị trí ghim trên Google Maps của từng cơ sở."
        actions={
          <ButtonLink href="/admin/co-so/moi">
            <Plus className="size-4" aria-hidden />
            Thêm cơ sở
          </ButtonLink>
        }
      />
      <SavedBanner name={saved} />

      <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
        {branches.map((b) => {
          const pinned = b.latitude !== null && b.longitude !== null;
          return (
            <li key={b.id} className="flex flex-wrap items-center gap-4 p-4">
              <Thumb src={resolveMediaUrl(b.imageUrl)} />
              <div className="min-w-0 flex-1 basis-64">
                <Link href={`/admin/co-so/${b.id}`} className="font-semibold hover:text-primary">
                  {b.name}
                </Link>
                <p className="mt-0.5 text-sm text-muted">
                  {b.address}, {b.district} · {b.phone} · {b.openingHours}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {!b.published ? (
                    <StatusPill tone="muted">Đã ẩn</StatusPill>
                  ) : b.status === "coming-soon" ? (
                    <StatusPill tone="primary">Sắp khai trương</StatusPill>
                  ) : (
                    <StatusPill tone="success">Đang hoạt động</StatusPill>
                  )}
                  {pinned ? (
                    <StatusPill tone="success">
                      <MapPin className="mr-1 size-3" aria-hidden />
                      Đã ghim bản đồ
                    </StatusPill>
                  ) : (
                    <StatusPill tone="warning">
                      <MapPinOff className="mr-1 size-3" aria-hidden />
                      Chưa ghim bản đồ
                    </StatusPill>
                  )}
                  {b.reservationCount ? (
                    <StatusPill tone="muted">{b.reservationCount} đơn đặt bàn</StatusPill>
                  ) : null}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ButtonLink
                  href={branchMapUrl({
                    ...b,
                    mapUrl: b.mapUrl || undefined,
                    location: pinned ? { lat: b.latitude!, lng: b.longitude! } : undefined,
                  })}
                  target="_blank"
                  rel="noreferrer"
                  variant="ghost"
                  size="sm"
                  className="h-9 px-3"
                  aria-label={`Mở ${b.name} trên Google Maps`}
                >
                  <MapPin className="size-4" aria-hidden />
                </ButtonLink>
                <ActionButton
                  action={toggleBranchAction}
                  fields={{ id: b.id, value: String(!b.published) }}
                  title={b.published ? "Ẩn khỏi website" : "Hiện trên website"}
                >
                  {b.published ? (
                    <EyeOff className="size-4" aria-hidden />
                  ) : (
                    <Eye className="size-4" aria-hidden />
                  )}
                </ActionButton>
                <ButtonLink
                  href={`/admin/co-so/${b.id}`}
                  variant="outline"
                  size="sm"
                  className="h-9 px-3"
                >
                  <Pencil className="size-4" aria-hidden />
                  Sửa
                </ButtonLink>
                <ActionButton
                  action={deleteBranchAction}
                  fields={{ id: b.id }}
                  confirm={`Xoá cơ sở “${b.name}”? Không thể hoàn tác.`}
                  title={`Xoá ${b.name}`}
                  className="hover:border-danger hover:text-danger"
                >
                  <Trash2 className="size-4" aria-hidden />
                </ActionButton>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
