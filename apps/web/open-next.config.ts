import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * Cấu hình OpenNext cho Cloudflare. Mặc định không bật cache ISR: trang luôn lấy dữ liệu mới
 * từ API (Worker → Worker rất nhanh), nên sửa ở trang quản trị là website cập nhật ngay.
 */
export default defineCloudflareConfig();
