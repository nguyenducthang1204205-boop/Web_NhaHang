import { z } from "zod";

import { vnPhone } from "./validation.js";

export const contactTopics = {
  feedback: "Góp ý dịch vụ",
  event: "Đặt tiệc / sự kiện",
  partnership: "Hợp tác nhà cung cấp",
  career: "Tuyển dụng",
  other: "Khác",
} as const;

export type ContactTopic = keyof typeof contactTopics;

const topicKeys = Object.keys(contactTopics) as [ContactTopic, ...ContactTopic[]];

export const contactSchema = z.object({
  name: z
    .string({ error: "Vui lòng nhập họ tên" })
    .trim()
    .min(2, "Vui lòng nhập họ tên")
    .max(80, "Tên quá dài"),
  phone: vnPhone,
  email: z.union([z.literal(""), z.email("Email chưa đúng định dạng")]).default(""),
  topic: z.enum(topicKeys, { error: "Vui lòng chọn chủ đề" }),
  message: z
    .string({ error: "Vui lòng nhập nội dung" })
    .trim()
    .min(10, "Nội dung tối thiểu 10 ký tự")
    .max(2000, "Tối đa 2000 ký tự"),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactPayload = z.output<typeof contactSchema>;
