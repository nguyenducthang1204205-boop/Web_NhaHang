import { PageHero } from "@/components/layout/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { MenuBrowser } from "@/features/menu/menu-browser";
import { getMenuCategories, getMenuItems, getSiteImages } from "@/lib/data";
import { createMetadata, menuJsonLd } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Thực đơn",
  description:
    "Thực đơn Nhà Hàng 668: lẩu gạch tôm sông, tôm sông rang muối, sốt gạch son, món nướng than hoa và đồ uống. Chọn món, xem tạm tính và đặt bàn trực tuyến.",
  path: "/thuc-don",
});

export default async function MenuPage() {
  const img = await getSiteImages();
  const [categories, items] = await Promise.all([getMenuCategories(), getMenuItems()]);

  return (
    <>
      <PageHero
        eyebrow="Thực đơn 668"
        title={
          <>
            Tinh hoa từ <em className="text-gradient-gold">dòng sông</em>
          </>
        }
        description="Chọn món để xem tạm tính và gửi kèm khi đặt bàn — bếp sẽ chuẩn bị sẵn khi bạn đến. Giá mang tính tham khảo, có thể thay đổi theo mùa."
        image={img["page.menu"].src}
        breadcrumbs={[{ label: "Trang chủ", href: "/" }, { label: "Thực đơn" }]}
      />
      <MenuBrowser categories={categories} items={items} />
      <JsonLd data={menuJsonLd(items)} />
    </>
  );
}
