import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/ui/logo";
import { SocialIcon } from "@/components/ui/social-icon";
import { footerNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { getContactInfo } from "@/lib/data";

export async function SiteFooter() {
  const contact = await getContactInfo();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-night-950 pb-24 text-rice-50 lg:pb-0">
      <div className="relative container-page grid gap-12 pt-20 pb-12 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col gap-6 lg:col-span-4">
          <Logo tone="light" />
          <p className="max-w-sm leading-relaxed text-rice-100/75">{siteConfig.description}</p>
          <div className="flex gap-3">
            {contact.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="grid size-11 place-items-center rounded-full border-2 border-rice-50 transition-colors hover:border-brand hover:bg-brand hover:text-on-brand"
              >
                <SocialIcon name={s.label} className="size-5" />
              </a>
            ))}
          </div>
        </div>

        {footerNav.map((group) => (
          <nav key={group.title} aria-label={group.title} className="lg:col-span-2">
            <h2 className="text-xs font-extrabold tracking-[0.2em] text-brand uppercase">
              {group.title}
            </h2>
            <ul className="mt-6 flex flex-col gap-3">
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="font-semibold text-rice-100/85 transition-colors hover:text-brand"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="lg:col-span-4">
          <h2 className="text-xs font-extrabold tracking-[0.2em] text-brand uppercase">Liên hệ</h2>
          <ul className="mt-6 flex flex-col gap-4 text-rice-100/85">
            <li>
              <a
                href={contact.hotlineHref}
                className="flex items-center gap-3 font-display text-4xl text-rice-50 transition-colors hover:text-brand"
              >
                <Phone className="size-6 text-brand" aria-hidden />
                {contact.hotline}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="size-4 text-brand" aria-hidden />
              <a href={`mailto:${contact.email}`} className="hover:text-brand">
                {contact.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Clock className="size-4 text-brand" aria-hidden />
              {contact.openingHours}
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-1 size-4 shrink-0 text-brand" aria-hidden />
              <span>
                {siteConfig.location.area}, {siteConfig.location.ward}, {siteConfig.location.town},{" "}
                {siteConfig.location.city} ·{" "}
                <Link href="/co-so" className="text-brand underline-offset-4 hover:underline">
                  Xem bản đồ
                </Link>
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Chữ thương hiệu cỡ biển hiệu */}
      <p
        aria-hidden
        className="container-page font-display text-[17vw] leading-[0.85] whitespace-nowrap text-brand uppercase select-none lg:text-[13.5vw]"
      >
        Nhà hàng 668
      </p>

      <div className="relative border-t border-rice-50/15">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-rice-100/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.name} — trước đây là {siteConfig.formerName}. Bảo lưu mọi quyền.
          </p>
          <p>Thưởng thức có trách nhiệm · Đã uống rượu bia, không lái xe.</p>
        </div>
      </div>
    </footer>
  );
}
