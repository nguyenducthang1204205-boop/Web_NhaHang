import type { AdminPromotion } from "@nha-hang-668/shared";
import { Eye, EyeOff, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { deletePromotionAction, togglePromotionAction } from "@/features/admin/actions";
import { AdminPageHeader, SavedBanner, StatusPill, Thumb } from "@/features/admin/page-header";
import { ActionButton } from "@/features/admin/ui";
import { adminLoad } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";
import { formatDate } from "@/lib/format";
import { resolveMediaUrl } from "@/lib/media";

export const metadata = { title: "Ưu đãi" };

function promoStatus(p: AdminPromotion, today: string) {
  if (!p.published) return <StatusPill tone="muted">Đã ẩn</StatusPill>;
  if (p.validUntil && p.validUntil < today)
    return <StatusPill tone="muted">Đã kết thúc</StatusPill>;
  if (p.publishedAt > today) return <StatusPill tone="primary">Sắp diễn ra</StatusPill>;
  return <StatusPill tone="success">Đang chạy</StatusPill>;
}

export default async function AdminPromotionsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { saved } = await searchParams;
  const promotions = await adminLoad<AdminPromotion[]>("/admin/promotions");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(
    new Date(),
  );

  return (
    <>
      <AdminPageHeader
        title="Chương trình ưu đãi"
        description="Các chương trình đang hiển thị xuất hiện ở trang chủ, trang Ưu đãi và trong hộp thoại đặt bàn."
        actions={
          <ButtonLink href="/admin/uu-dai/moi">
            <Plus className="size-4" aria-hidden />
            Thêm ưu đãi
          </ButtonLink>
        }
      />
      <SavedBanner name={saved} />

      {promotions.length === 0 ? (
        <p className="rounded-card border border-dashed border-border-strong bg-surface p-10 text-center text-muted">
          Chưa có chương trình nào.
        </p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
          {promotions.map((p) => (
            <li key={p.slug} className="flex flex-wrap items-center gap-4 p-4">
              <Thumb src={resolveMediaUrl(p.imageUrl)} />
              <div className="min-w-0 flex-1 basis-64">
                <Link href={`/admin/uu-dai/${p.slug}`} className="font-semibold hover:text-primary">
                  {p.title}
                </Link>
                <p className="mt-0.5 text-sm text-muted">
                  {formatDate(p.publishedAt)}
                  {p.validUntil ? ` → ${formatDate(p.validUntil)}` : " · không giới hạn"}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {promoStatus(p, today)}
                  {p.badge ? <StatusPill tone="warning">{p.badge}</StatusPill> : null}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {p.published ? (
                  <ButtonLink
                    href={`/uu-dai/${p.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    variant="ghost"
                    size="sm"
                    className="h-9 px-3"
                    aria-label="Xem trên website"
                  >
                    <ExternalLink className="size-4" aria-hidden />
                  </ButtonLink>
                ) : null}
                <ActionButton
                  action={togglePromotionAction}
                  fields={{ slug: p.slug, value: String(!p.published) }}
                  title={p.published ? "Ẩn khỏi website" : "Hiện trên website"}
                >
                  {p.published ? (
                    <EyeOff className="size-4" aria-hidden />
                  ) : (
                    <Eye className="size-4" aria-hidden />
                  )}
                </ActionButton>
                <ButtonLink
                  href={`/admin/uu-dai/${p.slug}`}
                  variant="outline"
                  size="sm"
                  className="h-9 px-3"
                >
                  <Pencil className="size-4" aria-hidden />
                  Sửa
                </ButtonLink>
                <ActionButton
                  action={deletePromotionAction}
                  fields={{ slug: p.slug }}
                  confirm={`Xoá chương trình “${p.title}”? Không thể hoàn tác.`}
                  title={`Xoá ${p.title}`}
                  className="hover:border-danger hover:text-danger"
                >
                  <Trash2 className="size-4" aria-hidden />
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
