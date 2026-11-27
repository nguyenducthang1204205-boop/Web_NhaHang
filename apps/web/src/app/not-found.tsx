import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[80svh] flex-col items-center justify-center pt-32 pb-24 text-center">
      <p
        aria-hidden
        className="font-display text-[10rem] leading-none text-transparent [-webkit-text-stroke:1px_var(--color-gold-400)] md:text-[14rem]"
      >
        404
      </p>
      <h1 className="mt-6 font-display text-display-md">Món này chưa có trong thực đơn</h1>
      <p className="mt-4 max-w-md text-muted">
        Trang bạn tìm không tồn tại hoặc đã được di chuyển. Quay lại trang chủ để tiếp tục khám phá
        nhé.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/">Về trang chủ</ButtonLink>
        <ButtonLink href="/thuc-don" variant="outline">
          Xem thực đơn
        </ButtonLink>
      </div>
    </section>
  );
}
