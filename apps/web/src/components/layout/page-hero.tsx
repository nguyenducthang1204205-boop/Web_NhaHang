import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { Eyebrow } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";

interface Crumb {
  label: string;
  href?: string;
}

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  image: string;
  imageAlt?: string;
  breadcrumbs?: Crumb[];
  children?: ReactNode;
  className?: string;
}

/** Hero cho các trang con — đồng nhất nhận diện, có breadcrumb cho SEO & điều hướng. */
export function PageHero({
  eyebrow,
  title,
  description,
  image,
  imageAlt = "",
  breadcrumbs,
  children,
  className,
}: PageHeroProps) {
  return (
    <section
      className={cn("relative isolate overflow-hidden pt-40 pb-16 md:pt-48 md:pb-24", className)}
    >
      <Image
        src={image}
        alt={imageAlt}
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover opacity-45"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/80 to-background/40" />
      <div className="absolute -top-24 right-0 -z-10 size-[30rem] rounded-full bg-accent/15 blur-[120px]" />

      <div className="container-page">
        {breadcrumbs ? (
          <nav aria-label="Breadcrumb" className="mb-8 animate-fade-up">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-subtle">
              {breadcrumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2">
                  {i > 0 ? <span aria-hidden>/</span> : null}
                  {c.href ? (
                    <Link href={c.href} className="transition-colors hover:text-primary">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-body">
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <Eyebrow className="animate-fade-up">{eyebrow}</Eyebrow>
        <h1 className="mt-5 max-w-4xl animate-fade-up font-display text-display-lg font-medium [animation-delay:100ms]">
          {title}
        </h1>
        {description ? (
          <p className="mt-6 max-w-2xl animate-fade-up text-lg leading-relaxed text-body [animation-delay:200ms]">
            {description}
          </p>
        ) : null}
        {children ? (
          <div className="mt-10 animate-fade-up [animation-delay:300ms]">{children}</div>
        ) : null}
      </div>
    </section>
  );
}
