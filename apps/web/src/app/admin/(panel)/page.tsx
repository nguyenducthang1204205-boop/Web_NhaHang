import type { AdminBranch, AdminMenuItem, AdminPromotion } from "@nha-hang-668/shared";
import { ArrowRight, MapPin, Plus, Settings, Tag, UtensilsCrossed } from "lucide-react";
import Link from "next/link";

import { AdminPageHeader } from "@/features/admin/page-header";
import { adminLoad } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const [items, promotions, branches] = await Promise.all([
    adminLoad<AdminMenuItem[]>("/admin/menu-items"),
    adminLoad<AdminPromotion[]>("/admin/promotions"),
    adminLoad<AdminBranch[]>("/admin/branches"),
  ]);

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(
    new Date(),
  );
  const runningPromos = promotions.filter(
    (p) => p.published && p.publishedAt <= today && (!p.validUntil || p.validUntil >= today),
  ).length;
  const unpinned = branches.filter((b) => b.published && b.latitude === null).length;

  const cards = [
    {
      href: "/admin/mon-an",
      icon: UtensilsCrossed,
      title: "Thực đơn",
      value: items.filter((i) => i.available).length,
      unit: "món đang bán",
      note: `${items.length} món · ${items.filter((i) => i.featured).length} món nổi bật`,
      create: "/admin/mon-an/moi",
      createLabel: "Thêm món",
    },
    {
      href: "/admin/uu-dai",
      icon: Tag,
      title: "Ưu đãi",
      value: runningPromos,
      unit: "chương trình đang chạy",
      note: `${promotions.length} chương trình tất cả`,
      create: "/admin/uu-dai/moi",
      createLabel: "Thêm ưu đãi",
    },
    {
      href: "/admin/co-so",
      icon: MapPin,
      title: "Cơ sở",
      value: branches.filter((b) => b.published).length,
      unit: "cơ sở hiển thị",
      note: unpinned ? `${unpinned} cơ sở chưa ghim bản đồ` : "Tất cả đã ghim bản đồ",
      create: "/admin/co-so/moi",
      createLabel: "Thêm cơ sở",
    },
  ];

  return (
    <>
      <AdminPageHeader
        title="Xin chào 👋"
        description="Mọi thay đổi ở đây hiển thị trên website ngay sau khi lưu."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(({ href, icon: Icon, title, value, unit, note, create, createLabel }) => (
          <section
            key={href}
            className="flex flex-col rounded-card border border-border bg-surface p-5"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <h2 className="font-semibold">{title}</h2>
            </div>
            <p className="mt-5 font-display text-5xl">{value}</p>
            <p className="text-sm text-muted">{unit}</p>
            <p className="mt-1 text-xs text-subtle">{note}</p>
            <div className="mt-5 flex gap-2 border-t border-border pt-4">
              <Link
                href={create}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-3 text-sm font-semibold text-on-primary hover:bg-primary-hover"
              >
                <Plus className="size-4" aria-hidden />
                {createLabel}
              </Link>
              <Link
                href={href}
                className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-semibold text-primary hover:bg-primary/10"
              >
                Quản lý
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </section>
        ))}
      </div>

      <Link
        href="/admin/cai-dat"
        className="mt-4 flex items-center gap-4 rounded-card border border-border bg-surface p-5 transition-colors hover:border-primary/40"
      >
        <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary">
          <Settings className="size-5" aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block font-semibold">Liên hệ & mạng xã hội</span>
          <span className="block text-sm text-muted">
            Đổi hotline, email, Zalo, Facebook, Instagram, TikTok, YouTube, giờ mở cửa.
          </span>
        </span>
        <ArrowRight className="size-5 text-muted" aria-hidden />
      </Link>
    </>
  );
}
