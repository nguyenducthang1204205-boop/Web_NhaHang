import type { Context } from "hono";

import type { AppEnv } from "../env.js";

export type NotificationEvent = "reservation.created" | "contact.created";

/**
 * Gửi thông báo ra hệ thống ngoài (webhook: Google Sheets, Slack, Zalo OA qua n8n…).
 * "Fire-and-forget": dữ liệu đã lưu DB, nên webhook lỗi chỉ ghi log, không làm hỏng request của khách.
 * Trên Workers phải giao cho `waitUntil`, nếu không lệnh gửi bị huỷ ngay khi trả response.
 */
export function notify(c: Context<AppEnv>, event: NotificationEvent, payload: unknown): void {
  const url = c.var.config.NOTIFY_WEBHOOK_URL;
  if (!url) {
    console.info(`[${event}] ${JSON.stringify(payload)}`);
    return;
  }

  const task = fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, payload, sentAt: new Date().toISOString() }),
    signal: AbortSignal.timeout(8000),
  })
    .then((res) => {
      if (!res.ok) console.warn(`Webhook ${event} trả về HTTP ${res.status}`);
    })
    .catch((error: unknown) => console.error(`Webhook ${event} thất bại: ${String(error)}`));

  try {
    c.executionCtx.waitUntil(task);
  } catch {
    // Ngoài Workers (test) không có ExecutionContext — promise vẫn tự chạy.
  }
}
