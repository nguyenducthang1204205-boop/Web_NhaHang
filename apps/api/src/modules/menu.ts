import {
  menuCategoryIds,
  menuItemInputSchema,
  menuItemPatchSchema,
  menuTags,
  type AdminMenuItem,
  type MenuCategory,
  type MenuCategoryId,
  type MenuItem,
  type MenuItemPatch,
  type MenuResponse,
} from "@nha-hang-668/shared";
import { Hono } from "hono";
import { z } from "zod";

import type { AppEnv } from "../env.js";
import type {
  MenuCategory as MenuCategoryRow,
  MenuItem as MenuItemRow,
} from "../generated/prisma/client.js";
import { notFound } from "../lib/errors.js";
import { uniqueSlug } from "../lib/ids.js";
import { parseJsonArray } from "../lib/json.js";
import { adminOnly } from "../lib/middleware.js";
import { readJson, readQuery } from "../lib/validation.js";

/* --------------------------------- Mapper --------------------------------- */

/** Mapper: bản ghi database → DTO công khai. Tách riêng để đổi schema DB không ảnh hưởng client. */
const toMenuCategory = (row: MenuCategoryRow): MenuCategory => ({
  id: row.id as MenuCategoryId,
  name: row.name,
  description: row.description,
});

const toCategoryId = (id: string): MenuCategoryId =>
  (menuCategoryIds as readonly string[]).includes(id) ? (id as MenuCategoryId) : "lau";

const toMenuItem = (row: MenuItemRow): MenuItem => {
  const tags = parseJsonArray(row.tags, menuTags);
  return {
    id: row.id,
    categoryId: toCategoryId(row.categoryId),
    name: row.name,
    description: row.description,
    price: row.price,
    unit: row.unit,
    ...(row.imageUrl ? { image: { src: row.imageUrl, alt: row.imageAlt ?? row.name } } : {}),
    ...(tags.length ? { tags } : {}),
    ...(row.featured ? { featured: true } : {}),
  };
};

/** Bản ghi đầy đủ cho trang quản trị (gồm cả món đang ẩn, thứ tự, đường dẫn ảnh gốc). */
const toAdminMenuItem = (row: MenuItemRow): AdminMenuItem => ({
  id: row.id,
  categoryId: toCategoryId(row.categoryId),
  name: row.name,
  description: row.description,
  price: row.price,
  unit: row.unit,
  imageUrl: row.imageUrl ?? "",
  imageAlt: row.imageAlt ?? "",
  tags: parseJsonArray(row.tags, menuTags),
  featured: row.featured,
  available: row.available,
  sortOrder: row.sortOrder,
  updatedAt: row.updatedAt.toISOString(),
});

/** Chuyển dữ liệu form → cột DB (mảng lưu dạng JSON, ảnh rỗng → null). */
function toRow(input: MenuItemPatch) {
  const { tags, imageUrl, imageAlt, ...rest } = input;
  return {
    ...rest,
    ...(tags !== undefined ? { tags: JSON.stringify(tags) } : {}),
    ...(imageUrl !== undefined ? { imageUrl: imageUrl || null } : {}),
    ...(imageAlt !== undefined ? { imageAlt: imageAlt || null } : {}),
  };
}

/* --------------------------------- Routes --------------------------------- */

const itemsQuerySchema = z.object({
  category: z.enum(menuCategoryIds).optional(),
  featured: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export const menuRoutes = new Hono<AppEnv>()
  /** Toàn bộ thực đơn (danh mục + món) */
  .get("/menu", async (c) => {
    const prisma = c.var.prisma;
    const [categories, items] = await Promise.all([
      prisma.menuCategory.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.menuItem.findMany({ where: { available: true }, orderBy: { sortOrder: "asc" } }),
    ]);
    return c.json<MenuResponse>({
      categories: categories.map(toMenuCategory),
      items: items.map(toMenuItem),
    });
  })

  /** Danh sách món, lọc theo danh mục / nổi bật */
  .get("/menu/items", async (c) => {
    const filter = readQuery(c, itemsQuerySchema);
    const items = await c.var.prisma.menuItem.findMany({
      where: {
        available: true,
        ...(filter.category ? { categoryId: filter.category } : {}),
        ...(filter.featured !== undefined ? { featured: filter.featured } : {}),
      },
      orderBy: { sortOrder: "asc" },
    });
    return c.json(items.map(toMenuItem));
  })

  /* ------------------------------- Quản trị ------------------------------- */

  .get("/admin/menu-items", adminOnly, async (c) => {
    const rows = await c.var.prisma.menuItem.findMany({
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { name: "asc" }],
    });
    return c.json(rows.map(toAdminMenuItem));
  })

  .get("/admin/menu-items/:id", adminOnly, async (c) => {
    const row = await c.var.prisma.menuItem.findUnique({ where: { id: c.req.param("id") } });
    if (!row) throw notFound("Không tìm thấy món");
    return c.json(toAdminMenuItem(row));
  })

  .post("/admin/menu-items", adminOnly, async (c) => {
    const input = await readJson(c, menuItemInputSchema);
    const prisma = c.var.prisma;
    const id = await uniqueSlug(
      input.name,
      async (candidate) => (await prisma.menuItem.count({ where: { id: candidate } })) > 0,
      "mon",
    );
    const data = toRow(input) as typeof input & { tags: string };
    const row = await prisma.menuItem.create({ data: { ...data, id } });
    return c.json(toAdminMenuItem(row), 201);
  })

  .patch("/admin/menu-items/:id", adminOnly, async (c) => {
    const id = c.req.param("id");
    const patch = await readJson(c, menuItemPatchSchema);
    const prisma = c.var.prisma;
    if (!(await prisma.menuItem.count({ where: { id } }))) throw notFound("Không tìm thấy món");
    const row = await prisma.menuItem.update({ where: { id }, data: toRow(patch) });
    return c.json(toAdminMenuItem(row));
  })

  .delete("/admin/menu-items/:id", adminOnly, async (c) => {
    const id = c.req.param("id");
    const prisma = c.var.prisma;
    if (!(await prisma.menuItem.count({ where: { id } }))) throw notFound("Không tìm thấy món");
    await prisma.menuItem.delete({ where: { id } });
    return c.body(null, 204);
  });
