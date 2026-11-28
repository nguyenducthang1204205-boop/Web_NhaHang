import {
  trafficSourceLabels,
  type Paginated,
  type ReservationRecord,
  type TrafficSource,
} from "@nha-hang-668/shared";

import {
  formatTimeVn,
  reservationStatusMeta,
  todayInVietnam,
} from "@/features/admin/reservation-status";
import { reservationApiQuery, type ReservationFilters } from "@/features/admin/reservation-query";
import { adminApi } from "@/lib/admin/api";
import { isAuthenticated } from "@/lib/admin/session";

const PAGE_SIZE = 100;
const MAX_PAGES = 50; // tối đa 5.000 đơn mỗi file

/** Ô CSV an toàn: bọc ngoặc kép, chặn công thức Excel (=, +, -, @) chèn từ dữ liệu khách nhập. */
function cell(value: string | number) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

/** Tải danh sách đơn (theo bộ lọc đang xem) thành file CSV mở được bằng Excel. */
export async function GET(request: Request) {
  if (!(await isAuthenticated())) {
    return Response.redirect(new URL("/admin/login", request.url), 303);
  }

  const filters = Object.fromEntries(new URL(request.url).searchParams) as ReservationFilters;
  const rows: ReservationRecord[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const result = await adminApi.get<Paginated<ReservationRecord>>(
      `/reservations?${reservationApiQuery(filters, page, PAGE_SIZE)}`,
    );
    if (!result.ok) return new Response(result.message, { status: 502 });
    rows.push(...result.data.data);
    if (rows.length >= result.data.total || result.data.data.length < PAGE_SIZE) break;
  }

  const header = [
    "Mã đơn",
    "Ngày đến",
    "Giờ",
    "Tên khách",
    "Số điện thoại",
    "Số khách",
    "Cơ sở",
    "Ưu đãi",
    "Ghi chú",
    "Trạng thái",
    "Nguồn khách",
    "Gửi lúc",
  ];
  const lines = rows.map((r) =>
    [
      r.code,
      r.date.split("-").reverse().join("/"),
      r.time,
      r.name,
      r.phone,
      r.guests,
      r.branchName,
      r.promotion,
      r.note,
      reservationStatusMeta[r.status].label,
      trafficSourceLabels[r.source as TrafficSource]?.name ?? "",
      formatTimeVn(r.createdAt),
    ]
      .map(cell)
      .join(","),
  );
  // BOM UTF-8 để Excel hiển thị đúng tiếng Việt.
  const csv = `﻿${[header.map(cell).join(","), ...lines].join("\r\n")}\r\n`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dat-ban-${todayInVietnam()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
