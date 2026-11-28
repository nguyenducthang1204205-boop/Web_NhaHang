import { randomInt } from "node:crypto";

import {
  addDaysToISODate,
  nowInVietnam,
  reservationSchema,
  reservationStatuses,
  reservationStatusUpdateSchema,
  type CreateReservationResponse,
  type Paginated,
  type ReservationPayload,
  type ReservationRecord,
  type ReservationStatus,
  type ReservationSummary,
} from "@nha-hang-668/shared";
import { Hono } from "hono";
import { z } from "zod";

import type { AppEnv } from "../../env.js";
import type { PrismaClient, Reservation as ReservationRow } from "../../generated/prisma/client.js";
import { fieldError, isUniqueViolation, notFound } from "../../lib/errors.js";
import { paginationQuery } from "../../lib/json.js";
import { adminOnly, rateLimit } from "../../lib/middleware.js";
import { emailNewReservation } from "../../lib/email.js";
import { notify } from "../../lib/notify.js";
import { readJson, readQuery } from "../../lib/validation.js";

import { checkReservationTime } from "./reservation-rules.js";

/** Bỏ các ký tự dễ nhầm (0/O, 1/I) để khách đọc mã qua điện thoại không sai. */
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const generateCode = () =>
  `668-${Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("")}`;

type RowWithBranch = ReservationRow & { branch: { name: string } };
export const withBranch = { branch: { select: { name: true } } } as const;

export const toRecord = (row: RowWithBranch): ReservationRecord => ({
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
  source: row.source,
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
      data: { ...input, source: input.source ?? "", code: generateCode() },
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
  /** Tìm theo tên, số điện thoại hoặc mã đơn */
  q: z.string().trim().max(80).optional(),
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
    const record = toRecord(row);
    notify(c, "reservation.created", record);
    emailNewReservation(c, record);
    return c.json<CreateReservationResponse>({ code: row.code, status: "pending" }, 201);
  })

  /* ------------------------------- Quản trị ------------------------------- */

  /** [Quản trị] Số đơn theo trạng thái + đơn hôm nay + đơn 7 ngày gần nhất. */
  .get("/admin/reservations/summary", adminOnly, async (c) => {
    const prisma = c.var.prisma;
    const today = nowInVietnam().date;
    const weekStart = new Date(`${addDaysToISODate(today, -6)}T00:00:00+07:00`);
    const [byStatus, todayRows, week] = await Promise.all([
      prisma.reservation.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.reservation.findMany({
        where: { date: today, status: { not: "cancelled" } },
        select: { guests: true, status: true },
      }),
      prisma.reservation.findMany({
        where: { createdAt: { gte: weekStart } },
        select: { status: true },
      }),
    ]);
    const count = (s: ReservationStatus) => byStatus.find((r) => r.status === s)?._count._all ?? 0;
    const summary: ReservationSummary = {
      pending: count("pending"),
      confirmed: count("confirmed"),
      completed: count("completed"),
      cancelled: count("cancelled"),
      total: byStatus.reduce((a, r) => a + r._count._all, 0),
      todayBookings: todayRows.length,
      todayConfirmedGuests: todayRows
        .filter((r) => r.status === "confirmed" || r.status === "completed")
        .reduce((a, r) => a + r.guests, 0),
      weekBookings: week.length,
      weekCompleted: week.filter((r) => r.status === "completed").length,
      weekCancelled: week.filter((r) => r.status === "cancelled").length,
    };
    return c.json(summary);
  })

  .get("/reservations", adminOnly, async (c) => {
    const query = readQuery(c, listQuerySchema);
    const prisma = c.var.prisma;
    const q = query.q;
    const digits = q?.replace(/\D/g, "") ?? "";
    const where = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.date ? { date: query.date } : {}),
      ...(query.branchId ? { branchId: query.branchId } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { code: { contains: q.toUpperCase() } },
              ...(digits.length >= 3 ? [{ phone: { contains: digits } }] : []),
            ],
          }
        : {}),
    };
    // Đơn sắp tới (chờ / đã xác nhận): ngày gần nhất trước. Còn lại: mới nhất trước.
    const upcoming = query.status === "pending" || query.status === "confirmed";
    const [rows, total] = await prisma.$transaction([
      prisma.reservation.findMany({
        where,
        include: withBranch,
        orderBy: upcoming
          ? [{ date: "asc" }, { time: "asc" }]
          : [{ date: "desc" }, { time: "desc" }],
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
