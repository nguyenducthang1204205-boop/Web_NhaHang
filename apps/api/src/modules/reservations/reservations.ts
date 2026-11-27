import { randomInt } from "node:crypto";

import {
  reservationSchema,
  reservationStatuses,
  reservationStatusUpdateSchema,
  type CreateReservationResponse,
  type Paginated,
  type ReservationPayload,
  type ReservationRecord,
  type ReservationStatus,
} from "@nha-hang-668/shared";
import { Hono } from "hono";
import { z } from "zod";

import type { AppEnv } from "../../env.js";
import type { PrismaClient, Reservation as ReservationRow } from "../../generated/prisma/client.js";
import { fieldError, isUniqueViolation, notFound } from "../../lib/errors.js";
import { paginationQuery } from "../../lib/json.js";
import { adminOnly, rateLimit } from "../../lib/middleware.js";
import { notify } from "../../lib/notify.js";
import { readJson, readQuery } from "../../lib/validation.js";

import { checkReservationTime } from "./reservation-rules.js";

/** Bỏ các ký tự dễ nhầm (0/O, 1/I) để khách đọc mã qua điện thoại không sai. */
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const generateCode = () =>
  `668-${Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("")}`;

type RowWithBranch = ReservationRow & { branch: { name: string } };
const withBranch = { branch: { select: { name: true } } } as const;

const toRecord = (row: RowWithBranch): ReservationRecord => ({
  id: row.id,
  code: row.code,
  branchId: row.branchId,
  branchName: row.branch.name,
  guests: row.guests,
  date: row.date,
  time: row.time,
  name: row.name,
  phone: row.phone,
  promotion: row.promotion,
  note: row.note,
  status: (reservationStatuses as readonly string[]).includes(row.status)
    ? (row.status as ReservationStatus)
    : "pending",
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

/** Thử lại khi trùng mã (xác suất cực thấp: 32^6 ≈ 1 tỷ tổ hợp). */
async function insertWithUniqueCode(
  prisma: PrismaClient,
  input: ReservationPayload,
  attempt = 1,
): Promise<RowWithBranch> {
  try {
    return await prisma.reservation.create({
      data: { ...input, code: generateCode() },
      include: withBranch,
    });
  } catch (error) {
    if (isUniqueViolation(error) && attempt < 5) {
      return insertWithUniqueCode(prisma, input, attempt + 1);
    }
    throw error;
  }
}

const listQuerySchema = z.object({
  status: z.enum(reservationStatuses).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  branchId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(paginationQuery.page),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(paginationQuery.maxPageSize)
    .default(paginationQuery.pageSize),
});

export const reservationRoutes = new Hono<AppEnv>()
  /** Khách đặt bàn — chống spam: tối đa 5 đơn / phút / IP (RESERVATION_LIMITER) */
  .post("/reservations", rateLimit("RESERVATION_LIMITER"), async (c) => {
    const input = await readJson(c, reservationSchema);
    const prisma = c.var.prisma;

    const branch = await prisma.branch.findUnique({ where: { id: input.branchId } });
    if (!branch || !branch.published) throw fieldError("branchId", "Cơ sở không tồn tại");
    if (branch.status === "coming-soon") {
      throw fieldError("branchId", "Cơ sở này sắp khai trương, vui lòng chọn cơ sở khác");
    }

    const violation = checkReservationTime(input);
    if (violation) throw fieldError(violation.field, violation.message);

    const row = await insertWithUniqueCode(prisma, input);
    notify(c, "reservation.created", toRecord(row));
    return c.json<CreateReservationResponse>({ code: row.code, status: "pending" }, 201);
  })

  /* ------------------------------- Quản trị ------------------------------- */

  .get("/reservations", adminOnly, async (c) => {
    const query = readQuery(c, listQuerySchema);
    const prisma = c.var.prisma;
    const where = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.date ? { date: query.date } : {}),
      ...(query.branchId ? { branchId: query.branchId } : {}),
    };
    const [rows, total] = await prisma.$transaction([
      prisma.reservation.findMany({
        where,
        include: withBranch,
        orderBy: [{ date: "asc" }, { time: "asc" }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      prisma.reservation.count({ where }),
    ]);
    return c.json<Paginated<ReservationRecord>>({
      data: rows.map(toRecord),
      total,
      page: query.page,
      pageSize: query.pageSize,
    });
  })

  .get("/reservations/:code", adminOnly, async (c) => {
    const row = await c.var.prisma.reservation.findUnique({
      where: { code: c.req.param("code") },
      include: withBranch,
    });
    if (!row) throw notFound("Không tìm thấy đơn đặt bàn");
    return c.json(toRecord(row));
  })

  .patch("/reservations/:code/status", adminOnly, async (c) => {
    const code = c.req.param("code");
    const { status } = await readJson(c, reservationStatusUpdateSchema);
    const prisma = c.var.prisma;
    if (!(await prisma.reservation.count({ where: { code } }))) {
      throw notFound("Không tìm thấy đơn đặt bàn");
    }
    const row = await prisma.reservation.update({
      where: { code },
      data: { status },
      include: withBranch,
    });
    return c.json(toRecord(row));
  });
