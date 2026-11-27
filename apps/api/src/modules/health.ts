import { Hono } from "hono";

import type { AppEnv } from "../env.js";
import { HttpError } from "../lib/errors.js";

/** Dùng cho uptime monitor: kiểm tra API & database (D1) còn sống. */
export const healthRoutes = new Hono<AppEnv>().get("/health", async (c) => {
  try {
    await c.var.prisma.$queryRaw`SELECT 1`;
  } catch {
    throw new HttpError(503, "Database không phản hồi");
  }
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});
