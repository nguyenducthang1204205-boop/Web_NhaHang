import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LogoMark } from "@/components/ui/logo";
import { LoginForm } from "@/features/admin/login-form";
import { isAdminConfigured, isAuthenticated } from "@/lib/admin/session";

export const metadata: Metadata = {
  title: "Đăng nhập quản trị — Nhà Hàng 668",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (await isAuthenticated()) redirect("/admin");
  const { next = "/admin" } = await searchParams;
  const configured = isAdminConfigured();

  return (
    <main className="grid min-h-dvh place-items-center bg-surface-raised px-4 py-16">
      <div className="w-full max-w-sm rounded-[1.75rem] border border-border bg-surface p-8 shadow-lift">
        <div className="flex flex-col items-center text-center">
          <LogoMark id="logo-admin-login" className="size-14" />
          <h1 className="mt-4 font-display text-3xl">Trang quản trị</h1>
          <p className="mt-1 text-sm text-muted">Nhà Hàng 668 Lẩu Gạch Tôm Sông</p>
        </div>

        <div className="mt-8">
          {configured ? (
            <LoginForm next={next} />
          ) : (
            <div
              role="alert"
              className="rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger"
            >
              <p className="font-semibold">Chưa cấu hình đăng nhập.</p>
              <p className="mt-2 text-body">
                Thêm vào <code>apps/web/.env.local</code>:
              </p>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-surface p-3 text-xs text-foreground">
                {"ADMIN_PASSWORD=mat-khau-cua-ban\nADMIN_API_KEY=<trùng khoá của API>"}
              </pre>
              <p className="mt-2 text-body">rồi khởi động lại web.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
