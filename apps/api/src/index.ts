/**
 * Entry của Cloudflare Worker — REST API Nhà Hàng 668 (Hono + Prisma + D1 + R2).
 * Cấu hình binding: wrangler.jsonc.
 */
import { PrismaD1 } from "@prisma/adapter-d1";

import { createApp } from "./app.js";
import { PrismaClient } from "./generated/prisma/client.js";

// Mỗi request một Prisma client (khuyến nghị cho D1 trên Workers — không giữ I/O giữa các request).
const app = createApp({
  getPrisma: (env) => new PrismaClient({ adapter: new PrismaD1(env.DB) }),
});

export default app;
