import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

import {
  BeerCheers,
  Boat,
  BreezeBlock,
  Chili,
  Heron,
  Hotpot,
  Leaf,
  Lime,
  LoudspeakerTower,
  Pennant,
  RiverWaves,
  Shrimp,
  StandingFan,
  Star,
  StringLights,
  Sunburst,
} from "./hero-collage-art";
import { HeroParallax } from "./hero-parallax";
import s from "./hero.module.css";
import { getSiteImages } from "@/lib/data";

/** Toạ độ một lớp: [x, y, w] theo % khung hero. */
type Box = [x: string, y: string, w: string];

function Layer({
  d,
  m,
  delay,
  depth = 0,
  pop = true,
  className,
  style,
  children,
}: {
  /** Vị trí trên máy tính */
  d: Box;
  /** Vị trí trên điện thoại — bỏ trống thì lớp này ẩn trên điện thoại cho đỡ rối */
  m?: Box;
  /** Trễ hiệu ứng xuất hiện (giây) */
  delay?: number;
  /** Độ sâu parallax theo chuột: 0 đứng yên, càng lớn càng trôi nhiều, âm = trôi ngược chiều */
  depth?: number;
  pop?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const vars = {
    "--x": d[0],
    "--y": d[1],
    "--w": d[2],
    "--depth": depth,
    ...(m ? { "--mx": m[0], "--my": m[1], "--mw": m[2] } : {}),
    animationDelay: delay !== undefined ? `${delay}s` : undefined,
    ...style,
  } as CSSProperties;
  return (
    <div className={cn(s.layer, pop && s.pop, !m && s.desktopOnly, className)} style={vars}>
      {children}
    </div>
  );
}

/** Chữ đánh máy hiện dần từng ký tự. */
function Typed({ text, delay }: { text: string; delay: number }) {
  const vars = {
    "--w-text": `${text.length + 0.5}ch`,
    "--n": text.length,
    "--d": `${delay}s`,
  } as CSSProperties;
  return (
    <span className={s.type} style={vars}>
      {text}
    </span>
  );
}

const tape = "absolute h-[10%] border border-night-950/15 bg-rice-50/75";

/**
 * Hero "Phố Lẩu Hoài Cổ": collage cắt dán nhiều lớp chuyển động trên nền cam gạch tôm —
 * dây đèn, cò bay, loa phường, cờ "Cứ lẩu là vui", nồi lẩu bốc khói, tôm nhảy, TV đổi kênh,
 * ảnh thật dán băng keo. Phần hình là trang trí; tiêu đề cho SEO/trình đọc màn hình là h1 ẩn,
 * nút đặt bàn nằm ở header và thanh dưới điện thoại.
 */
export async function Hero() {
  const img = await getSiteImages();
  const { area, town } = siteConfig.location;

  return (
    <section aria-labelledby="hero-title" className={cn(s.section, "pt-18 lg:pt-22")}>
      <div className={s.dots} aria-hidden />
      <div className={s.paper} aria-hidden />
      {/* Dây đèn & sông trải hết bề ngang màn hình, kể cả khi khung collage hẹp hơn */}
      <div aria-hidden className={s.lights}>
        <StringLights />
      </div>
      <div aria-hidden className={s.riverBand}>
        <RiverWaves />
      </div>

      <HeroParallax className={s.stage}>
        {/* Cụm chữ thương hiệu — cũng là tiêu đề chính (h1) của trang */}
        <Layer
          depth={-1}
          d={["31.5%", "12.5%", "31%"]}
          m={["5%", "21.5%", "90%"]}
          delay={0.2}
          className="z-[4]"
        >
          <h1 id="hero-title" className={s.brand}>
            <span className={s.brandTag}>
              Nhà hàng 668 <span aria-hidden>·</span> {town}
            </span>
            <span className={s.brandLine1}>Lẩu gạch</span>
            <span className={s.brandLine2}>tôm sông</span>
            <span className="sr-only">
              {" "}
              — {siteConfig.name}, {area}
            </span>
          </h1>
        </Layer>

        {/* Nắng xoay sau nồi lẩu */}
        <Layer
          depth={1}
          d={["31%", "8%", "40%"]}
          m={["5%", "20%", "90%"]}
          pop={false}
          className={s.spin}
          style={{ aspectRatio: "1" }}
        >
          <Sunburst />
        </Layer>

        {/* Cò bay */}
        <div className="pointer-events-none absolute inset-x-0 top-[8%] h-[10%]" aria-hidden>
          <div className={cn(s.fly, "w-[16%] md:w-[8%]")}>
            <Heron />
          </div>
          <div
            className={cn(s.fly, "top-[70%] w-[10%] md:w-[5%]")}
            style={{ animationDuration: "38s", animationDelay: "-13s" }}
          >
            <Heron flapSeconds={1.1} />
          </div>
        </div>

        {/* Quạt cây */}
        <Layer depth={2} d={["1.5%", "12%", "9%"]} delay={0.25}>
          <StandingFan />
        </Layer>

        {/* Cờ đuôi nheo */}
        <Layer depth={-2} d={["63%", "9%", "21%"]} m={["50%", "9%", "46%"]} delay={0.35}>
          <div className={s.wave}>
            <Pennant />
          </div>
          <div className="absolute top-[4%] left-0 h-[105%] w-[5px] rounded-sm bg-night-950 md:h-[230%]" />
        </Layer>

        {/* Loa phường */}
        <Layer depth={2} d={["13%", "14%", "15%"]} delay={0.15}>
          <div className={s.shake}>
            <LoudspeakerTower />
          </div>
        </Layer>

        {/* Chữ đánh máy */}
        <Layer
          depth={3}
          d={["27.5%", "50%", "auto"]}
          pop={false}
          className="font-mono text-[1.4cqw] font-bold text-night-950"
        >
          <Typed text="Nóng hổi" delay={1.2} />
        </Layer>
        <Layer
          depth={-3}
          d={["58.5%", "36%", "auto"]}
          pop={false}
          className="font-mono text-[1.4cqw] font-bold text-rice-50"
        >
          <Typed text="Đúng vị quê" delay={2.6} />
        </Layer>

        {/* Hàng rào xếp */}
        <Layer depth={1} d={["0%", "52%", "10%"]} pop={false} style={{ height: "30%" }}>
          <div className="h-full border-r-8 border-night-950 bg-[repeating-linear-gradient(45deg,transparent_0_14px,var(--color-night-950)_14px_17px),repeating-linear-gradient(-45deg,transparent_0_14px,var(--color-night-950)_14px_17px)]" />
        </Layer>

        {/* Nồi lẩu + khói */}
        <Layer depth={3} d={["35%", "34%", "31%"]} m={["10%", "40%", "80%"]} delay={0.5}>
          <div
            aria-hidden
            className="absolute -top-[30%] left-[22%] flex h-[42%] w-[56%] justify-around"
          >
            <span className={s.steam} />
            <span className={s.steam} style={{ animationDelay: "1.3s" }} />
            <span className={s.steam} style={{ animationDelay: "2.6s" }} />
          </div>
          <Hotpot />
        </Layer>

        {/* Tôm nhảy khỏi nồi */}
        <Layer depth={4} d={["39%", "44%", "5%"]} m={["18%", "48%", "12%"]} pop={false}>
          <div className={s.jump}>
            <Shrimp />
          </div>
        </Layer>

        {/* TV đổi kênh */}
        <Layer depth={5} d={["57%", "52%", "22%"]} m={["44%", "67%", "52%"]} delay={0.7}>
          <div className="relative rotate-3 rounded-[18px] border-[5px] border-night-950 bg-rice-50 py-[5%] pr-[22%] pl-[5%] shadow-[10px_10px_0_var(--color-night-950)]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] border-4 border-night-950 bg-night-950">
              <Image
                src={img["hero.tv-1"].src}
                alt={img["hero.tv-1"].alt}
                fill
                sizes="(min-width: 768px) 20vw, 45vw"
                className="object-cover sepia-[.3]"
              />
              <Image
                src={img["hero.tv-2"].src}
                alt={img["hero.tv-2"].alt}
                fill
                sizes="(min-width: 768px) 20vw, 45vw"
                className={cn("object-cover sepia-[.2]", s.channel)}
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgb(255_255_255/0.08)_0_2px,transparent_2px_4px)]"
              />
              <div aria-hidden className={cn("absolute inset-0", s.static)} />
            </div>
            <div
              aria-hidden
              className="absolute top-[12%] right-[5%] flex w-[12%] flex-col items-center gap-[0.6cqw]"
            >
              <span className="aspect-square w-full rounded-full bg-night-950" />
              <span className="aspect-square w-full rounded-full border-2 border-night-950 bg-brand" />
              <span className="h-[2.5cqw] w-full bg-[repeating-linear-gradient(0deg,var(--color-night-950)_0_3px,transparent_3px_6px)]" />
            </div>
          </div>
        </Layer>

        {/* Biển hiệu dọc nhấp nháy */}
        <Layer depth={-3} d={["86%", "16%", "8%"]} delay={0.9}>
          <div
            className={cn(
              "flex flex-col items-center gap-1 rounded-lg border-4 border-night-950 bg-night-950 px-[8%] py-[14%] shadow-[8px_8px_0_var(--color-flare-700)]",
              s.flicker,
            )}
          >
            <span className="font-display text-[2.4cqw] leading-[1.05] text-brand [text-orientation:upright] [writing-mode:vertical-rl]">
              LẨU
            </span>
            <span className="font-display text-[2.4cqw] leading-[1.05] text-rice-50">668</span>
          </div>
        </Layer>

        {/* Ngôi sao */}
        <Layer
          depth={6}
          d={["80%", "56%", "7%"]}
          m={["84%", "56%", "12%"]}
          pop={false}
          className={s.bob}
        >
          <Star />
        </Layer>

        {/* Gạch thông gió */}
        <Layer depth={5} d={["32%", "76%", "5.5%"]} delay={1}>
          <BreezeBlock />
        </Layer>

        {/* Tem tròn 12 giờ */}
        <Layer
          depth={4}
          d={["3%", "40%", "8.5%"]}
          m={["4%", "12%", "22%"]}
          delay={1.1}
          className="z-[2]"
          style={{ aspectRatio: "1" }}
        >
          <div className="flex size-full -rotate-12 flex-col items-center justify-center rounded-full border-4 border-night-950 bg-rice-50 text-center">
            <span className="font-display text-[3.2cqw] leading-[0.9] max-md:text-[8cqw]">12</span>
            <span className="text-[0.75cqw] leading-tight font-extrabold uppercase max-md:text-[2cqw]">
              giờ ninh
              <br />
              nước dùng
            </span>
          </div>
        </Layer>

        {/* Ảnh gạch tôm viền xé giấy */}
        <Layer depth={6} d={["4.5%", "60%", "13%"]} delay={1.15}>
          <div className="-rotate-[7deg] bg-rice-50 p-[6%] shadow-[8px_8px_0_var(--color-night-950)] [clip-path:polygon(0_4%,8%_0,18%_3%,30%_0,42%_4%,55%_1%,68%_4%,80%_0,92%_3%,100%_1%,98%_30%,100%_55%,97%_80%,100%_100%,86%_97%,72%_100%,58%_96%,44%_100%,30%_97%,16%_100%,2%_97%,0_75%,3%_50%,0_25%)]">
            <div className="relative aspect-[4/5]">
              <Image
                src={img["hero.torn-photo"].src}
                alt={img["hero.torn-photo"].alt}
                fill
                sizes="13vw"
                className="object-cover"
              />
            </div>
            <p className="mt-1.5 text-center font-mono text-[0.8cqw] font-bold">
              gạch son · phi tay
            </p>
          </div>
          <span aria-hidden className={cn(tape, "-top-[6%] left-[30%] w-[44%] rotate-[8deg]")} />
        </Layer>

        {/* Sticker tròn tôm sông */}
        <Layer depth={7} d={["20%", "62%", "9.5%"]} m={["6%", "71%", "28%"]} delay={1.25}>
          <div className={s.bob}>
            <div className="relative aspect-square overflow-hidden rounded-full border-4 border-night-950 outline-[5px] outline-rice-50">
              <Image
                src={img["hero.sticker"].src}
                alt={img["hero.sticker"].alt}
                fill
                sizes="(min-width: 768px) 10vw, 28vw"
                className="object-cover"
              />
            </div>
            <span className="absolute -right-[12%] -bottom-[6%] -rotate-[8deg] rounded-pill bg-night-950 px-2.5 py-0.5 text-[0.8cqw] font-extrabold whitespace-nowrap text-rice-50 max-md:text-[2.4cqw]">
              TƯƠI 4:30 SÁNG
            </span>
          </div>
        </Layer>

        {/* Hai cốc bia */}
        <Layer depth={-4} d={["67.5%", "31%", "9%"]} delay={0.85}>
          <BeerCheers />
        </Layer>

        {/* Polaroid bàn tiệc */}
        <Layer depth={6} d={["86%", "66%", "11.5%"]} delay={1.35}>
          <div className="relative rotate-[7deg] border-[3px] border-night-950 bg-white px-[7%] pt-[7%] pb-[18%] shadow-[8px_8px_0_var(--color-night-950)]">
            <div className="relative aspect-square border-2 border-night-950">
              <Image
                src={img["hero.polaroid"].src}
                alt={img["hero.polaroid"].alt}
                fill
                sizes="12vw"
                className="object-cover"
              />
            </div>
            <p className="absolute inset-x-0 bottom-[4%] text-center font-mono text-[0.85cqw] font-bold">
              tối thứ 7 ở 668
            </p>
            <span
              aria-hidden
              className="absolute -top-[8%] left-[32%] h-[12%] w-[40%] -rotate-6 bg-brand/75"
            />
          </div>
        </Layer>

        {/* Vé ăn lẩu */}
        <Layer depth={5} d={["44%", "73%", "13%"]} delay={1.45}>
          <div
            aria-hidden
            className="flex -rotate-[4deg] border-[3px] border-night-950 bg-rice-50 shadow-[6px_6px_0_var(--color-night-950)]"
          >
            <div className="flex flex-1 flex-col gap-0.5 border-r-[3px] border-dashed border-night-950 px-[8%] py-[6%]">
              <span className="font-mono text-[0.7cqw] font-bold">VÉ VÀO CỬA</span>
              <span className="font-display text-[1.5cqw] leading-none">ĂN LẨU</span>
            </div>
            <div className="flex items-center px-[7%] py-[6%] font-display text-[1.5cqw] text-brand [writing-mode:vertical-rl]">
              668
            </div>
          </div>
        </Layer>

        {/* Ớt, chanh, lá lơ lửng */}
        <Layer
          depth={-6}
          d={["29.5%", "31%", "3.2%"]}
          pop={false}
          className={s.bob}
          style={{ animationDuration: "4s" }}
        >
          <Chili />
        </Layer>
        <Layer
          depth={8}
          d={["26.5%", "7%", "3.4%"]}
          pop={false}
          className={s.bob}
          style={{ animationDelay: "-2s" }}
        >
          <Lime />
        </Layer>
        <Layer
          depth={-7}
          d={["90%", "48%", "3.4%"]}
          pop={false}
          className={s.bob}
          style={{ animationDelay: "-1s" }}
        >
          <Leaf />
        </Layer>

        {/* Thuyền */}
        <Layer
          depth={2}
          d={["14%", "88%", "9%"]}
          m={["70%", "91%", "20%"]}
          pop={false}
          className={s.bob}
          style={{ animationDuration: "4.5s" }}
        >
          <Boat />
        </Layer>

        {/* Khẩu hiệu viết chữ thường */}
        <Layer
          depth={4}
          d={["60%", "84%", "auto"]}
          m={["8%", "87.5%", "auto"]}
          pop={false}
          className="z-[3]"
        >
          <p className="-rotate-2 border-[3px] border-night-950 bg-rice-50 px-3.5 py-1.5 font-mono text-[1.3cqw] font-bold whitespace-nowrap max-md:text-[3.6cqw]">
            ta về ăn lẩu như về nhà
          </p>
        </Layer>
      </HeroParallax>
    </section>
  );
}
