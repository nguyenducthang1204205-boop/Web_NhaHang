import {
  defaultSiteSettings,
  formatPhone,
  toLocalPhone,
  zaloLink,
  type ReservationRecord,
} from "@nha-hang-668/shared";
import type { Context } from "hono";

import type { AppEnv } from "../env.js";

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

/** Chặn chèn HTML/mã độc từ dữ liệu khách nhập (tên, ghi chú…). */
export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] ?? ch,
  );

/** "2026-11-30" → "30/11/2026" */
const viDate = (iso: string) => iso.split("-").reverse().join("/");

export interface ReservationEmail {
  subject: string;
  html: string;
  text: string;
}

/** Nội dung email báo đơn mới — tách riêng để test. */
export function buildReservationEmail(
  r: ReservationRecord,
  links: { admin: string; /** Gốc URL của API, ví dụ https://api…workers.dev */ api: string },
): ReservationEmail {
  const adminUrl = links.admin;
  // Ứng dụng Gmail chặn link tel: → trỏ về trang /goi/<số> của API (link https), trang đó mở màn hình gọi.
  const callUrl = `${links.api}/goi/${toLocalPhone(r.phone)}`;
  const when = `${r.time} ngày ${viDate(r.date)}`;
  const rows: Array<[string, string]> = [
    ["Mã đơn", r.code],
    ["Khách", r.name],
    ["Số điện thoại", formatPhone(r.phone)],
    ["Số khách", `${r.guests} người`],
    ["Thời gian", when],
    ["Cơ sở", r.branchName],
    ...(r.promotion ? ([["Ưu đãi", r.promotion]] as Array<[string, string]>) : []),
    ...(r.note ? ([["Ghi chú", r.note]] as Array<[string, string]>) : []),
  ];

  const html = `<!doctype html>
<html lang="vi"><body style="margin:0;background:#fbe6cc;font-family:Arial,Helvetica,sans-serif;color:#1a1410">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
  <div style="background:#ffffff;border-radius:16px;border:1px solid #e6d3bb;overflow:hidden">
    <div style="background:#e8551e;padding:20px 24px">
      <p style="margin:0;font-size:13px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#1a1410">Nhà Hàng 668</p>
      <h1 style="margin:6px 0 0;font-size:22px;color:#1a1410">Có đơn đặt bàn mới</h1>
    </div>
    <div style="padding:20px 24px">
      <p style="margin:0 0 16px;font-size:16px"><strong>${escapeHtml(r.name)}</strong> đặt bàn <strong>${r.guests} khách</strong> lúc <strong>${escapeHtml(when)}</strong>.</p>
      <table role="presentation" style="width:100%;border-collapse:collapse;font-size:15px">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:8px 0;border-top:1px solid #f0e4d4;color:#5a4a3c;width:120px;vertical-align:top">${k}</td><td style="padding:8px 0;border-top:1px solid #f0e4d4;white-space:pre-line">${escapeHtml(v)}</td></tr>`,
          )
          .join("\n        ")}
      </table>
      <p style="margin:20px 0 0">
        <a href="${escapeHtml(callUrl)}" style="display:inline-block;background:#b83f10;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:10px;margin:0 8px 8px 0">Gọi khách ${escapeHtml(formatPhone(r.phone))}</a>
        <a href="${escapeHtml(zaloLink(r.phone))}" style="display:inline-block;background:#0068ff;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:10px;margin:0 8px 8px 0">Nhắn Zalo</a>
        <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#1a1410;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:10px;margin:0 0 8px">Xác nhận đơn</a>
      </p>
      <p style="margin:4px 0 0;font-size:12px;color:#5a4a3c">Trên máy tính: bấm “Nhắn Zalo” hoặc gọi số ${escapeHtml(formatPhone(r.phone))} bằng điện thoại.</p>
    </div>
  </div>
  <p style="margin:16px 0 0;font-size:12px;color:#5a4a3c;text-align:center">Email tự động từ website. Đổi email nhận thông báo tại Trang quản trị → Liên hệ &amp; MXH.</p>
</div>
</body></html>`;

  const text = [
    "CÓ ĐƠN ĐẶT BÀN MỚI — Nhà Hàng 668",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    `Gọi khách: ${callUrl}`,
    `Nhắn Zalo: ${zaloLink(r.phone)}`,
    `Xác nhận đơn: ${adminUrl}`,
  ].join("\n");

  return {
    subject: `Đơn đặt bàn mới ${r.code} — ${r.guests} khách, ${when}`,
    html,
    text,
  };
}

/**
 * Gửi email báo đơn mới tới email của quán (Trang quản trị → Liên hệ & MXH) qua Brevo.
 * "Bắn rồi quên" bằng waitUntil: email lỗi chỉ ghi log, không làm hỏng đơn của khách.
 * Chưa có BREVO_API_KEY hoặc email vẫn là email mẫu → bỏ qua.
 */
export function emailNewReservation(c: Context<AppEnv>, record: ReservationRecord): void {
  const { BREVO_API_KEY: apiKey, NOTIFY_EMAIL_FROM: from, WEB_ORIGIN } = c.var.config;
  if (!apiKey) return;
  const prisma = c.var.prisma;
  const apiOrigin = new URL(c.req.url).origin;

  const task = (async () => {
    const settings = await prisma.siteSetting.findUnique({ where: { id: 1 } });
    const to = settings?.email?.trim();
    if (!to || to === defaultSiteSettings.email) {
      console.warn("Bỏ qua email báo đơn: chưa đặt email thật ở Trang quản trị → Liên hệ & MXH");
      return;
    }
    const adminUrl = `${WEB_ORIGIN[0] ?? ""}/admin/dat-ban?trangthai=pending`;
    const mail = buildReservationEmail(record, { admin: adminUrl, api: apiOrigin });
    const res = await fetch(BREVO_URL, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Website Nhà Hàng 668", email: from ?? to },
        to: [{ email: to, name: "Nhà Hàng 668" }],
        subject: mail.subject,
        htmlContent: mail.html,
        textContent: mail.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(
        `Gửi email báo đơn ${record.code} thất bại: HTTP ${res.status} ${await res.text()}`,
      );
    }
  })().catch((error: unknown) =>
    console.error(`Gửi email báo đơn ${record.code} thất bại: ${String(error)}`),
  );

  try {
    c.executionCtx.waitUntil(task);
  } catch {
    // Ngoài Workers (test) không có ExecutionContext — promise vẫn tự chạy.
  }
}
