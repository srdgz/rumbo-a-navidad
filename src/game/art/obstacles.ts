import { single, strip, type ArtTexture } from "./svg";

export const ObstacleKeys = {
  bird: "art-bird",
  balloon: "art-balloon",
  plane: "art-plane",
  snowman: "art-snowman",
  snowball: "art-snowball",
  cloud: "art-cloud",
  storm: "art-storm",
  bolt: "art-bolt",
} as const;

export const BALLOON_COLORS = 3;
export const SNOWMAN_ART = { width: 100, height: 124, ground: 122 } as const;

const SNOW = "#f4f7fb";
const INK = "#1b2333";

function birdFrame(wingUp: boolean): string {
  const wing = wingUp
    ? `<path d="M30 20 Q34 0 50 2 Q44 14 42 22 Z" fill="#c5cfdd"/>`
    : `<path d="M30 24 Q36 42 50 40 Q44 30 42 24 Z" fill="#c5cfdd"/>`;
  return `
    <path d="M50 22 L62 14 L60 24 L62 32 Z" fill="#c5cfdd"/>
    <ellipse cx="36" cy="26" rx="20" ry="11" fill="#e8edf5"/>
    <ellipse cx="34" cy="31" rx="14" ry="5" fill="#ffffff"/>
    <circle cx="18" cy="20" r="10" fill="#e8edf5"/>
    <path d="M9 18 L1 21 L9 24 Z" fill="#ff9f43"/>
    <circle cx="15" cy="17" r="2.3" fill="${INK}"/>
    <circle cx="14.4" cy="16.4" r="0.8" fill="#fff"/>
    <path d="M22 26 Q28 30 30 24" stroke="#d63a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M28 28 L32 36" stroke="#d63a3a" stroke-width="3.4" stroke-linecap="round"/>
    ${wing}`;
}

const envelopes = [
  ["#d63a3a", "#ffd166"],
  ["#3f7fd6", "#f4f7fb"],
  ["#2f8f5b", "#ffd166"],
] as const;

function balloonFrame(index: number): string {
  const [main, stripe] = envelopes[index % envelopes.length] ?? envelopes[0];
  return `
    <path d="M30 84 L34 100 M54 84 L50 100" stroke="#d9c08f" stroke-width="2"/>
    <path d="M42 4 Q78 4 78 40 Q78 64 54 84 L30 84 Q6 64 6 40 Q6 4 42 4 Z" fill="${main}"/>
    <path d="M42 4 Q56 6 56 40 Q56 66 48 84 L36 84 Q28 66 28 40 Q28 6 42 4 Z" fill="${stripe}"/>
    <path d="M42 4 Q48 8 48 40 Q48 66 44 84 L40 84 Q36 66 36 40 Q36 8 42 4 Z" fill="${main}"/>
    <path d="M18 18 Q12 32 14 46" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.35"/>
    <rect x="28" y="82" width="28" height="5" rx="2" fill="#8a5a3b"/>
    <rect x="30" y="100" width="24" height="16" rx="3" fill="#8a5a3b"/>
    <path d="M30 106 H54 M36 100 V116 M42 100 V116 M48 100 V116" stroke="#5b3a2a" stroke-width="1.6" opacity="0.7"/>`;
}

function cloudShape(fill: string, light: string, shade: string): string {
  return `
    <path d="M30 86 Q4 86 6 66 Q8 48 30 48 Q32 22 60 22 Q74 4 100 8 Q128 4 140 26 Q166 20 178 44 Q204 48 202 70 Q200 88 178 88 Z" fill="${fill}"/>
    <path d="M30 88 Q16 88 14 80 Q60 92 100 86 Q150 92 196 78 Q196 90 178 90 Z" fill="${shade}"/>
    <path d="M62 36 Q70 20 92 18 Q112 16 122 30 Q100 24 80 34 Z" fill="${light}"/>
    <path d="M146 38 Q162 34 172 46 Q160 42 150 46 Z" fill="${light}"/>`;
}

