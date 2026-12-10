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

const GOLD = "#ffd166";
const SNOW = "#f4f7fb";

const wraps = [
  { paper: "#d63a3a", shade: "#a82a2f", ribbon: GOLD, pattern: "" },
  { paper: "#2f8f5b", shade: "#23704a", ribbon: "#d63a3a", pattern: "dots" },
  { paper: "#3f7fd6", shade: "#2f62a8", ribbon: SNOW, pattern: "stars" },
  { paper: "#9b59b6", shade: "#7a4192", ribbon: GOLD, pattern: "stripes" },
] as const;

function wrapPattern(kind: string): string {
  switch (kind) {
    case "dots":
      return [
        [9, 18],
        [25, 20],
        [10, 30],
        [26, 31],
      ]
        .map(([x, y]) => `<circle cx="${String(x)}" cy="${String(y)}" r="1.8" fill="${SNOW}" opacity="0.8"/>`)
        .join("");
    case "stars":
      return `<path d="M9 18 l1.4 3 3 .4 -2.2 2 .6 3 -2.8 -1.6 -2.8 1.6 .6 -3 -2.2 -2 3 -.4z" fill="${GOLD}" opacity="0.9"/>
        <path d="M26 28 l1.4 3 3 .4 -2.2 2 .6 3 -2.8 -1.6 -2.8 1.6 .6 -3 -2.2 -2 3 -.4z" fill="${GOLD}" opacity="0.9"/>`;
    case "stripes":
      return `<path d="M4 24 L12 14 M4 34 L22 14 M14 34 L30 16" stroke="${SNOW}" stroke-width="2" opacity="0.35"/>`;
    default:
      return "";
  }
}

function giftFrame(index: number): string {
  const wrap = wraps[index % wraps.length] ?? wraps[0];
  return `
    <rect x="3" y="13" width="28" height="22" rx="3" fill="${wrap.paper}"/>
    <rect x="3" y="28" width="28" height="7" rx="3" fill="${wrap.shade}"/>
    ${wrapPattern(wrap.pattern)}
    <rect x="1" y="10" width="32" height="8" rx="2.5" fill="${wrap.paper}"/>
    <rect x="1" y="15" width="32" height="3" fill="${wrap.shade}" opacity="0.6"/>
    <rect x="14.5" y="10" width="5" height="25" fill="${wrap.ribbon}"/>
    <path d="M17 10 Q8 0 6 6 Q5 11 17 10 Z" fill="${wrap.ribbon}"/>
    <path d="M17 10 Q26 0 28 6 Q29 11 17 10 Z" fill="${wrap.ribbon}"/>
    <circle cx="17" cy="10" r="2.6" fill="${wrap.ribbon}"/>`;
}

export function giftTexture(): ArtTexture {
  return strip(
    ItemKeys.gift,
    GIFT.width,
    GIFT.height,
    Array.from({ length: GIFT_WRAPS }, (_, index) => giftFrame(index)),
  );
}

const STAR_PATH = "M32 6 L39 23 L57 24 L43 36 L48 54 L32 44 L16 54 L21 36 L7 24 L25 23 Z";

