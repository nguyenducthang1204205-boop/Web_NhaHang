import { PageHero } from "@/components/layout/page-hero";
import { BranchCard } from "@/features/branches/branch-card";
import { BranchDirectory } from "@/features/branches/branch-directory";
import { FinalCta } from "@/features/home/final-cta";
import { getBranches, getSiteImages } from "@/lib/data";
import { createMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site";

export const metadata = createMetadata({
  title: "Địa chỉ",
  description:
    "Địa chỉ Nhà Hàng 668 Lẩu Gạch Tôm Sông tại Khu ẩm thực Lê Hồng Phong, phường Ba Hàng, TP. Phổ Yên, Thái Nguyên (cạnh Quán Bia Tuấn Hiệp): giờ mở cửa, sức chứa, phòng VIP, chỗ đỗ xe và chỉ đường Google Maps.",
  path: "/co-so",
});

export default async function BranchesPage() {
  const img = await getSiteImages();
  const branches = await getBranches();
  const cards = Object.fromEntries(
    branches.map((b) => [b.id, <BranchCard key={b.id} branch={b} className="h-full" />]),
  );

  return (
    <>
      <PageHero
        eyebrow={`${siteConfig.location.town} · ${siteConfig.location.city}`}
        title={
          <>
            Hẹn nhau ở <em className="text-gradient-gold">668</em>
          </>
        }
        description={`${siteConfig.location.area}, ${siteConfig.location.ward}, ${siteConfig.location.town}, ${siteConfig.location.city}. Sảnh rộng cho nhóm đông, phòng VIP cho tiệc riêng, chỗ đỗ xe thoải mái.`}
        image={img["page.branches"].src}
        breadcrumbs={[{ label: "Trang chủ", href: "/" }, { label: "Địa chỉ" }]}
      />

      <section aria-label="Địa chỉ nhà hàng" className="container-page pb-24 md:pb-32">
        <BranchDirectory
          branches={branches.map(({ id, name, address, district, city, location }) => ({
            id,
            name,
            address,
            district,
            city,
            location,
          }))}
          cards={cards}
        />
      </section>

      <FinalCta
        title="Đặt tiệc từ 20 đến 300 khách"
        description="Sinh nhật, liên hoan, tất niên hay tiếp đối tác — đội ngũ 668 tư vấn thực đơn và không gian phù hợp ngân sách."
      />
    </>
  );
}
