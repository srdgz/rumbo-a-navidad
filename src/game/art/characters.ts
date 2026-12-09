import { single, strip, type ArtTexture } from "./svg";

export const CharacterKeys = {
  santa: "art-santa",
  sleigh: "art-sleigh",
  sleighGold: "art-sleigh-gold",
  sack: "art-sack",
  reindeer: "art-reindeer",
} as const;

export const SantaFrame = { normal: 0, wave: 1, scared: 2 } as const;

export const SANTA = { width: 64, height: 72 } as const;
export const SLEIGH = { width: 124, height: 80 } as const;
export const SACK = { width: 64, height: 60 } as const;
export const REINDEER = { width: 76, height: 62 } as const;
export const REINDEER_NOSE = { x: 73, y: 24 } as const;

const RED = "#d63a3a";
const RED_DARK = "#a82a2f";
const FUR = "#f4f7fb";
const FUR_SHADE = "#d7dee9";
const SKIN = "#f6c9a8";
const CHEEK = "#f08f8f";
const GOLD = "#ffd166";
const GOLD_DARK = "#e0a83a";
const INK = "#1b2333";

function santaFrame(pose: "normal" | "wave" | "scared"): string {
  const tilt = pose === "scared" ? -10 : 0;
  const hat = `<g transform="rotate(${String(tilt)} 32 22)">
    <path d="M15 24 Q18 6 34 7 Q46 9 50 20 Q54 28 58 34 L52 34 Q46 24 44 24 Z" fill="${RED}"/>
    <circle cx="57" cy="35" r="5" fill="${FUR}"/>
    <rect x="12" y="20" width="40" height="9" rx="4.5" fill="${FUR}"/>
  </g>`;
  const eyes =
    pose === "scared"
      ? `<circle cx="27" cy="35" r="3.4" fill="#fff"/><circle cx="27" cy="35" r="1.8" fill="${INK}"/>
         <circle cx="38" cy="35" r="3.4" fill="#fff"/><circle cx="38" cy="35" r="1.8" fill="${INK}"/>`
      : pose === "wave"
        ? `<path d="M24 36 Q27 32 30 36" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
           <path d="M35 36 Q38 32 41 36" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
        : `<circle cx="27" cy="35" r="2" fill="${INK}"/><circle cx="38" cy="35" r="2" fill="${INK}"/>`;
  const mouth =
    pose === "scared"
      ? `<ellipse cx="33" cy="48" rx="3.2" ry="4" fill="#7a2e2e"/>`
      : pose === "wave"
        ? `<path d="M28 46 Q33 52 38 46 Z" fill="#7a2e2e"/>`
        : "";
  const leftArm =
    pose === "scared"
      ? `<path d="M14 54 Q6 44 8 34" stroke="${RED}" stroke-width="8" fill="none" stroke-linecap="round"/>
         <circle cx="8" cy="32" r="5" fill="${INK}"/>`
      : "";
  const rightArm =
    pose === "wave"
      ? `<path d="M48 54 Q58 46 58 34" stroke="${RED}" stroke-width="8" fill="none" stroke-linecap="round"/>
         <rect x="52" y="48" width="12" height="4" rx="2" fill="${FUR}" transform="rotate(-60 58 50)"/>
         <circle cx="58" cy="30" r="5.5" fill="${INK}"/>`
      : pose === "scared"
        ? `<path d="M50 54 Q58 44 56 34" stroke="${RED}" stroke-width="8" fill="none" stroke-linecap="round"/>
           <circle cx="56" cy="32" r="5" fill="${INK}"/>`
        : `<path d="M46 56 Q56 60 62 58" stroke="${RED}" stroke-width="8" fill="none" stroke-linecap="round"/>
           <circle cx="62" cy="58" r="5" fill="${INK}"/>`;
  return `
    <path d="M10 72 Q10 50 32 48 Q54 50 54 72 Z" fill="${RED}"/>
    <path d="M30 50 L34 50 L34 72 L30 72 Z" fill="${FUR}"/>
    ${leftArm}
    <circle cx="33" cy="36" r="13" fill="${SKIN}"/>
    <circle cx="23" cy="40" r="3.4" fill="${CHEEK}" opacity="0.7"/>
    <circle cx="43" cy="40" r="3.4" fill="${CHEEK}" opacity="0.7"/>
    <path d="M18 40 Q18 62 33 62 Q48 62 48 40 Q44 46 40 44 Q33 50 26 44 Q22 46 18 40 Z" fill="${FUR}"/>
    <path d="M22 44 Q28 40 33 43 Q38 40 44 44 Q38 47 33 45 Q28 47 22 44 Z" fill="${FUR_SHADE}"/>
    <circle cx="33" cy="40" r="3.4" fill="#e8a08a"/>
    ${eyes}
    ${mouth}
    ${hat}
    ${rightArm}`;
}

export function santaTexture(): ArtTexture {
  return strip(CharacterKeys.santa, SANTA.width, SANTA.height, [
    santaFrame("normal"),
    santaFrame("wave"),
    santaFrame("scared"),
  ]);
}

interface SleighPalette {
  readonly key: string;
  readonly top: string;
  readonly bottom: string;
  readonly trim: string;
  readonly trimDark: string;
}

const RED_SLEIGH: SleighPalette = {
  key: CharacterKeys.sleigh,
  top: "#e04848",
  bottom: RED_DARK,
  trim: GOLD,
  trimDark: GOLD_DARK,
};

const GOLD_SLEIGH: SleighPalette = {
  key: CharacterKeys.sleighGold,
  top: "#ffe08a",
  bottom: "#d49a2a",
  trim: "#c62f36",
  trimDark: "#8f1f27",
};

export function sleighTexture({ key, top, bottom, trim, trimDark }: SleighPalette = RED_SLEIGH): ArtTexture {
  return single(
    key,
    SLEIGH.width,
    SLEIGH.height,
    `<defs>
      <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/>
      </linearGradient>
    </defs>
    <path d="M20 74 L98 74 Q118 74 118 60 Q118 52 110 52" fill="none" stroke="${trim}" stroke-width="5" stroke-linecap="round"/>
    <path d="M6 74 Q2 74 4 70" fill="none" stroke="${trim}" stroke-width="5" stroke-linecap="round"/>
    <path d="M6 74 L20 74" stroke="${trim}" stroke-width="5"/>
    <rect x="28" y="60" width="5" height="14" fill="${trimDark}"/>
    <rect x="84" y="60" width="5" height="14" fill="${trimDark}"/>
    <path d="M14 20 Q4 20 6 32 L14 58 Q17 66 26 66 L92 66 Q106 66 110 54 L114 44 Q116 36 108 36 Q100 36 96 44 L92 48 L38 48 L34 24 Q32 16 22 17 Z" fill="url(#body)"/>
    <path d="M14 20 Q6 21 7 30" fill="none" stroke="${trim}" stroke-width="4" stroke-linecap="round"/>
    <path d="M12 52 Q60 60 108 50" fill="none" stroke="${trim}" stroke-width="3.5"/>
    <path d="M38 48 L92 48" stroke="${trim}" stroke-width="3"/>
    <circle cx="108" cy="40" r="4" fill="${trim}"/>
    <path d="M30 58 Q36 54 42 58 Q36 62 30 58 Z" fill="${trim}"/>
    <path d="M70 58 Q76 54 82 58 Q76 62 70 58 Z" fill="${trim}"/>
    <circle cx="56" cy="58" r="3" fill="${trim}"/>`,
  );
}

export function sackTexture(): ArtTexture {
  return single(
    CharacterKeys.sack,
    SACK.width,
    SACK.height,
    `<rect x="14" y="6" width="18" height="16" rx="2" fill="#2f8f5b"/>
    <rect x="21" y="6" width="4" height="16" fill="${GOLD}"/>
    <rect x="30" y="2" width="16" height="18" rx="2" fill="#3f7fd6" transform="rotate(12 38 11)"/>
    <rect x="36" y="2" width="4" height="18" fill="${FUR}" transform="rotate(12 38 11)"/>
    <path d="M8 58 Q2 34 18 22 Q32 14 46 22 Q60 34 54 58 Z" fill="#8a5a3b"/>
    <path d="M16 24 Q32 30 48 24" fill="none" stroke="#5b3a2a" stroke-width="3"/>
    <path d="M14 34 Q20 46 16 56" fill="none" stroke="#6b4a2e" stroke-width="2" opacity="0.6"/>
    <path d="M40 34 Q46 44 44 56" fill="none" stroke="#a8754d" stroke-width="3" opacity="0.5"/>`,
  );
}

type Leg = readonly [kneeDx: number, kneeDy: number, hoofDx: number, hoofDy: number];
type LegPose = readonly [frontA: Leg, frontB: Leg, backA: Leg, backB: Leg];

const GALLOP: readonly LegPose[] = [
  [
    [10, 8, 18, 16],
    [8, 9, 14, 18],
    [-8, 9, -16, 16],
    [-6, 9, -12, 18],
  ],
  [
    [4, 10, 0, 18],
    [6, 8, 8, 14],
    [-4, 10, 2, 18],
    [-6, 8, -2, 14],
  ],
  [
    [-4, 9, -10, 16],
    [-2, 10, -6, 18],
    [6, 9, 12, 16],
    [8, 9, 16, 18],
  ],
  [
    [2, 10, 6, 18],
    [-2, 10, -4, 18],
    [-2, 10, 6, 16],
    [2, 10, 4, 18],
  ],
];

function leg(hipX: number, hipY: number, [kx, ky, hx, hy]: Leg, color: string): string {
  return `<path d="M${String(hipX)} ${String(hipY)} L${String(hipX + kx)} ${String(hipY + ky)} L${String(hipX + hx)} ${String(hipY + hy)}" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${String(hipX + hx)}" cy="${String(hipY + hy)}" r="3" fill="#3b2618"/>`;
}

