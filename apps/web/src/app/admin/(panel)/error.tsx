"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Lỗi khi tải dữ liệu quản trị (API tắt, sai khoá…) — hiện rõ nguyên nhân để xử lý. */
export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-card border border-danger/30 bg-surface p-8 text-center">
      <TriangleAlert className="mx-auto size-10 text-danger" aria-hidden />
      <h1 className="mt-4 font-display text-3xl">Không tải được dữ liệu</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{error.message}</p>
      <Button className="mt-6" onClick={reset}>
        <RotateCcw className="size-4" aria-hidden />
        Thử lại
      </Button>
    </div>
  );
}
