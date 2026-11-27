import {
  contactSchema,
  contactTopics,
  type ContactRecord,
  type ContactTopic,
  type CreateContactResponse,
  type Paginated,
} from "@nha-hang-668/shared";
import { Hono } from "hono";
import { z } from "zod";

import type { AppEnv } from "../env.js";
import type { ContactMessage } from "../generated/prisma/client.js";
import { notFound } from "../lib/errors.js";
import { paginationQuery } from "../lib/json.js";
import { adminOnly, rateLimit } from "../lib/middleware.js";
import { notify } from "../lib/notify.js";
import { readJson, readQuery } from "../lib/validation.js";

const toRecord = (row: ContactMessage): ContactRecord => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  email: row.email,
  topic: (row.topic in contactTopics ? row.topic : "other") as ContactTopic,
  message: row.message,
  handled: row.handled,
  createdAt: row.createdAt.toISOString(),
});

const listQuerySchema = z.object({
  handled: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  page: z.coerce.number().int().min(1).default(paginationQuery.page),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(paginationQuery.maxPageSize)
    .default(paginationQuery.pageSize),
});

const handledSchema = z.object({ handled: z.boolean() });

export const contactRoutes = new Hono<AppEnv>()
  /** Khách gửi liên hệ / góp ý — tối đa 3 lần / phút / IP (CONTACT_LIMITER) */
  .post("/contacts", rateLimit("CONTACT_LIMITER"), async (c) => {
    const input = await readJson(c, contactSchema);
    const row = await c.var.prisma.contactMessage.create({ data: input });
    notify(c, "contact.created", toRecord(row));
    return c.json<CreateContactResponse>({ id: row.id }, 201);
  })

  /* ------------------------------- Quản trị ------------------------------- */

  .get("/contacts", adminOnly, async (c) => {
    const query = readQuery(c, listQuerySchema);
    const prisma = c.var.prisma;
    const where = query.handled === undefined ? {} : { handled: query.handled };
    const [rows, total] = await prisma.$transaction([
      prisma.contactMessage.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      prisma.contactMessage.count({ where }),
    ]);
    return c.json<Paginated<ContactRecord>>({
      data: rows.map(toRecord),
      total,
      page: query.page,
      pageSize: query.pageSize,
    });
  })

  .patch("/contacts/:id/handled", adminOnly, async (c) => {
    const id = c.req.param("id");
    const { handled } = await readJson(c, handledSchema);
    const prisma = c.var.prisma;
    if (!(await prisma.contactMessage.count({ where: { id } }))) {
      throw notFound("Không tìm thấy liên hệ");
    }
    return c.json(
      toRecord(await prisma.contactMessage.update({ where: { id }, data: { handled } })),
    );
  });