function reindeerFrame(pose: LegPose): string {
  const [frontA, frontB, backA, backB] = pose;
  const fur = "#8a5a3b";
  const far = "#74492f";
  return `
    ${leg(48, 36, frontB, far)}
    ${leg(18, 36, backB, far)}
    <path d="M6 26 Q0 22 4 18 Q10 20 12 26 Z" fill="${FUR}"/>
    <ellipse cx="32" cy="30" rx="24" ry="12" fill="${fur}"/>
    <ellipse cx="32" cy="35" rx="17" ry="6" fill="#c49a6c"/>
    <path d="M46 26 Q52 14 58 12 L62 18 Q56 22 54 32 Z" fill="${fur}"/>
    <path d="M57 6 Q54 0 50 0 M56 6 Q56 -1 60 -2 M57 4 Q52 2 50 6" stroke="#e0c9a0" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M60 8 Q60 1 66 0 M61 6 Q66 4 68 6" stroke="#e0c9a0" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="60" cy="14" rx="9" ry="7" fill="${fur}"/>
    <ellipse cx="67" cy="17" rx="6" ry="4.6" fill="#a8754d"/>
    <path d="M54 9 Q50 5 51 11 Z" fill="#6b4a2e"/>
    <circle cx="61" cy="12" r="1.8" fill="${INK}"/>
    <circle cx="71" cy="18" r="2.6" fill="#3b2618"/>
    <path d="M44 22 Q48 30 46 40" stroke="${RED}" stroke-width="4" fill="none"/>
    <circle cx="46" cy="33" r="3.4" fill="${GOLD}"/>
    ${leg(48, 36, frontA, fur)}
    ${leg(18, 36, backA, fur)}`;
}

export function reindeerTexture(): ArtTexture {
  return strip(
    CharacterKeys.reindeer,
    REINDEER.width,
    REINDEER.height,
    GALLOP.map((pose) => `<g transform="translate(2 6)">${reindeerFrame(pose)}</g>`),
  );
}

export function characterTextures(): ArtTexture[] {
  return [santaTexture(), sleighTexture(), sleighTexture(GOLD_SLEIGH), sackTexture(), reindeerTexture()];
}
