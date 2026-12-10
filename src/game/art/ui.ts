import { single, type ArtTexture } from "./svg";

export const UiKeys = {
  heart: "ui-heart",
  heartEmpty: "ui-heart-empty",
  star: "ui-star",
  starEmpty: "ui-star-empty",
  lock: "ui-lock",
  gift: "ui-gift",
} as const;

export const UI_ICON = 64;

const INK = "#3b2250";
const line = (width: number) =>
  `stroke="${INK}" stroke-width="${String(width)}" stroke-linejoin="round" stroke-linecap="round"`;

function heart(full: boolean): string {
  const fill = full ? "#ff5c7a" : "#3a4a9a";
  const shine = full
    ? `<path d="M17 22 Q20 15 27 16" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : "";
  return `<path d="M32 56 C8 40 4 26 10 17 C17 7 29 10 32 20 C35 10 47 7 54 17 C60 26 56 40 32 56 Z" fill="${fill}" ${line(5)}/>${shine}`;
}

function starPoints(cx: number, cy: number, outer: number, inner: number): string {
  const points: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? outer : inner;
    points.push(
      `${(cx + Math.cos(angle) * radius).toFixed(1)},${(cy + Math.sin(angle) * radius).toFixed(1)}`,
    );
  }
  return points.join(" ");
}

function star(full: boolean): string {
  const fill = full ? "#ffd54a" : "#3a4a9a";
  const shine = full
    ? `<path d="M26 22 L30 15" stroke="#fff6c9" stroke-width="5" stroke-linecap="round"/>`
    : "";
  return `<polygon points="${starPoints(32, 34, 28, 13)}" fill="${fill}" ${line(5)}/>${shine}`;
}

const lock = `<path d="M20 30 V22 Q20 9 32 9 Q44 9 44 22 V30" stroke="${INK}" stroke-width="14" fill="none"/>
  <path d="M20 30 V22 Q20 9 32 9 Q44 9 44 22 V30" stroke="#fff6e9" stroke-width="6" fill="none"/>
  <rect x="12" y="28" width="40" height="30" rx="8" fill="#fff6e9" ${line(5)}/>
  <circle cx="32" cy="41" r="4.5" fill="${INK}"/><rect x="30" y="42" width="4" height="9" rx="2" fill="${INK}"/>`;

const gift = `<rect x="12" y="26" width="40" height="32" rx="6" fill="#5fe0c8" ${line(5)}/>
  <rect x="8" y="18" width="48" height="13" rx="5" fill="#5fe0c8" ${line(5)}/>
  <rect x="27" y="18" width="10" height="40" fill="#ff7eb3" ${line(4)}/>
  <path d="M32 18 Q14 0 11 13 Q12 20 32 18 Q50 0 53 13 Q52 20 32 18 Z" fill="#ff7eb3" ${line(4.5)}/>
  <path d="M18 34 V46" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>`;

export function uiTextures(): ArtTexture[] {
  return [
    single(UiKeys.heart, UI_ICON, UI_ICON, heart(true)),
    single(UiKeys.heartEmpty, UI_ICON, UI_ICON, heart(false)),
    single(UiKeys.star, UI_ICON, UI_ICON, star(true)),
    single(UiKeys.starEmpty, UI_ICON, UI_ICON, star(false)),
    single(UiKeys.lock, UI_ICON, UI_ICON, lock),
    single(UiKeys.gift, UI_ICON, UI_ICON, gift),
  ];
}
