import { PageTracker } from "@/components/analytics/page-tracker";
import { FloatingActions } from "@/components/layout/floating-actions";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { JsonLd } from "@/components/seo/json-ld";
import { ReservationProvider } from "@/features/reservation/reservation-provider";
import { ContactProvider } from "@/features/settings/contact-provider";
import { getBranches, getContactInfo, getPromotions } from "@/lib/data";
import { restaurantJsonLd } from "@/lib/seo";

/** Khung chung của website công khai: header, footer, đặt bàn, nút nổi. */
export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [branches, promotions, contact] = await Promise.all([
    getBranches(),
    getPromotions(),
    getContactInfo(),
  ]);

  return (
    <ContactProvider value={contact}>
      <ReservationProvider
        branches={branches.map((b) => ({
          id: b.id,
          label: `${b.name} — ${b.address}, ${b.district}`,
          disabled: b.status === "coming-soon",
        }))}
        promotions={promotions.map((p) => p.title)}
      >
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <MobileActionBar />
        <FloatingActions />
      </ReservationProvider>
      <JsonLd data={restaurantJsonLd(branches, contact)} />
      <PageTracker />
    </ContactProvider>
  );
}
