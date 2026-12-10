import { single, strip, type ArtTexture } from "./svg";

export const ItemKeys = {
  gift: "art-gift",
  star: "art-star",
  cookie: "art-cookie",
  giftbox: "art-giftbox",
  bell: "art-bell",
  bellMissing: "art-bell-missing",
  flake: "art-flake",
  sparkle: "art-sparkle",
  puff: "art-puff",
  confetti: "art-confetti",
  windowLit: "art-window-lit",
} as const;

export const GIFT = { width: 34, height: 36 } as const;
export const GIFT_WRAPS = 4;
export const WINDOW_LIT = { width: 40, height: 44 } as const;

const INK = "#3b2250";
const GOLD = "#ffd54a";
const GOLD_DARK = "#f0a92e";
const SNOW = "#ffffff";
const RED = "#ff4d63";
const PINK = "#ff7eb3";
const MINT = "#5fe0c8";
const BLUSH = "#ff9aa8";

const line = (width: number) =>
  `stroke="${INK}" stroke-width="${String(width)}" stroke-linejoin="round" stroke-linecap="round"`;

const wraps = [
  { paper: RED, shade: "#d6334c", ribbon: GOLD, pattern: "" },
  { paper: MINT, shade: "#2fb9a1", ribbon: PINK, pattern: "dots" },
  { paper: "#b69cff", shade: "#8a6df0", ribbon: GOLD, pattern: "stars" },
  { paper: GOLD, shade: GOLD_DARK, ribbon: RED, pattern: "stripes" },
] as const;

function wrapPattern(kind: string): string {
  switch (kind) {
    case "dots":
      return [
        [9, 22],
        [25, 22],
        [9, 30],
        [26, 30],
      ]
        .map(([x, y]) => `<circle cx="${String(x)}" cy="${String(y)}" r="2" fill="${SNOW}" opacity="0.9"/>`)
        .join("");
    case "stars":
      return `<path d="M9 19 l1.4 3 3 .4 -2.2 2 .6 3 -2.8 -1.6 -2.8 1.6 .6 -3 -2.2 -2 3 -.4z" fill="${GOLD}"/>
        <path d="M26 25 l1.4 3 3 .4 -2.2 2 .6 3 -2.8 -1.6 -2.8 1.6 .6 -3 -2.2 -2 3 -.4z" fill="${GOLD}"/>`;
    case "stripes":
      return `<path d="M5 27 L11 20 M6 33 L17 20 M20 33 L28 23" stroke="${SNOW}" stroke-width="2.5" opacity="0.5"/>`;
    default:
      return "";
  }
}

function giftFrame(index: number): string {
  const wrap = wraps[index % wraps.length] ?? wraps[0];
  return `
    <rect x="4" y="15" width="26" height="19" rx="3" fill="${wrap.paper}"/>
    <rect x="4" y="28" width="26" height="6" rx="3" fill="${wrap.shade}"/>
    ${wrapPattern(wrap.pattern)}
    <rect x="14.5" y="15" width="5" height="19" fill="${wrap.ribbon}"/>
    <rect x="4" y="15" width="26" height="19" rx="3" fill="none" ${line(2.5)}/>
    <rect x="2" y="10" width="30" height="8" rx="3" fill="${wrap.paper}" ${line(2.5)}/>
    <rect x="14.5" y="10" width="5" height="8" fill="${wrap.ribbon}" ${line(2)}/>
    <path d="M17 10 Q8 0 6 6 Q5 11 17 10 Z" fill="${wrap.ribbon}" ${line(2.2)}/>
    <path d="M17 10 Q26 0 28 6 Q29 11 17 10 Z" fill="${wrap.ribbon}" ${line(2.2)}/>
    <circle cx="17" cy="10" r="2.8" fill="${wrap.ribbon}" ${line(2)}/>
    <path d="M7 19 V25" stroke="${SNOW}" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>`;
}

export function giftTexture(): ArtTexture {
  return strip(
    ItemKeys.gift,
    GIFT.width,
    GIFT.height,
    Array.from({ length: GIFT_WRAPS }, (_, index) => giftFrame(index)),
  );
}

const STAR_PATH = "M32 7 L39.5 22.5 L56 24.5 L44 36 L47.5 53 L32 44.5 L16.5 53 L20 36 L8 24.5 L24.5 22.5 Z";

function glow(color: string, cx: number, cy: number, r: number): string {
  return `<defs><radialGradient id="g"><stop offset="0" stop-color="${color}" stop-opacity="0.55"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${String(cx)}" cy="${String(cy)}" r="${String(r)}" fill="url(#g)"/>`;
}

const BELL_BODY = "M36 16 Q20 16 20 36 Q20 48 12 56 L60 56 Q52 48 52 36 Q52 16 36 16 Z";
const BELL_BOW = "M36 16 Q26 6 22 12 Q22 18 36 16 Q46 6 50 12 Q50 18 36 16 Z";

