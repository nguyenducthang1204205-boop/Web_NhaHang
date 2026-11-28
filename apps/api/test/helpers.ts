import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import Database from "better-sqlite3";

import { buildSeedSql } from "../scripts/build-seed-sql.js";
import { createApp } from "../src/app.js";
import type { Bindings } from "../src/env.js";
import type { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaClient as NodePrismaClient } from "../src/generated/prisma-node/client.js";

export const E2E_ADMIN_API_KEY = "e2e-admin-key-0123456789abcdef";

const root = join(import.meta.dirname, "..");

/** R2 giả lập trong bộ nhớ — đủ cho put/get mà API dùng. */
function memoryBucket(): R2Bucket {
  const store = new Map<string, { bytes: Uint8Array; contentType?: string }>();
  return {
    async put(key: string, value: Uint8Array, options?: R2PutOptions) {
      const meta = options?.httpMetadata as R2HTTPMetadata | undefined;
      store.set(key, { bytes: value, contentType: meta?.contentType });
      return null;
    },
    async get(key: string) {
      const item = store.get(key);
      if (!item) return null;
      return {
        body: new Blob([item.bytes]).stream(),
        httpMetadata: { contentType: item.contentType },
        httpEtag: `"${key}"`,
      };
    },
  } as unknown as R2Bucket;
}

/**
 * Tạo API sạch cho một file test: SQLite tạm → chạy ĐÚNG các file migration D1 + seed.sql
 * (giống hệt thứ được đẩy lên Cloudflare), Prisma client Node, R2 giả lập.
 */
export function createTestApi(overrides: Partial<Bindings> = {}) {
  const dir = mkdtempSync(join(tmpdir(), "668-e2e-"));
  const file = join(dir, "e2e.db");
  const db = new Database(file);
  const migrationsDir = join(root, "migrations");
  for (const name of readdirSync(migrationsDir).sort()) {
    db.exec(readFileSync(join(migrationsDir, name), "utf8"));
  }
  db.exec(buildSeedSql());
  db.close();

  const prisma = new NodePrismaClient({
    adapter: new PrismaBetterSqlite3({ url: `file:${file}` }),
  }) as unknown as PrismaClient;

  const env: Bindings = {
    DB: {} as D1Database,
    UPLOADS: memoryBucket(),
    WEB_ORIGIN: "http://localhost:3000",
    ADMIN_API_KEY: E2E_ADMIN_API_KEY,
    NOTIFY_WEBHOOK_URL: "",
    ...overrides,
  };
  const app = createApp({ getPrisma: () => prisma });

  interface Options {
    body?: unknown;
    form?: FormData;
    /** Body thô (gửi nguyên văn). */
    raw?: string;
    headers?: Record<string, string>;
  }

  /** Gọi API như client thật; trả status, JSON body và headers. */
  async function call(method: string, path: string, options: Options = {}) {
    const headers = new Headers(options.headers);
    let body: BodyInit | undefined;
    if (options.form) body = options.form;
    else if (options.raw !== undefined) body = options.raw;
    else if (options.body !== undefined) {
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(options.body);
    }
    const res = await app.request(path, { method, headers, body }, env);
    const text = await res.text();
    let json: unknown = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = text;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { status: res.status, body: json as any, headers: res.headers };
  }

  return {
    call,
    async close() {
      await prisma.$disconnect();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

export const tomorrow = () => {
  const d = new Date(Date.now() + 36 * 3600 * 1000); // +36h: chắc chắn là "ngày mai" theo giờ VN
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(d);
};
