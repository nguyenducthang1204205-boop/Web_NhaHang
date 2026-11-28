/**
 * Hợp đồng REST API (v1). Web và các client khác (app mobile, trang quản trị…) dựa vào đây.
 */
import type { ContactTopic } from "./contact.js";
import type { FaqItem, MenuCategory, MenuItem, StorySection } from "./domain.js";
import type { ReservationStatus } from "./reservation.js";

export const API_PREFIX = "/api/v1";

/** Định dạng lỗi thống nhất của toàn bộ API. */
export interface ApiErrorBody {
  statusCode: number;
  message: string;
  /** Lỗi theo từng trường: { phone: "Số điện thoại chưa đúng định dạng" } */
  errors?: Record<string, string>;
}

export interface MenuResponse {
  categories: MenuCategory[];
  items: MenuItem[];
}

export interface StoryResponse {
  sections: StorySection[];
  faq: FaqItem[];
}

export interface CreateReservationResponse {
  code: string;
  status: ReservationStatus;
}

export interface CreateContactResponse {
  id: string;
}

/** Bản ghi đặt bàn (dành cho quản trị). */
export interface ReservationRecord {
  id: string;
  code: string;
  branchId: string;
  branchName: string;
  guests: number;
  date: string;
  time: string;
  name: string;
  phone: string;
  promotion: string;
  note: string;
  /** Kênh khách đến website ("" = không rõ — đơn trước khi có thống kê) */
  source: string;
  status: ReservationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ContactRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  topic: ContactTopic;
  message: string;
  handled: boolean;
  createdAt: string;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
