"use client";

import { Images, LayoutDashboard, MapPin, Settings, Tag, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";

export const adminNav = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/admin/mon-an", label: "Thực đơn", icon: UtensilsCrossed },
  { href: "/admin/uu-dai", label: "Ưu đãi", icon: Tag },
  { href: "/admin/co-so", label: "Cơ sở & bản đồ", icon: MapPin },
  { href: "/admin/hinh-anh", label: "Hình ảnh giao diện", icon: Images },
  { href: "/admin/cai-dat", label: "Liên hệ & MXH", icon: Settings },
];

export function AdminNav({ orientation }: { orientation: "vertical" | "horizontal" }) {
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
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
