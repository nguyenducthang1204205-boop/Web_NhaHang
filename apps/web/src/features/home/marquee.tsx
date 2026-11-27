const items = [
  "Tôm sông tươi mỗi sáng",
  "Gạch tôm phi thủ công",
  "Nước dùng ninh 12 giờ",
  "Không phẩm màu",
  "Phòng VIP riêng tư",
  "Tiệc công ty 20 – 300 khách",
];

function Star() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0 text-brand" fill="currentColor" aria-hidden>
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
    </svg>
  );
}

/** Dải băng đen chéo nhẹ, chữ biển hiệu chạy ngang — nối hero cam với phần nội dung. */
export function Marquee() {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-10 pr-10">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-10">
          <span className="font-display text-3xl whitespace-nowrap uppercase md:text-4xl">
            {item}
          </span>
          <Star />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="relative z-10 -mt-6 overflow-hidden py-6">
      <div className="-mx-8 -rotate-[1.5deg] border-y-4 border-night-950 bg-night-950 py-5 text-rice-50">
        <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
          {row()}
          {row(true)}
        </div>
      </div>
    </div>
  );
}
