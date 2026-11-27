import {
  defaultSiteSettings,
  isSiteImageKey,
  siteImageInputSchema,
  siteSettingsSchema,
  type SiteImageOverrides,
  type SiteSettings,
  type StoryResponse,
  type Testimonial,
} from "@nha-hang-668/shared";
import { Hono } from "hono";

import type { AppEnv } from "../env.js";
import type { PrismaClient, SiteSetting as SiteSettingRow } from "../generated/prisma/client.js";
import { notFound } from "../lib/errors.js";
import { parseJsonArray } from "../lib/json.js";
import { adminOnly } from "../lib/middleware.js";
import { readJson } from "../lib/validation.js";

/* ------------------------------ Cài đặt chung ------------------------------ */

/** Bản ghi duy nhất: hotline, email, mạng xã hội, giờ mở cửa. */
const SETTINGS_ID = 1;

const toSettings = (row: SiteSettingRow): SiteSettings => ({
  hotline: row.hotline,
  email: row.email,
  zalo: row.zalo,
  facebook: row.facebook,
  instagram: row.instagram,
  tiktok: row.tiktok,
  youtube: row.youtube,
  openingHours: row.openingHours,
});

/* ---------------------------- Ảnh giao diện ----------------------------- */

async function listSiteImages(prisma: PrismaClient): Promise<SiteImageOverrides> {
  const rows = await prisma.siteImage.findMany();
  const out: SiteImageOverrides = {};
  for (const row of rows) {
    if (isSiteImageKey(row.key)) out[row.key] = { url: row.url, alt: row.alt };
  }
  return out;
}

/** Nội dung biên tập: đánh giá, câu chuyện + FAQ, cài đặt chung, ảnh giao diện. */
export const contentRoutes = new Hono<AppEnv>()
  /** Đánh giá của thực khách */
  .get("/testimonials", async (c) => {
    const rows = await c.var.prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
    return c.json<Testimonial[]>(
      rows.map((r) => ({
        id: r.id,
        author: r.author,
        role: r.role,
        quote: r.quote,
        rating: Math.min(5, Math.max(1, r.rating)) as Testimonial["rating"],
      })),
    );
  })

  /** Câu chuyện thương hiệu + câu hỏi thường gặp */
  .get("/story", async (c) => {
    const prisma = c.var.prisma;
    const [sections, faq] = await Promise.all([
      prisma.storySection.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.faq.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);
    return c.json<StoryResponse>({
      sections: sections.map((s) => ({
        id: s.id,
        title: s.title,
        paragraphs: parseJsonArray(s.paragraphs),
        ...(s.imageUrl ? { image: { src: s.imageUrl, alt: s.imageAlt ?? s.title } } : {}),
        ...(s.pullQuote ? { pullQuote: s.pullQuote } : {}),
      })),
      faq: faq.map((f) => ({ question: f.question, answer: f.answer })),
    });
  })

  /** Thông tin liên hệ & mạng xã hội hiển thị trên website */
  .get("/settings", async (c) => {
    const row = await c.var.prisma.siteSetting.findUnique({ where: { id: SETTINGS_ID } });
    return c.json<SiteSettings>(row ? toSettings(row) : defaultSiteSettings);
  })

  .put("/admin/settings", adminOnly, async (c) => {
    const input = await readJson(c, siteSettingsSchema);
    const row = await c.var.prisma.siteSetting.upsert({
      where: { id: SETTINGS_ID },
      create: { id: SETTINGS_ID, ...input },
      update: input,
    });
    return c.json(toSettings(row));
  })

  /** Ảnh đã thay cho các vị trí trên giao diện (vị trí chưa thay: không có) */
  .get("/site-images", async (c) => c.json(await listSiteImages(c.var.prisma)))

  /** Thay ảnh một vị trí; url rỗng = dùng lại ảnh mẫu */
  .put("/admin/site-images/:key", adminOnly, async (c) => {
    const key = c.req.param("key");
    if (!isSiteImageKey(key)) throw notFound("Không có vị trí ảnh này");
    const input = await readJson(c, siteImageInputSchema);
    const prisma = c.var.prisma;
    if (input.url === "") {
      await prisma.siteImage.deleteMany({ where: { key } });
    } else {
      await prisma.siteImage.upsert({
        where: { key },
        create: { key, url: input.url, alt: input.alt },
        update: { url: input.url, alt: input.alt },
      });
    }
    return c.json(await listSiteImages(prisma));
  });
