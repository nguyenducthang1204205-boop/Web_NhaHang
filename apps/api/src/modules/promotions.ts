import {
  promotionInputSchema,
  type AdminPromotion,
  type Promotion,
  type PromotionInput,
} from "@nha-hang-668/shared";
import { Hono } from "hono";
import { z } from "zod";

import type { AppEnv } from "../env.js";
import type { Promotion as PromotionRow } from "../generated/prisma/client.js";
import { notFound } from "../lib/errors.js";
import { uniqueSlug } from "../lib/ids.js";
import { parseJsonArray, toDateOnly } from "../lib/json.js";
import { adminOnly } from "../lib/middleware.js";
import { readJson, readQuery } from "../lib/validation.js";

const toPromotion = (row: PromotionRow): Promotion => {
  const terms = parseJsonArray(row.terms);
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body: parseJsonArray(row.body),
    image: { src: row.imageUrl, alt: row.imageAlt },
    publishedAt: toDateOnly(row.publishedAt),
    ...(row.validUntil ? { validUntil: toDateOnly(row.validUntil) } : {}),
    ...(row.badge ? { badge: row.badge } : {}),
    ...(terms.length ? { terms } : {}),
  };
};

const toAdminPromotion = (row: PromotionRow): AdminPromotion => ({
  slug: row.slug,
  title: row.title,
  excerpt: row.excerpt,
  body: parseJsonArray(row.body),
  imageUrl: row.imageUrl,
  imageAlt: row.imageAlt,
  badge: row.badge ?? "",
  publishedAt: toDateOnly(row.publishedAt),
  validUntil: row.validUntil ? toDateOnly(row.validUntil) : "",
  terms: parseJsonArray(row.terms),
  published: row.published,
  updatedAt: row.updatedAt.toISOString(),
});

const toRow = (input: PromotionInput) => ({
  title: input.title,
  excerpt: input.excerpt,
  body: JSON.stringify(input.body),
  imageUrl: input.imageUrl,
  imageAlt: input.imageAlt || input.title,
  badge: input.badge || null,
  publishedAt: new Date(input.publishedAt),
  validUntil: input.validUntil ? new Date(input.validUntil) : null,
  terms: JSON.stringify(input.terms),
  published: input.published,
});

const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export const promotionRoutes = new Hono<AppEnv>()
  /** Danh sách ưu đãi đang hiển thị (mới nhất trước) */
  .get("/promotions", async (c) => {
    const { limit } = readQuery(c, listQuerySchema);
    const rows = await c.var.prisma.promotion.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      ...(limit ? { take: limit } : {}),
    });
    return c.json(rows.map(toPromotion));
  })

  /** Chi tiết ưu đãi theo slug */
  .get("/promotions/:slug", async (c) => {
    const row = await c.var.prisma.promotion.findFirst({
      where: { slug: c.req.param("slug"), published: true },
    });
    if (!row) throw notFound("Không tìm thấy ưu đãi");
    return c.json(toPromotion(row));
  })

  /* ------------------------------- Quản trị ------------------------------- */

  .get("/admin/promotions", adminOnly, async (c) => {
    const rows = await c.var.prisma.promotion.findMany({ orderBy: { publishedAt: "desc" } });
    return c.json(rows.map(toAdminPromotion));
  })

  .get("/admin/promotions/:slug", adminOnly, async (c) => {
    const row = await c.var.prisma.promotion.findUnique({ where: { slug: c.req.param("slug") } });
    if (!row) throw notFound("Không tìm thấy ưu đãi");
    return c.json(toAdminPromotion(row));
  })

  .post("/admin/promotions", adminOnly, async (c) => {
    const input = await readJson(c, promotionInputSchema);
    const prisma = c.var.prisma;
    const slug = await uniqueSlug(
      input.title,
      async (candidate) => (await prisma.promotion.count({ where: { slug: candidate } })) > 0,
      "uu-dai",
    );
    const row = await prisma.promotion.create({ data: { slug, ...toRow(input) } });
    return c.json(toAdminPromotion(row), 201);
  })

  .put("/admin/promotions/:slug", adminOnly, async (c) => {
    const slug = c.req.param("slug");
    const input = await readJson(c, promotionInputSchema);
    const prisma = c.var.prisma;
    if (!(await prisma.promotion.count({ where: { slug } })))
      throw notFound("Không tìm thấy ưu đãi");
    const row = await prisma.promotion.update({ where: { slug }, data: toRow(input) });
    return c.json(toAdminPromotion(row));
  })

  .delete("/admin/promotions/:slug", adminOnly, async (c) => {
    const slug = c.req.param("slug");
    const prisma = c.var.prisma;
    if (!(await prisma.promotion.count({ where: { slug } })))
      throw notFound("Không tìm thấy ưu đãi");
    await prisma.promotion.delete({ where: { slug } });
    return c.body(null, 204);
  });
