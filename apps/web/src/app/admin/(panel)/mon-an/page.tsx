import { slugify, type AdminMenuItem } from "@nha-hang-668/shared";
import { Eye, EyeOff, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { deleteMenuItemAction, toggleMenuItemAction } from "@/features/admin/actions";
import { AdminPageHeader, SavedBanner, StatusPill, Thumb } from "@/features/admin/page-header";
import { ActionButton } from "@/features/admin/ui";
import { menuTagLabels } from "@/features/menu/menu-tags";
import { adminLoad } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";
import { cn } from "@/lib/cn";
import { getMenuCategories } from "@/lib/data";
import { formatCurrency } from "@/lib/format";
import { resolveMediaUrl } from "@/lib/media";

export const metadata = { title: "Thực đơn" };

export default async function AdminMenuPage({
  searchParams,
}: {
  searchParams: Promise<{ danhmuc?: string; q?: string; saved?: string }>;
}) {
  await requireAdmin();
  const { danhmuc, q = "", saved } = await searchParams;
  const [items, categories] = await Promise.all([
    adminLoad<AdminMenuItem[]>("/admin/menu-items"),
    getMenuCategories(),
  ]);
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));

  const needle = slugify(q);
  const filtered = items.filter(
    (i) => (!danhmuc || i.categoryId === danhmuc) && (!needle || slugify(i.name).includes(needle)),
  );
  const href = (cat?: string) => {
    const params = new URLSearchParams();
    if (cat) params.set("danhmuc", cat);
    if (q) params.set("q", q);
    const s = params.toString();
    return s ? `/admin/mon-an?${s}` : "/admin/mon-an";
  };

  return (
    <>
      <AdminPageHeader
        title="Thực đơn"
        description="Thêm, sửa, ẩn hoặc xoá món. Tắt “Đang bán” khi tạm hết món thay vì xoá."
        actions={
          <ButtonLink href="/admin/mon-an/moi">
            <Plus className="size-4" aria-hidden />
            Thêm món
          </ButtonLink>
        }
      />
      <SavedBanner name={saved} />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Lọc theo danh mục" className="no-scrollbar flex gap-2 overflow-x-auto">
          {[{ id: undefined, name: "Tất cả" }, ...categories].map((c) => {
            const active = (c.id ?? null) === (danhmuc ?? null);
            const count = c.id ? items.filter((i) => i.categoryId === c.id).length : items.length;
            return (
              <Link
                key={c.id ?? "all"}
                href={href(c.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-on-primary"
                    : "border-border-strong bg-surface text-body hover:border-primary hover:text-primary",
                )}
              >
                {c.name}
                <span className="text-xs opacity-70">{count}</span>
              </Link>
            );
          })}
        </nav>
        <form className="relative lg:w-72" role="search">
          {danhmuc ? <input type="hidden" name="danhmuc" value={danhmuc} /> : null}
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            name="q"
            defaultValue={q}
            placeholder="Tìm món…"
            aria-label="Tìm món theo tên"
            className="h-10 w-full rounded-full border border-border-strong bg-surface pr-4 pl-10 text-sm focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
        </form>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-card border border-dashed border-border-strong bg-surface p-10 text-center text-muted">
          Không có món nào{q ? ` khớp “${q}”` : ""}.
        </p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
          {filtered.map((item) => (
            <li
              key={item.id}
              className={cn(
                "flex flex-wrap items-center gap-4 p-4",
                !item.available && "bg-foreground/[0.02]",
              )}
            >
              <Thumb src={item.imageUrl ? resolveMediaUrl(item.imageUrl) : ""} />
              <div className="min-w-0 flex-1 basis-56">
                <Link
                  href={`/admin/mon-an/${item.id}`}
                  className={cn(
                    "font-semibold hover:text-primary",
                    !item.available && "text-muted",
                  )}
                >
                  {item.name}
                </Link>
                <p className="mt-0.5 text-sm text-muted">
                  {categoryName.get(item.categoryId)} · {formatCurrency(item.price)} / {item.unit}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {item.available ? (
                    <StatusPill tone="success">Đang bán</StatusPill>
                  ) : (
                    <StatusPill tone="muted">Đã ẩn</StatusPill>
                  )}
                  {item.featured ? <StatusPill tone="warning">★ Nổi bật</StatusPill> : null}
                  {item.tags.map((t) => (
                    <StatusPill key={t} tone="primary">
                      {menuTagLabels[t]}
                    </StatusPill>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ActionButton
                  action={toggleMenuItemAction}
                  fields={{ id: item.id, field: "available", value: String(!item.available) }}
                  title={item.available ? "Ẩn khỏi thực đơn" : "Hiện lại trên thực đơn"}
                >
                  {item.available ? (
                    <EyeOff className="size-4" aria-hidden />
                  ) : (
                    <Eye className="size-4" aria-hidden />
                  )}
                </ActionButton>
                <ActionButton
                  action={toggleMenuItemAction}
                  fields={{ id: item.id, field: "featured", value: String(!item.featured) }}
                  title={
                    item.featured ? "Bỏ nổi bật ở trang chủ" : "Đặt làm món nổi bật ở trang chủ"
                  }
                  className={item.featured ? "border-accent text-gold-700" : undefined}
                >
                  <Star className={cn("size-4", item.featured && "fill-current")} aria-hidden />
                </ActionButton>
                <ButtonLink
                  href={`/admin/mon-an/${item.id}`}
                  variant="outline"
                  size="sm"
                  className="h-9 px-3"
                >
                  <Pencil className="size-4" aria-hidden />
                  Sửa
                </ButtonLink>
                <ActionButton
                  action={deleteMenuItemAction}
                  fields={{ id: item.id }}
                  confirm={`Xoá món “${item.name}”? Không thể hoàn tác.`}
                  title={`Xoá ${item.name}`}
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
