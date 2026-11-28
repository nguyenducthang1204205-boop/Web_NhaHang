import type { ReservationSummary } from "@nha-hang-668/shared";
import { ExternalLink, LogOut } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { LogoMark } from "@/components/ui/logo";
import { logoutAction } from "@/features/admin/actions";
import { AdminNav } from "@/features/admin/admin-nav";
import { adminApi } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";

export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s — Quản trị 668" },
  robots: { index: false, follow: false },
};

function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-4 text-sm font-medium text-muted transition-colors hover:bg-danger/10 hover:text-danger"
      >
        <LogOut className="size-4" aria-hidden />
        Đăng xuất
      </button>
    </form>
  );
}

/** Khung trang quản trị — mọi trang con đều yêu cầu đăng nhập. */
export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  // Số đơn chờ xác nhận cạnh mục "Đơn đặt bàn" (lỗi API thì chỉ ẩn con số).
  const summary = await adminApi.get<ReservationSummary>("/admin/reservations/summary");
  const badges = { "/admin/dat-ban": summary.ok ? summary.data.pending : 0 };

  return (
    <div className="min-h-dvh bg-surface-raised lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-border bg-surface p-4 lg:flex">
        <Link href="/admin" className="flex items-center gap-3 px-2 pt-2">
          <LogoMark id="logo-admin" className="size-10" />
          <span className="leading-tight">
            <span className="block font-display text-xl font-semibold">Nhà Hàng 668</span>
            <span className="block text-xs text-muted">Trang quản trị</span>
          </span>
        </Link>
        <AdminNav orientation="vertical" badges={badges} />
        <div className="mt-auto flex flex-col gap-1 border-t border-border pt-4">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex h-11 items-center gap-3 rounded-xl px-4 text-sm font-medium text-body transition-colors hover:bg-foreground/5"
          >
            <ExternalLink className="size-4" aria-hidden />
            Xem website
          </a>
          <LogoutButton />
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/admin" className="flex items-center gap-2">
            <LogoMark id="logo-admin-m" className="size-9" />
            <span className="font-display text-lg font-semibold">Quản trị 668</span>
          </Link>
          <div className="flex items-center gap-1">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="p-2 text-muted"
              aria-label="Xem website"
            >
              <ExternalLink className="size-5" aria-hidden />
            </a>
            <form action={logoutAction}>
              <button
                type="submit"
                className="cursor-pointer p-2 text-muted"
                aria-label="Đăng xuất"
              >
                <LogOut className="size-5" aria-hidden />
              </button>
            </form>
          </div>
        </div>
        <AdminNav orientation="horizontal" badges={badges} />
      </header>

      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
