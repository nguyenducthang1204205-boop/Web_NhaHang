import {
  siteImageSlots,
  type SiteImageKey,
  type SiteImageOverrides,
  type StoryResponse,
} from "@nha-hang-668/shared";
import Link from "next/link";

import { AdminPageHeader } from "@/features/admin/page-header";
import { SiteImageForm } from "@/features/admin/site-image-form";
import { adminApi } from "@/lib/admin/api";
import { requireAdmin } from "@/lib/admin/session";
import { siteImageDefaults } from "@/lib/site-images";

export const metadata = { title: "Hình ảnh giao diện" };

export default async function AdminSiteImagesPage() {
  await requireAdmin();
  // Đọc trực tiếp (không cache) để luôn thấy ảnh mới nhất vừa lưu.
  const [overridesRes, storyRes] = await Promise.all([
    adminApi.get<SiteImageOverrides>("/site-images"),
    adminApi.get<StoryResponse>("/story"),
  ]);
  if (!overridesRes.ok) throw new Error(overridesRes.message);
  const overrides = overridesRes.data;

  // Ảnh mẫu: vị trí cố định lấy từ lib/site-images; mục câu chuyện lấy ảnh có sẵn trong nội dung.
  const storyImages = new Map(
    (storyRes.ok ? storyRes.data.sections : []).map((s) => [`story.${s.id}`, s.image]),
  );
  const defaultFor = (key: SiteImageKey) =>
    (siteImageDefaults as Partial<Record<SiteImageKey, { src: string; alt: string }>>)[key] ??
    storyImages.get(key);

  const groups = [...new Set(siteImageSlots.map((s) => s.group))];
  const changed = siteImageSlots.filter((s) => overrides[s.key]).length;

  return (
    <>
      <AdminPageHeader
        title="Hình ảnh giao diện"
        description={`Thay ảnh mẫu bằng ảnh thật của quán cho từng vị trí trên website — đã thay ${changed}/${siteImageSlots.length} ảnh. Ảnh món ăn, ưu đãi và cơ sở sửa ở mục tương ứng.`}
      />

      <nav aria-label="Nhóm ảnh" className="mb-6 flex flex-wrap gap-2">
        {groups.map((g, i) => (
          <Link
            key={g}
            href={`#nhom-${i}`}
            className="rounded-pill border border-border-strong px-3.5 py-1.5 text-sm font-semibold hover:bg-surface-raised"
          >
            {g}
          </Link>
        ))}
      </nav>

      <div className="flex flex-col gap-10">
        {groups.map((group, i) => (
          <section
            key={group}
            id={`nhom-${i}`}
            aria-labelledby={`nhom-${i}-title`}
            className="scroll-mt-24"
          >
            <h2 id={`nhom-${i}-title`} className="font-display text-2xl uppercase">
              {group}
            </h2>
            <div className="mt-4 grid gap-5 xl:grid-cols-2">
              {siteImageSlots
                .filter((s) => s.group === group)
                .map((slot) => (
                  <SiteImageForm
                    // Đổi key khi ảnh đã lưu thay đổi → form làm mới theo dữ liệu mới.
                    key={`${slot.key}:${overrides[slot.key]?.url ?? "mau"}`}
                    slotKey={slot.key}
                    label={slot.label}
                    hint={slot.hint}
                    defaultImage={defaultFor(slot.key)}
                    current={overrides[slot.key]}
                  />
                ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