function bell(body: string, shade: string, bow: string, shine: boolean): string {
  return `<circle cx="36" cy="64" r="5.5" fill="${shade}" ${line(3)}/>
    <path d="${BELL_BODY}" fill="${body}"/>
    <path d="M44 20 Q52 26 52 36 Q52 48 60 56 L46 56 Q46 40 44 20 Z" fill="${shade}" opacity="0.7"/>
    <path d="${BELL_BODY}" fill="none" ${line(3.5)}/>
    <rect x="10" y="53" width="52" height="9" rx="4.5" fill="${shade}" ${line(3)}/>
    ${shine ? `<path d="M28 25 Q24 34 25 44" stroke="#fff6c9" stroke-width="4.5" fill="none" stroke-linecap="round"/>` : ""}
    <path d="${BELL_BOW}" fill="${bow}" ${line(2.8)}/>
    <circle cx="36" cy="15" r="3.8" fill="${bow}" ${line(2.5)}/>`;
}

export function collectibleTextures(): ArtTexture[] {
  return [
    single(
      ItemKeys.star,
      64,
      64,
      `${glow(GOLD, 32, 32, 31)}
      <path d="${STAR_PATH}" fill="${GOLD}" ${line(3.5)}/>
      <path d="M32 16 L35 24" stroke="#fff6c9" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="27.5" cy="32" rx="2" ry="2.6" fill="${INK}"/><ellipse cx="36.5" cy="32" rx="2" ry="2.6" fill="${INK}"/>
      <path d="M29 37 Q32 40 35 37" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <ellipse cx="24" cy="37" rx="2.4" ry="1.6" fill="${BLUSH}" opacity="0.9"/><ellipse cx="40" cy="37" rx="2.4" ry="1.6" fill="${BLUSH}" opacity="0.9"/>`,
    ),
    single(
      ItemKeys.cookie,
      64,
      56,
      `<rect x="40" y="12" width="18" height="34" rx="4" fill="${SNOW}" ${line(3)}/>
      <rect x="41.5" y="13.5" width="15" height="8" rx="2" fill="#d9e8ff"/>
      <path d="M44 26 V40" stroke="#d9e8ff" stroke-width="3" stroke-linecap="round"/>
      <circle cx="24" cy="32" r="19" fill="#e0a466" ${line(3)}/>
      <path d="M12 42 Q22 50 36 44" stroke="#c4854a" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="16" cy="26" r="3" fill="#6b3a2a"/><circle cx="27" cy="22" r="3" fill="#6b3a2a"/>
      <circle cx="22" cy="35" r="3" fill="#6b3a2a"/><circle cx="32" cy="32" r="3" fill="#6b3a2a"/>
      <circle cx="14" cy="38" r="2.6" fill="#6b3a2a"/>
      <path d="M10 22 Q12 17 17 16" stroke="#ffe0b8" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    ),
    single(
      ItemKeys.giftbox,
      64,
      64,
      `${glow("#8ef0de", 32, 34, 31)}<g transform="translate(15 15)">${giftFrame(2)}</g>`,
    ),
    single(ItemKeys.bell, 72, 76, `${glow(GOLD, 36, 40, 35)}${bell(GOLD, GOLD_DARK, RED, true)}`),
    single(ItemKeys.bellMissing, 72, 76, bell("#7d8bd1", "#5d6ab3", "#5d6ab3", false)),
  ];
}

export function effectTextures(): ArtTexture[] {
  return [
    single(
      ItemKeys.flake,
      12,
      12,
      `<defs><radialGradient id="g"><stop offset="0.35" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <circle cx="6" cy="6" r="6" fill="url(#g)"/>`,
    ),
    single(
      ItemKeys.sparkle,
      32,
      32,
      `<path d="M16 0 Q18 14 32 16 Q18 18 16 32 Q14 18 0 16 Q14 14 16 0 Z" fill="#fff8d6"/>
      <circle cx="16" cy="16" r="3" fill="#fff"/>`,
    ),
    single(
      ItemKeys.puff,
      40,
      40,
      `<defs><radialGradient id="g"><stop offset="0.2" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <circle cx="20" cy="20" r="20" fill="url(#g)"/>`,
    ),
    single(ItemKeys.confetti, 10, 8, `<rect x="0.5" y="0.5" width="9" height="7" rx="2.5" fill="#fff"/>`),
    single(
      ItemKeys.windowLit,
      WINDOW_LIT.width,
      WINDOW_LIT.height,
      `<defs><radialGradient id="g"><stop offset="0.4" stop-color="#ffe27a" stop-opacity="0.6"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient></defs>
      <rect width="40" height="44" fill="url(#g)"/>
      <rect x="7" y="7" width="26" height="30" rx="3" fill="#ffe27a"/>
      <path d="M9 9 Q15 18 9 35 Z" fill="#ff7eb3"/>
      <path d="M31 9 Q25 18 31 35 Z" fill="#ff7eb3"/>
      <path d="M20 7 V37 M7 22 H33" stroke="#3b2250" stroke-width="3"/>
      <rect x="7" y="7" width="26" height="30" rx="3" fill="none" stroke="#3b2250" stroke-width="4"/>`,
    ),
  ];
}

export function itemTextures(): ArtTexture[] {
  return [giftTexture(), ...collectibleTextures(), ...effectTextures()];
}