export function obstacleTextures(): ArtTexture[] {
  return [
    strip(ObstacleKeys.bird, 64, 44, [birdFrame(true), birdFrame(false)]),
    strip(
      ObstacleKeys.balloon,
      84,
      120,
      Array.from({ length: BALLOON_COLORS }, (_, index) => balloonFrame(index)),
    ),
    single(
      ObstacleKeys.plane,
      200,
      72,
      `<path d="M150 30 L168 2 L186 2 L184 32 Z" fill="#c5cfdd"/>
      <path d="M168 2 L186 2 L185 10 L166 10 Z" fill="#d63a3a"/>
      <path d="M12 42 Q12 24 40 24 L176 24 Q194 26 196 40 Q194 54 176 56 L40 56 Q12 56 12 42 Z" fill="${SNOW}"/>
      <path d="M14 46 L196 44 L194 50 Q186 56 176 56 L40 56 Q18 56 14 46 Z" fill="#dfe5ee"/>
      <rect x="40" y="38" width="150" height="5" fill="#d63a3a"/>
      <path d="M18 34 Q22 27 34 27 L36 36 Z" fill="#6fa8dc"/>
      ${[56, 74, 92, 110, 128, 146]
        .map((x) => `<circle cx="${String(x)}" cy="33" r="3.6" fill="#6fa8dc"/>`)
        .join("")}
      <path d="M84 46 L120 46 L106 70 L92 70 Z" fill="#aab5c6"/>
      <path d="M160 40 L186 40 L182 48 L166 48 Z" fill="#aab5c6"/>`,
    ),
    single(
      ObstacleKeys.snowman,
      SNOWMAN_ART.width,
      SNOWMAN_ART.height,
      `<path d="M70 62 L92 46 M86 50 L92 42 M86 50 L96 50" stroke="#6b4a2e" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="50" cy="96" r="27" fill="${SNOW}"/>
      <path d="M26 104 Q50 122 74 104 Q72 120 50 122 Q28 120 26 104 Z" fill="#d7dee9"/>
      <circle cx="50" cy="58" r="21" fill="${SNOW}"/>
      <circle cx="50" cy="32" r="15" fill="${SNOW}"/>
      <path d="M38 40 Q50 50 62 40 Q60 46 50 47 Q40 46 38 40 Z" fill="#d7dee9" opacity="0.7"/>
      <rect x="32" y="16" width="36" height="6" rx="2" fill="${INK}"/>
      <rect x="38" y="0" width="24" height="18" rx="2" fill="${INK}"/>
      <rect x="38" y="11" width="24" height="5" fill="#d63a3a"/>
      <circle cx="44" cy="29" r="2.4" fill="${INK}"/><circle cx="55" cy="29" r="2.4" fill="${INK}"/>
      <path d="M48 34 L32 37 L48 38 Z" fill="#ff9f43"/>
      <path d="M43 40 Q50 44 57 40" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-dasharray="0.1 3.2"/>
      <path d="M32 46 Q50 54 68 46 L68 53 Q50 60 32 53 Z" fill="#d63a3a"/>
      <path d="M60 52 L66 74 L58 74 L54 54 Z" fill="#a82a2f"/>
      <circle cx="50" cy="62" r="2.6" fill="${INK}"/><circle cx="50" cy="72" r="2.6" fill="${INK}"/>
      <circle cx="50" cy="88" r="2.8" fill="${INK}"/>`,
    ),
    single(
      ObstacleKeys.snowball,
      32,
      32,
      `<circle cx="16" cy="16" r="14" fill="${SNOW}" stroke="#c5cfdd" stroke-width="2"/>
      <circle cx="12" cy="11" r="4" fill="#fff"/>`,
    ),
    single(ObstacleKeys.cloud, 210, 100, cloudShape("#5a6889", "#7a88a8", "#48557a")),
    single(ObstacleKeys.storm, 210, 100, cloudShape("#343b58", "#4f587c", "#262c44")),
    single(
      ObstacleKeys.bolt,
      60,
      110,
      `<path d="M36 0 L10 54 L28 54 L14 110 L52 44 L32 44 L46 0 Z" fill="#fff2a8" stroke="#ffd166" stroke-width="3" stroke-linejoin="round"/>`,
    ),
  ];
}