export function collectibleTextures(): ArtTexture[] {
  return [
    single(
      ItemKeys.star,
      64,
      64,
      `<defs><radialGradient id="g"><stop offset="0" stop-color="${GOLD}" stop-opacity="0.55"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient></defs>
      <circle cx="32" cy="32" r="31" fill="url(#g)"/>
      <path d="${STAR_PATH}" fill="${GOLD}" stroke="#fff2a8" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M32 14 L36 25 L32 30 Z" fill="#fff6c9" opacity="0.8"/>`,
    ),
    single(
      ItemKeys.cookie,
      64,
      56,
      `<rect x="40" y="12" width="18" height="34" rx="3" fill="${SNOW}" stroke="#c5cfdd" stroke-width="2"/>
      <rect x="40" y="12" width="18" height="8" fill="#dfe8f3"/>
      <circle cx="24" cy="32" r="19" fill="#c98b4b" stroke="#8a5a2b" stroke-width="2.5"/>
      <circle cx="24" cy="32" r="13" fill="#d9a066" opacity="0.6"/>
      <circle cx="16" cy="26" r="2.8" fill="#4a2c17"/><circle cx="27" cy="22" r="2.8" fill="#4a2c17"/>
      <circle cx="22" cy="36" r="2.8" fill="#4a2c17"/><circle cx="31" cy="34" r="2.8" fill="#4a2c17"/>
      <circle cx="14" cy="38" r="2.4" fill="#4a2c17"/>
      <path d="M8 20 Q10 16 14 15" stroke="#f4d0a0" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    ),
    single(
      ItemKeys.giftbox,
      64,
      64,
      `<defs><radialGradient id="g"><stop offset="0" stop-color="#9fe3ff" stop-opacity="0.5"/><stop offset="1" stop-color="#9fe3ff" stop-opacity="0"/></radialGradient></defs>
      <circle cx="32" cy="34" r="31" fill="url(#g)"/>
      <g transform="translate(15 15)">${giftFrame(2)}</g>`,
    ),
    single(
      ItemKeys.bell,
      72,
      76,
      `<defs>
        <radialGradient id="g"><stop offset="0" stop-color="${GOLD}" stop-opacity="0.55"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>
        <linearGradient id="b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe08f"/><stop offset="0.5" stop-color="${GOLD}"/><stop offset="1" stop-color="#e0a83a"/></linearGradient>
      </defs>
      <circle cx="36" cy="40" r="35" fill="url(#g)"/>
      <path d="M36 16 Q20 16 20 36 Q20 48 12 56 L60 56 Q52 48 52 36 Q52 16 36 16 Z" fill="url(#b)" stroke="#c98a22" stroke-width="2"/>
      <rect x="10" y="54" width="52" height="7" rx="3.5" fill="#e0a83a"/>
      <circle cx="36" cy="65" r="5.5" fill="#c98a22"/>
      <path d="M27 24 Q24 34 25 44" stroke="#fff6c9" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M36 16 Q26 6 22 12 Q22 18 36 16 Q46 6 50 12 Q50 18 36 16 Z" fill="#d63a3a"/>
      <circle cx="36" cy="15" r="3.5" fill="#a82a2f"/>`,
    ),
    single(
      ItemKeys.bellMissing,
      72,
      76,
      `<path d="M36 16 Q20 16 20 36 Q20 48 12 56 L60 56 Q52 48 52 36 Q52 16 36 16 Z" fill="#3a4d78" stroke="#7d92bf" stroke-width="2.5"/>
      <rect x="10" y="54" width="52" height="7" rx="3.5" fill="#55699a"/>
      <circle cx="36" cy="65" r="5.5" fill="#55699a"/>
      <path d="M36 16 Q26 6 22 12 Q22 18 36 16 Q46 6 50 12 Q50 18 36 16 Z" fill="#55699a"/>`,
    ),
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
    single(ItemKeys.confetti, 10, 6, `<rect width="10" height="6" rx="1.5" fill="#fff"/>`),
    single(
      ItemKeys.windowLit,
      WINDOW_LIT.width,
      WINDOW_LIT.height,
      `<defs><radialGradient id="g"><stop offset="0.4" stop-color="#ffb347" stop-opacity="0.55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>
      <rect width="40" height="44" fill="url(#g)"/>
      <rect x="7" y="7" width="26" height="30" fill="#ffc768"/>
      <rect x="7" y="7" width="26" height="30" fill="none" stroke="#5b3a2a" stroke-width="3"/>
      <path d="M20 7 V37 M7 22 H33" stroke="#5b3a2a" stroke-width="2.4"/>
      <path d="M9 9 Q14 18 9 35 Z" fill="#d63a3a" opacity="0.75"/>
      <path d="M31 9 Q26 18 31 35 Z" fill="#d63a3a" opacity="0.75"/>`,
    ),
  ];
}

export function itemTextures(): ArtTexture[] {
  return [giftTexture(), ...collectibleTextures(), ...effectTextures()];
}
