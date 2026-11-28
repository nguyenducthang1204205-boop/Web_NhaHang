"use client";

import {
  CalendarCheck,
  Images,
  LayoutDashboard,
  MapPin,
  Settings,
  Tag,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";

export const adminNav = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/admin/dat-ban", label: "Đơn đặt bàn", icon: CalendarCheck },
  { href: "/admin/mon-an", label: "Thực đơn", icon: UtensilsCrossed },
  { href: "/admin/uu-dai", label: "Ưu đãi", icon: Tag },
  { href: "/admin/co-so", label: "Cơ sở & bản đồ", icon: MapPin },
  { href: "/admin/hinh-anh", label: "Hình ảnh giao diện", icon: Images },
  { href: "/admin/cai-dat", label: "Liên hệ & MXH", icon: Settings },
];

export function AdminNav({
  orientation,
  badges = {},
}: {
  orientation: "vertical" | "horizontal";
  /** Số hiện cạnh mục menu, ví dụ { "/admin/dat-ban": 3 } (đơn chờ xác nhận). */
  badges?: Record<string, number>;
}) {
  const pathname = usePathname();
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav aria-label="Quản trị">
      <ul
        className={cn(
          orientation === "vertical"
            ? "flex flex-col gap-1"
            : "no-scrollbar flex gap-1 overflow-x-auto px-4 pb-3",
        )}
      >
        {adminNav.map(({ href, label, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-xl px-4 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-on-primary"
                    : "text-body hover:bg-foreground/5 hover:text-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden />
                <span className="flex-1">{label}</span>
                {badges[href] ? (
                  <span
                    className={cn(
                      "grid h-6 min-w-6 place-items-center rounded-full px-2 text-xs font-bold",
                      active ? "bg-surface text-primary" : "bg-brand text-on-brand",
                    )}
                    aria-label={`${badges[href]} đơn chờ xác nhận`}
                  >
                    {badges[href]}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
