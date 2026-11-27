/**
 * Các mảnh minh hoạ SVG của hero collage — chỉ dùng màu thương hiệu (cam gạch tôm, kem, mực).
 * Chuyển động gắn bằng class trong hero.module.css.
 */
import s from "./hero.module.css";

const INK = "#1a1410";
const CREAM = "#fff4e4";
const RICE = "#fbe6cc";
const FLARE = "#e8551e";
const FLARE_DEEP = "#b83f10";
const SUN = "#f2b632";

export function Sunburst() {
  const rays = Array.from({ length: 14 }, (_, i) => i * (360 / 14));
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden>
      <g fill={CREAM} opacity="0.22">
        {rays.map((deg) => (
          <path key={deg} d="M100 100 L94 0 L106 0Z" transform={`rotate(${deg} 100 100)`} />
        ))}
      </g>
    </svg>
  );
}

export function Heron({ flapSeconds = 0.9 }: { flapSeconds?: number }) {
  return (
    <svg viewBox="0 0 120 60" width="100%" aria-hidden>
      <g fill={CREAM} stroke={INK} strokeWidth="2">
        <ellipse cx="60" cy="34" rx="20" ry="7" />
        <path d="M78 31 Q92 22 100 26 L112 25 L100 30 Q90 30 80 36Z" />
      </g>
      <g
        className={s.flap}
        style={{ animationDuration: `${flapSeconds}s` }}
        stroke={INK}
        strokeWidth="2"
      >
        <path d="M52 31 Q40 6 18 2 Q42 18 48 33Z" fill={CREAM} />
        <path d="M66 31 Q74 8 96 4 Q76 20 70 33Z" fill={RICE} />
      </g>
      <path d="M58 40 L52 58 M64 40 L62 58" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

export function Pennant() {
  return (
    <svg viewBox="0 0 300 130" width="100%" aria-hidden>
      <path d="M8 10 L290 22 L250 66 L290 112 L8 120Z" fill={INK} />
      <text
        x="30"
        y="60"
        fontFamily="var(--font-anton), Impact, sans-serif"
        fontSize="34"
        fill={FLARE}
        transform="rotate(2 30 60)"
      >
        CỨ LẨU
      </text>
      <text
        x="44"
        y="102"
        fontFamily="var(--font-anton), Impact, sans-serif"
        fontSize="40"
        fill={CREAM}
        transform="rotate(2 44 102)"
      >
        LÀ VUI!
      </text>
    </svg>
  );
}

export function LoudspeakerTower() {
  return (
    <svg viewBox="0 0 220 380" width="100%" aria-hidden>
      <g stroke={INK} strokeWidth="5" fill="none">
        <path d="M90 120 L70 380 M130 120 L150 380" />
        <path d="M88 150 L132 190 M132 150 L86 210 M84 230 L138 270 M136 230 L80 300 M78 320 L144 360 M142 320 L74 370" />
      </g>
      <g stroke={INK} strokeWidth="3">
        <path d="M100 110 L20 60 L8 112 L96 128Z" fill={RICE} />
        <ellipse cx="14" cy="86" rx="12" ry="28" fill={INK} />
        <path d="M120 110 L200 50 L214 104 L124 128Z" fill={CREAM} />
        <ellipse cx="207" cy="77" rx="13" ry="29" fill={INK} />
        <rect x="94" y="104" width="32" height="30" rx="4" fill={INK} />
      </g>
      <rect
        x="76"
        y="170"
        width="74"
        height="44"
        rx="4"
        fill={CREAM}
        stroke={INK}
        strokeWidth="3"
      />
      <text
        x="113"
        y="199"
        textAnchor="middle"
        fontFamily="var(--font-anton), Impact, sans-serif"
        fontSize="20"
        fill={INK}
      >
        PHỐ LẨU
      </text>
    </svg>
  );
}

export function Hotpot() {
  return (
    <svg viewBox="0 0 400 260" width="100%" role="img" aria-label="Nồi lẩu gạch tôm sông đang sôi">
      <ellipse cx="200" cy="238" rx="170" ry="18" fill={INK} opacity="0.35" />
      <rect x="60" y="214" width="280" height="22" rx="6" fill={INK} />
      <path d="M150 214 L170 190 L230 190 L250 214Z" fill={INK} />
      <path
        d="M40 92 L360 92 L340 196 Q200 222 60 196Z"
        fill={CREAM}
        stroke={INK}
        strokeWidth="5"
      />
      <path
        d="M10 100 Q-6 120 22 126 L46 120"
        fill="none"
        stroke={INK}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M390 100 Q406 120 378 126 L354 120"
        fill="none"
        stroke={INK}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <ellipse cx="200" cy="92" rx="160" ry="34" fill={FLARE_DEEP} stroke={INK} strokeWidth="5" />
      <ellipse cx="200" cy="92" rx="132" ry="24" fill="#d24a17" />
      <path d="M120 86 q16 -22 36 -4 q-14 4 -18 16z" fill={RICE} stroke={INK} strokeWidth="3" />
      <path d="M226 80 q18 -20 36 -2 q-14 4 -18 16z" fill={RICE} stroke={INK} strokeWidth="3" />
      <circle cx="178" cy="98" r="9" fill={CREAM} />
      <circle cx="206" cy="104" r="6" fill={CREAM} />
      <circle cx="286" cy="96" r="7" fill={CREAM} />
      <path
        d="M150 104 q20 -10 38 2"
        stroke={INK}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M240 106 q16 -12 34 0"
        stroke={INK}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <text
        x="200"
        y="170"
        textAnchor="middle"
        fontFamily="var(--font-anton), Impact, sans-serif"
        fontSize="44"
        fill={FLARE}
        stroke={INK}
        strokeWidth="1.5"
      >
        668
      </text>
    </svg>
  );
}

export function Shrimp() {
  return (
    <svg viewBox="0 0 80 60" width="100%" aria-hidden>
      <path
        d="M10 40 Q8 12 36 8 Q62 6 70 26 Q60 20 50 22 Q60 30 56 42 Q44 34 34 36 Q38 48 28 54 Q22 44 10 40Z"
        fill={RICE}
        stroke={INK}
        strokeWidth="3"
      />
      <path d="M66 22 L78 4 M64 24 L80 14" stroke={INK} strokeWidth="2" />
      <circle cx="58" cy="18" r="3" fill={INK} />
    </svg>
  );
}

export function Star({ fill = CREAM }: { fill?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="100%" aria-hidden>
      <path
        d="M12 1l3.1 7.1 7.7.6-5.9 5 1.8 7.5L12 17.3 5.3 21.2l1.8-7.5-5.9-5 7.7-.6z"
        fill={fill}
        stroke={INK}
        strokeWidth="1"
      />
    </svg>
  );
}

export function BreezeBlock() {
  return (
    <svg viewBox="0 0 100 100" width="100%" style={{ transform: "rotate(-8deg)" }} aria-hidden>
      <rect x="3" y="3" width="94" height="94" fill={RICE} stroke={INK} strokeWidth="4" />
      <circle cx="50" cy="50" r="30" fill={FLARE} stroke={INK} strokeWidth="4" />
      <path d="M50 20 L50 80 M20 50 L80 50" stroke={RICE} strokeWidth="10" />
    </svg>
  );
}

export function Boat() {
  return (
    <svg viewBox="0 0 160 70" width="100%" aria-hidden>
      <path d="M4 34 Q80 70 156 34 L140 52 Q80 66 20 52Z" fill={INK} />
      <path d="M56 34 Q80 8 104 34Z" fill={CREAM} stroke={INK} strokeWidth="3" />
      <path d="M80 34 L80 2" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

export function RiverWaves() {
  const wave = (
    <svg viewBox="0 0 720 60" preserveAspectRatio="none" width="50%" height="100%" aria-hidden>
      <path
        d="M0 22 Q45 6 90 22 T180 22 T270 22 T360 22 T450 22 T540 22 T630 22 T720 22 V60 H0Z"
        fill={RICE}
      />
      <path
        d="M0 36 Q45 22 90 36 T180 36 T270 36 T360 36 T450 36 T540 36 T630 36 T720 36 V60 H0Z"
        fill="var(--color-background)"
      />
    </svg>
  );
  return (
    <div className={`flex h-full w-[200%] ${s.river}`}>
      {wave}
      {wave}
    </div>
  );
}

export function StandingFan() {
  return (
    <svg viewBox="0 0 120 200" width="100%" aria-hidden>
      <path d="M60 110 L60 186" stroke={INK} strokeWidth="8" />
      <ellipse cx="60" cy="190" rx="34" ry="8" fill={INK} />
      <circle cx="60" cy="58" r="54" fill={RICE} stroke={INK} strokeWidth="5" />
      <g className={s.fan}>
        <path d="M60 58 Q48 18 66 10 Q80 30 60 58Z" fill={FLARE} stroke={INK} strokeWidth="3" />
        <path d="M60 58 Q100 50 104 68 Q80 80 60 58Z" fill={FLARE} stroke={INK} strokeWidth="3" />
        <path d="M60 58 Q36 92 20 80 Q28 58 60 58Z" fill={FLARE} stroke={INK} strokeWidth="3" />
      </g>
      <g stroke={INK} strokeWidth="1.5" fill="none" opacity="0.6">
        <circle cx="60" cy="58" r="40" />
        <circle cx="60" cy="58" r="26" />
        <path d="M6 58 H114 M60 4 V112 M22 20 L98 96 M98 20 L22 96" />
      </g>
      <circle cx="60" cy="58" r="9" fill={INK} />
    </svg>
  );
}

export function BeerCheers() {
  return (
    <svg viewBox="0 0 160 140" width="100%" aria-hidden>
      <g className={s.cheersL}>
        <path d="M20 40 L68 40 L64 126 Q44 132 24 126Z" fill={SUN} stroke={INK} strokeWidth="4" />
        <path
          d="M14 40 Q10 22 30 24 Q36 10 52 18 Q68 12 72 30 Q78 40 68 44 L20 44 Q10 46 14 40Z"
          fill={CREAM}
          stroke={INK}
          strokeWidth="4"
        />
        <path d="M68 58 Q86 60 84 82 Q82 100 66 100" fill="none" stroke={INK} strokeWidth="6" />
        <circle cx="36" cy="80" r="3" fill={CREAM} className={s.bubble} />
        <circle
          cx="48"
          cy="100"
          r="2.5"
          fill={CREAM}
          className={s.bubble}
          style={{ animationDelay: "0.6s" }}
        />
      </g>
      <g className={s.cheersR}>
        <path
          d="M92 40 L140 40 L136 126 Q116 132 96 126Z"
          fill={SUN}
          stroke={INK}
          strokeWidth="4"
        />
        <path
          d="M88 40 Q84 22 104 24 Q110 10 126 18 Q142 12 146 30 Q152 40 142 44 L94 44 Q84 46 88 40Z"
          fill={CREAM}
          stroke={INK}
          strokeWidth="4"
        />
        <circle
          cx="112"
          cy="90"
          r="3"
          fill={CREAM}
          className={s.bubble}
          style={{ animationDelay: "0.3s" }}
        />
        <circle
          cx="124"
          cy="70"
          r="2.5"
          fill={CREAM}
          className={s.bubble}
          style={{ animationDelay: "0.9s" }}
        />
      </g>
      <path d="M80 14 L80 2 M66 18 L60 8 M94 18 L100 8" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

export function Chili() {
  return (
    <svg viewBox="0 0 40 70" width="100%" aria-hidden>
      <path
        d="M20 14 Q34 30 28 58 Q24 68 18 66 Q10 40 14 18Z"
        fill={FLARE_DEEP}
        stroke={INK}
        strokeWidth="3"
      />
      <path d="M18 16 Q16 6 24 2" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function Lime() {
  return (
    <svg viewBox="0 0 50 50" width="100%" aria-hidden>
      <circle cx="25" cy="25" r="21" fill={RICE} stroke={INK} strokeWidth="3" />
      <circle cx="25" cy="25" r="15" fill={SUN} />
      <path d="M25 10 V40 M10 25 H40 M14 14 L36 36 M36 14 L14 36" stroke={RICE} strokeWidth="2.5" />
    </svg>
  );
}

export function Leaf() {
  return (
    <svg viewBox="0 0 50 60" width="100%" aria-hidden>
      <path d="M25 56 Q2 34 12 12 Q26 2 40 12 Q48 36 25 56Z" fill={INK} />
      <path d="M25 54 L26 14" stroke={CREAM} strokeWidth="2" />
    </svg>
  );
}

/** Dây đèn bóng tròn giăng ngang: [left %, top %] của từng bóng dọc theo đường cong. */
const BULBS: [number, number][] = [
  [5, 38],
  [12, 56],
  [19, 52],
  [26, 30],
  [33, 20],
  [40, 40],
  [47, 44],
  [54, 26],
  [61, 22],
  [68, 42],
  [75, 42],
  [82, 24],
  [89, 20],
  [96, 22],
];

export function StringLights() {
  return (
    <>
      <svg viewBox="0 0 1440 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden>
        <path
          d="M0 10 Q180 70 360 22 T720 22 T1080 22 T1440 14"
          fill="none"
          stroke={INK}
          strokeWidth="3"
        />
      </svg>
      {BULBS.map(([left, top], i) => (
        <span
          key={left}
          className={s.bulb}
          style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${(i % 4) * 0.4}s` }}
        />
      ))}
    </>
  );
}
