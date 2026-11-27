/**
 * Chép migration của Prisma (prisma/migrations/<thời-gian>_<tên>/migration.sql)
 * sang định dạng D1 mà Wrangler dùng (migrations/0001_<tên>.sql).
 *
 * Wrangler ghi nhớ migration đã chạy theo TÊN FILE, nên file đã có không bao giờ bị đổi tên/ghi đè.
 * Chạy tự động sau `npm run db:migrate`.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const prismaDir = join(root, "prisma", "migrations");
const d1Dir = join(root, "migrations");
mkdirSync(d1Dir, { recursive: true });

const existing = readdirSync(d1Dir).filter((f) => /^\d{4}_.+\.sql$/.test(f));
// Ghi chú nguồn ở dòng đầu mỗi file D1 → biết migration Prisma nào đã được chép.
const synced = new Set(
  existing.map((f) => readFileSync(join(d1Dir, f), "utf8").match(/^-- prisma: (\S+)/)?.[1]),
);
let next = existing.length + 1;

const prismaMigrations = readdirSync(prismaDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(prismaDir, d.name, "migration.sql")))
  .map((d) => d.name)
  .sort();

let added = 0;
for (const name of prismaMigrations) {
  if (synced.has(name)) continue;
  const label = name.replace(/^\d+_/, "");
  const file = `${String(next++).padStart(4, "0")}_${label}.sql`;
  const sql = readFileSync(join(prismaDir, name, "migration.sql"), "utf8");
  writeFileSync(join(d1Dir, file), `-- prisma: ${name}\n${sql}`);
  console.info(`+ migrations/${file}`);
  added++;
}
console.info(added ? `✔ Đã thêm ${added} migration cho D1` : "✔ Migration D1 đã đồng bộ");
