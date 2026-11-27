import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

/* Hướng "Chợ Đêm": nút viên thuốc đặc, viền mực, khi rê chuột nảy lên kèm bóng khối. */
const lift =
  "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-sm active:translate-0 active:shadow-none";

const variants = {
  primary: `border-[3px] border-night-950 bg-night-950 text-rice-50 hover:bg-brand hover:text-on-brand ${lift}`,
  accent: `border-[3px] border-night-950 bg-brand text-on-brand hover:bg-night-950 hover:text-rice-50 ${lift}`,
  outline: `border-[3px] border-night-950 bg-surface text-foreground hover:bg-rice-100 ${lift}`,
  ghost: "text-foreground hover:bg-foreground/5",
  paper: "border-[3px] border-rice-50 bg-rice-50 text-night-950 hover:bg-brand hover:border-brand",
} as const;

const sizes = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-6 text-[0.95rem]",
  lg: "h-14 px-8 text-base",
  icon: "size-11",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: Omit<BaseProps, "children">) {
  return cn(
    "group/btn relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-pill font-extrabold whitespace-nowrap",
    "transition-[background-color,color,border-color,transform,box-shadow] duration-200 ease-out",
    "disabled:pointer-events-none disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  );
}

type ButtonProps = BaseProps & ComponentPropsWithoutRef<"button">;

export function Button({
  variant,
  size,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonStyles({ variant, size, className })} {...rest}>
      {children}
    </button>
  );
}

type ButtonLinkProps = BaseProps &
  Omit<ComponentPropsWithoutRef<typeof Link>, "className" | "children">;

export function ButtonLink({ variant, size, className, children, href, ...rest }: ButtonLinkProps) {
  const isExternal = typeof href === "string" && /^(https?:|tel:|mailto:)/.test(href);
  const classes = buttonStyles({ variant, size, className });

  if (isExternal) {
    return (
      <a href={href} className={classes} {...(rest as ComponentPropsWithoutRef<"a">)}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {children}
    </Link>
  );
}
