"use client";

import { createContext, use, type ReactNode } from "react";

import { toContactInfo, type ContactInfo } from "@/lib/contact";

const fallback = toContactInfo();
const ContactContext = createContext<ContactInfo>(fallback);

/** Đưa thông tin liên hệ (lấy từ API ở layout) xuống các Client Component. */
export function ContactProvider({ value, children }: { value: ContactInfo; children: ReactNode }) {
  return <ContactContext value={value}>{children}</ContactContext>;
}

/** Hotline, email, Zalo, mạng xã hội… — dùng trong Client Component. */
export function useContactInfo() {
  return use(ContactContext);
}
