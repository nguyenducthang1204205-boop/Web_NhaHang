import {
  branchAmenities,
  branchInputSchema,
  type AdminBranch,
  type Branch,
  type BranchStatus,
} from "@nha-hang-668/shared";
import { Hono } from "hono";
import type { z } from "zod";

import type { AppEnv } from "../env.js";
import type { Branch as BranchRow } from "../generated/prisma/client.js";
import { HttpError, notFound } from "../lib/errors.js";
import { uniqueSlug } from "../lib/ids.js";
import { parseJsonArray } from "../lib/json.js";
import { adminOnly } from "../lib/middleware.js";
import { readJson } from "../lib/validation.js";

const branchPatchSchema = branchInputSchema.partial();
type BranchPatch = z.output<typeof branchPatchSchema>;

const toStatus = (status: string): BranchStatus =>
  status === "coming-soon" ? "coming-soon" : "open";

const toBranch = (row: BranchRow): Branch => ({
  id: row.id,
  name: row.name,
  address: row.address,
  district: row.district,
  city: row.city,
  phone: row.phone,
  openingHours: row.openingHours,
  capacity: row.capacity,
  amenities: parseJsonArray(row.amenities, branchAmenities),
  image: { src: row.imageUrl, alt: row.imageAlt },
  ...(row.mapUrl ? { mapUrl: row.mapUrl } : {}),
  ...(row.latitude != null && row.longitude != null
    ? { location: { lat: row.latitude, lng: row.longitude } }
    : {}),
  status: toStatus(row.status),
});

const toAdminBranch = (row: BranchRow & { _count: { reservations: number } }): AdminBranch => ({
  id: row.id,
  name: row.name,
  address: row.address,
  district: row.district,
  city: row.city,
  phone: row.phone,
  openingHours: row.openingHours,
  capacity: row.capacity,
  amenities: parseJsonArray(row.amenities, branchAmenities),
  imageUrl: row.imageUrl,
  imageAlt: row.imageAlt,
  status: toStatus(row.status),
  latitude: row.latitude,
  longitude: row.longitude,
  mapUrl: row.mapUrl ?? "",
  published: row.published,
  sortOrder: row.sortOrder,
  reservationCount: row._count.reservations,
  updatedAt: row.updatedAt.toISOString(),
});

const toRow = (input: BranchPatch) => {
  const { amenities, mapUrl, imageAlt, ...rest } = input;
  return {
    ...rest,
    ...(amenities !== undefined ? { amenities: JSON.stringify(amenities) } : {}),
    ...(mapUrl !== undefined ? { mapUrl: mapUrl || null } : {}),
    ...(imageAlt !== undefined ? { imageAlt: imageAlt || input.name || "" } : {}),
  };
};

const withCount = { _count: { select: { reservations: true } } } as const;

export const branchRoutes = new Hono<AppEnv>()
  /** Danh sách cơ sở đang hiển thị */
  .get("/branches", async (c) => {
    const rows = await c.var.prisma.branch.findMany({
      where: { published: true },
      orderBy: { sortOrder: "asc" },
    });
    return c.json(rows.map(toBranch));
  })

  /** Chi tiết một cơ sở */
  .get("/branches/:id", async (c) => {
    const row = await c.var.prisma.branch.findUnique({ where: { id: c.req.param("id") } });
    if (!row || !row.published) throw notFound("Không tìm thấy cơ sở");
    return c.json(toBranch(row));
  })

  /* ------------------------------- Quản trị ------------------------------- */

  .get("/admin/branches", adminOnly, async (c) => {
    const rows = await c.var.prisma.branch.findMany({
      orderBy: { sortOrder: "asc" },
      include: withCount,
    });
    return c.json(rows.map(toAdminBranch));
  })

  .get("/admin/branches/:id", adminOnly, async (c) => {
    const row = await c.var.prisma.branch.findUnique({
      where: { id: c.req.param("id") },
      include: withCount,
    });
    if (!row) throw notFound("Không tìm thấy cơ sở");
    return c.json(toAdminBranch(row));
  })

  .post("/admin/branches", adminOnly, async (c) => {
    const input = await readJson(c, branchInputSchema);
    const prisma = c.var.prisma;
    const id = await uniqueSlug(
      input.name,
      async (candidate) => (await prisma.branch.count({ where: { id: candidate } })) > 0,
      "co-so",
    );
    const row = await prisma.branch.create({
      data: { ...(toRow(input) as typeof input & { amenities: string }), id },
      include: withCount,
    });
    return c.json(toAdminBranch(row), 201);
  })

  .patch("/admin/branches/:id", adminOnly, async (c) => {
    const id = c.req.param("id");
    const patch = await readJson(c, branchPatchSchema);
    const prisma = c.var.prisma;
    if (!(await prisma.branch.count({ where: { id } }))) throw notFound("Không tìm thấy cơ sở");
    const row = await prisma.branch.update({
      where: { id },
      data: toRow(patch),
      include: withCount,
    });
    return c.json(toAdminBranch(row));
  })

  /** Xoá cơ sở — chỉ khi chưa có đơn đặt bàn (giữ lịch sử) */
  .delete("/admin/branches/:id", adminOnly, async (c) => {
    const id = c.req.param("id");
    const prisma = c.var.prisma;
    const branch = await prisma.branch.findUnique({ where: { id }, include: withCount });
    if (!branch) throw notFound("Không tìm thấy cơ sở");
    const count = branch._count.reservations;
    if (count > 0) {
      throw new HttpError(
        409,
        `Cơ sở đã có ${count} đơn đặt bàn nên không thể xoá — hãy bỏ chọn "Hiển thị trên website" để ẩn đi.`,
      );
    }
    await prisma.branch.delete({ where: { id } });
    return c.body(null, 204);
  });
