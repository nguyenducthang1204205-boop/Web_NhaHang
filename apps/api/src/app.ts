import { API_PREFIX } from "@nha-hang-668/shared";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";

import { parseConfig, type AppEnv, type Bindings } from "./env.js";
import type { PrismaClient } from "./generated/prisma/client.js";
import { handleError, handleNotFound } from "./lib/errors.js";
import { ADMIN_API_KEY_HEADER } from "./lib/middleware.js";
import { analyticsRoutes } from "./modules/analytics.js";
import { branchRoutes } from "./modules/branches.js";
import { callRoutes } from "./modules/call.js";
import { contactRoutes } from "./modules/contacts.js";
import { contentRoutes } from "./modules/content.js";
import { healthRoutes } from "./modules/health.js";
import { menuRoutes } from "./modules/menu.js";
import { promotionRoutes } from "./modules/promotions.js";
import { reservationRoutes } from "./modules/reservations/reservations.js";
import { mediaRoutes, uploadRoutes } from "./modules/uploads.js";

export interface AppDeps {
  /** Tạo Prisma client cho mỗi request (Worker: D1; test: SQLite file). */
  getPrisma: (env: Bindings) => PrismaClient;
}

/**
 * Ghép toàn bộ API. Tách khỏi entry của Worker (index.ts) để test e2e chạy đúng y hệt
 * môi trường thật (prefix, validate, lỗi, CORS…) mà không cần Cloudflare.
 */
export function createApp({ getPrisma }: AppDeps) {
  const app = new Hono<AppEnv>();

  app.use("*", async (c, next) => {
    c.set("config", parseConfig(c.env));
    c.set("prisma", getPrisma(c.env));
    await next();
  });

  /* Ảnh tải lên: /uploads/<tên-file> — header riêng (cho phép web nhúng ảnh từ domain khác). */
  app.route("/", mediaRoutes);
  /* Trang gọi điện cho nút "Gọi khách" trong email: /goi/<số>. */
  app.route("/", callRoutes);

  /* Mọi endpoint nằm dưới /api/v1/... — đổi API không tương thích thì thêm v2, client cũ vẫn chạy. */
  const api = new Hono<AppEnv>();
  api.use("*", secureHeaders());
  api.use(
    "*",
    cors({
      origin: (origin, c) =>
        (c.var as AppEnv["Variables"]).config.WEB_ORIGIN.includes(origin) ? origin : null,
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowHeaders: ["Content-Type", ADMIN_API_KEY_HEADER],
      maxAge: 86_400,
    }),
  );
  api
    .route("/", menuRoutes)
    .route("/", branchRoutes)
    .route("/", promotionRoutes)
    .route("/", contentRoutes)
    .route("/", reservationRoutes)
    .route("/", contactRoutes)
    .route("/", uploadRoutes)
    .route("/", analyticsRoutes)
    .route("/", healthRoutes);
  app.route(API_PREFIX, api);

  app.notFound(handleNotFound);
  app.onError(handleError);
  return app;
}
