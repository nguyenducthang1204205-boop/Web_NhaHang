"use client";

import { Phone, RotateCcw } from "lucide-react";
import { useEffect } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { useContactInfo } from "@/features/settings/contact-provider";

/**
 * Hiển thị khi không tải được dữ liệu (vd. API tạm ngưng) — khách vẫn có lối thoát: thử lại hoặc gọi hotline.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const contact = useContactInfo();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-page flex min-h-[80svh] flex-col items-center justify-center pt-32 pb-24 text-center">
      <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
        Xin lỗi quý khách
      </p>
      <h1 className="mt-5 font-display text-display-md">Bếp đang bận một chút</h1>
      <p className="mt-4 max-w-md text-muted">
        Chúng tôi chưa tải được nội dung. Vui lòng thử lại sau giây lát, hoặc gọi hotline để được
        đặt bàn ngay.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button onClick={reset}>
          <RotateCcw className="size-4" aria-hidden />
          Thử lại
        </Button>
        <ButtonLink href={contact.hotlineHref} variant="outline">
          <Phone className="size-4" aria-hidden />
          {contact.hotline}
        </ButtonLink>
      </div>
    </section>
  );
}
