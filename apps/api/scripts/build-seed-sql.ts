/**
 * Sinh file SQL nạp dữ liệu mẫu (thực đơn, cơ sở, ưu đãi, đánh giá, câu chuyện) cho D1.
 * Chạy: npm run db:seed (máy dev) · npm run db:seed:remote (D1 thật trên Cloudflare)
 *
 * - Danh mục, đánh giá, câu chuyện: upsert theo id (chạy lại an toàn).
 * - Món ăn, cơ sở, ưu đãi, cài đặt chung: CHỈ nạp khi bảng còn trống — để không ghi đè
 *   những gì đã sửa ở trang quản trị.
 * KHÔNG đụng tới dữ liệu giao dịch (đặt bàn, liên hệ).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defaultSiteSettings } from "@nha-hang-668/shared";

import { branches } from "../prisma/seed-data/branches.js";
import { menuCategories, menuItems } from "../prisma/seed-data/menu.js";
import { promotions } from "../prisma/seed-data/promotions.js";
import { storyFaq, storySections } from "../prisma/seed-data/story.js";
import { testimonials } from "../prisma/seed-data/testimonials.js";

type Value = string | number | boolean | null | undefined | Date;

/** Giá trị JS → literal SQL (chuỗi được escape, boolean → 0/1, Date → ISO). */
function lit(v: Value): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "boolean") return v ? "1" : "0";
  if (typeof v === "number") {
    if (!Number.isFinite(v)) throw new Error(`Số không hợp lệ: ${v}`);
    return String(v);
  }
  const s = v instanceof Date ? v.toISOString() : v;
  return `'${s.replace(/'/g, "''")}'`;
}

const json = (value: unknown) => JSON.stringify(value ?? []);

const tuple = (row: Record<string, Value>) => `(${Object.values(row).map(lit).join(", ")})`;
const columns = (row: Record<string, Value>) =>
  Object.keys(row)
    .map((c) => `"${c}"`)
    .join(", ");

/** INSERT … ON CONFLICT(key) DO UPDATE — ghi đè các cột (trừ khoá) khi đã tồn tại. */
function upsert(table: string, key: string, rows: Record<string, Value>[]): string {
  if (!rows.length) return "";
  const first = rows[0]!;
  const updates = Object.keys(first)
    .filter((c) => c !== key)
    .map((c) => `"${c}" = excluded."${c}"`)
    .join(", ");
  return (
    `INSERT INTO "${table}" (${columns(first)}) VALUES\n  ${rows.map(tuple).join(",\n  ")}\n` +
    `ON CONFLICT("${key}") DO UPDATE SET ${updates};`
  );
}

/** Chỉ nạp khi bảng đang trống — một câu lệnh duy nhất nên điều kiện được kiểm tra một lần. */
function insertIfEmpty(table: string, rows: Record<string, Value>[]): string {
  if (!rows.length) return "";
  const first = rows[0]!;
  return (
    `INSERT INTO "${table}" (${columns(first)})\n` +
    `SELECT * FROM (VALUES\n  ${rows.map(tuple).join(",\n  ")}\n)\n` +
    `WHERE NOT EXISTS (SELECT 1 FROM "${table}");`
  );
}

/** Toàn bộ câu lệnh seed (dùng chung cho CLI và test e2e). */
export function buildSeedSql(): string {
  const now = new Date();
  const statements = [
    upsert(
      "MenuCategory",
      "id",
      menuCategories.map((c, sortOrder) => ({
        id: c.id,
        name: c.name,
        description: c.description,
        sortOrder,
      })),
    ),

    insertIfEmpty(
      "MenuItem",
      menuItems.map((i, sortOrder) => ({
        id: i.id,
        categoryId: i.categoryId,
        name: i.name,
        description: i.description,
        price: i.price,
        unit: i.unit,
        imageUrl: i.image?.src ?? null,
        imageAlt: i.image?.alt ?? null,
        tags: json(i.tags),
        featured: i.featured ?? false,
        available: true,
        sortOrder,
        createdAt: now,
        updatedAt: now,
      })),
    ),

    insertIfEmpty(
      "Branch",
      branches.map((b, sortOrder) => ({
        id: b.id,
        name: b.name,
        address: b.address,
        district: b.district,
        city: b.city,
        phone: b.phone,
        openingHours: b.openingHours,
        capacity: b.capacity,
        amenities: json(b.amenities),
        imageUrl: b.image.src,
        imageAlt: b.image.alt,
        mapUrl: b.mapUrl ?? null,
        status: b.status,
        published: true,
        sortOrder,
        createdAt: now,
        updatedAt: now,
      })),
    ),

    insertIfEmpty(
      "Promotion",
      promotions.map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        body: json(p.body),
        imageUrl: p.image.src,
        imageAlt: p.image.alt,
        publishedAt: new Date(p.publishedAt),
        validUntil: p.validUntil ? new Date(p.validUntil) : null,
        badge: p.badge ?? null,
        terms: json(p.terms),
        published: true,
        createdAt: now,
        updatedAt: now,
      })),
    ),

    upsert(
      "Testimonial",
      "id",
      testimonials.map((t, sortOrder) => ({
        id: t.id,
        author: t.author,
        role: t.role,
        quote: t.quote,
        rating: t.rating,
        sortOrder,
      })),
    ),

    upsert(
      "StorySection",
      "id",
      storySections.map((s, sortOrder) => ({
        id: s.id,
        title: s.title,
        paragraphs: json(s.paragraphs),
        imageUrl: s.image?.src ?? null,
        imageAlt: s.image?.alt ?? null,
        pullQuote: s.pullQuote ?? null,
        sortOrder,
      })),
    ),

    `INSERT OR IGNORE INTO "SiteSetting" (${columns({ id: 1, ...defaultSiteSettings, updatedAt: now })}) VALUES ${tuple({ id: 1, ...defaultSiteSettings, updatedAt: now })};`,

    // FAQ không có khoá tự nhiên → làm mới toàn bộ.
    `DELETE FROM "Faq";`,
    storyFaq.length
      ? `INSERT INTO "Faq" ("question", "answer", "sortOrder") VALUES\n  ${storyFaq
          .map((f, sortOrder) => tuple({ question: f.question, answer: f.answer, sortOrder }))
          .join(",\n  ")};`
      : "",
  ].filter(Boolean);
  return `-- Sinh tự động bởi scripts/build-seed-sql.ts — đừng sửa tay.\n\n${statements.join("\n\n")}\n`;
}

// Chạy trực tiếp (npm run db:seed:sql) → ghi ra dist/seed.sql
if (process.argv[1] && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1])) {
  const out = join(dirname(fileURLToPath(import.meta.url)), "..", "dist", "seed.sql");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, buildSeedSql());
  console.info(
    `✔ ${out}\n  ${menuCategories.length} danh mục, ${menuItems.length} món, ${branches.length} cơ sở, ` +
      `${promotions.length} ưu đãi, ${testimonials.length} đánh giá, ${storySections.length} mục câu chuyện, ${storyFaq.length} FAQ`,
  );
}
