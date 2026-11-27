import "dotenv/config";

import { defineConfig } from "prisma/config";

/**
 * Prisma CLI chỉ dùng ở máy dev:
 * - `prisma generate`  → sinh client (chạy cả trên Cloudflare build, không cần database).
 * - `prisma migrate dev` → tạo migration mới trên file SQLite cục bộ (prisma/dev.db),
 *   sau đó `scripts/sync-d1-migrations.mjs` chép sang thư mục `migrations/` cho D1.
 * Database thật là Cloudflare D1 — xem README.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Không dùng env() vì nó báo lỗi khi biến thiếu (build trên Cloudflare không có DATABASE_URL).
    url: process.env.DATABASE_URL || "file:./prisma/dev.db",
  },
});
