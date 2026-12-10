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

const INK = "#3b2250";
const RED = "#ff4d63";
const RED_DARK = "#d6334c";
const FUR = "#ffffff";
const SKIN = "#ffd5bd";
const BLUSH = "#ff9aa8";
const NOSE = "#ff9e8e";
const MOUTH = "#ff8c9e";
const MITTEN = "#5fe0c8";
const GOLD = "#ffd54a";
const GOLD_DARK = "#f0a92e";
const BROWN = "#c98a5a";
const BROWN_DARK = "#9c6438";
const CREAM = "#f6deb4";

const line = (width: number) =>
  `stroke="${INK}" stroke-width="${String(width)}" stroke-linejoin="round" stroke-linecap="round"`;

function tube(d: string, width: number, color: string): string {
  return `<path d="${d}" stroke="${INK}" stroke-width="${String(width + 4)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" stroke="${color}" stroke-width="${String(width)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function mitten(x: number, y: number, r: number): string {
  return `<circle cx="${String(x)}" cy="${String(y)}" r="${String(r)}" fill="${MITTEN}" ${line(2.5)}/>`;
}

function santaFrame(pose: "normal" | "wave" | "scared"): string {
  const tilt = pose === "scared" ? -10 : 0;
  const hat = `<g transform="rotate(${String(tilt)} 32 20)">
    <path d="M16 20 Q18 4 34 4 Q48 6 54 16 Q58 24 60 28 L52 30 Q48 22 46 20 Z" fill="${RED}" ${line(3)}/>
    <path d="M22 12 Q26 8 32 8" stroke="#ffffff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.6"/>
    <circle cx="57" cy="30" r="5" fill="${FUR}" ${line(2.5)}/>
    <rect x="12" y="15" width="40" height="10" rx="5" fill="${FUR}" ${line(3)}/>
  </g>`;
  const eyes =
    pose === "scared"
      ? `<circle cx="26" cy="31" r="4" fill="#ffffff" ${line(2)}/><circle cx="26" cy="31" r="1.8" fill="${INK}"/>
         <circle cx="38" cy="31" r="4" fill="#ffffff" ${line(2)}/><circle cx="38" cy="31" r="1.8" fill="${INK}"/>`
      : pose === "wave"
        ? `<path d="M23 32 Q26 28 29 32" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
           <path d="M35 32 Q38 28 41 32" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
        : `<ellipse cx="26" cy="31" rx="2.6" ry="3.4" fill="${INK}"/><circle cx="25.2" cy="29.8" r="1" fill="#ffffff"/>
           <ellipse cx="38" cy="31" rx="2.6" ry="3.4" fill="${INK}"/><circle cx="37.2" cy="29.8" r="1" fill="#ffffff"/>`;
  const mouth =
    pose === "scared"
      ? `<ellipse cx="32" cy="48" rx="3" ry="3.8" fill="#7a2e4e" ${line(2)}/>`
      : pose === "wave"
        ? `<path d="M27 45 Q32 53 37 45 Z" fill="${MOUTH}" ${line(2)}/>`
        : `<path d="M28 46 Q32 50 36 46" stroke="${INK}" stroke-width="2" fill="${MOUTH}" stroke-linecap="round"/>`;
  const leftArm = pose === "scared" ? `${tube("M16 54 Q6 44 8 35", 5, RED)}${mitten(8, 31, 4.5)}` : "";
  const rightArm =
    pose === "wave"
      ? `${tube("M48 54 Q58 46 58 36", 5, RED)}${mitten(58, 31, 5.5)}`
      : pose === "scared"
        ? `${tube("M48 54 Q58 44 56 35", 5, RED)}${mitten(56, 31, 4.5)}`
        : `${tube("M46 55 Q55 59 60 57", 5, RED)}${mitten(61, 57, 4.5)}`;
  return `
    ${leftArm}
    <path d="M8 74 Q8 50 32 48 Q56 50 56 74 Z" fill="${RED}" ${line(3)}/>
    <path d="M14 70 Q14 56 24 52" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.45"/>
    <circle cx="32" cy="33" r="15" fill="${SKIN}" ${line(3)}/>
    <path d="M17 34 Q14 58 32 60 Q50 58 47 34 Q40 42 32 41 Q24 42 17 34 Z" fill="${FUR}" ${line(3)}/>
    <ellipse cx="21" cy="38" rx="3.2" ry="2.2" fill="${BLUSH}" opacity="0.85"/>
    <ellipse cx="43" cy="38" rx="3.2" ry="2.2" fill="${BLUSH}" opacity="0.85"/>
    ${mouth}
    <path d="M32 41 Q24 36 19 41 Q24 46 32 43 Q40 46 45 41 Q40 36 32 41 Z" fill="${FUR}" ${line(2.5)}/>
    <circle cx="32" cy="37" r="3.4" fill="${NOSE}" ${line(2)}/>
    ${eyes}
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
  readonly body: string;
  readonly shade: string;
  readonly trim: string;
  readonly trimDark: string;
}

const RED_SLEIGH: SleighPalette = {
  key: CharacterKeys.sleigh,
  body: RED,
  shade: RED_DARK,
  trim: GOLD,
  trimDark: GOLD_DARK,
};

const GOLD_SLEIGH: SleighPalette = {
  key: CharacterKeys.sleighGold,
  body: GOLD,
  shade: GOLD_DARK,
  trim: RED,
  trimDark: RED_DARK,
};

const SLEIGH_BODY =
  "M14 20 Q4 20 6 32 L14 58 Q17 66 26 66 L92 66 Q106 66 110 54 L114 44 Q116 36 108 36 Q100 36 96 44 L92 48 L38 48 L34 24 Q32 16 22 17 Z";

export function sleighTexture({ key, body, shade, trim, trimDark }: SleighPalette = RED_SLEIGH): ArtTexture {
  const dot = (x: number) => `<circle cx="${String(x)}" cy="58" r="3.6" fill="${trim}" ${line(2)}/>`;
  return single(
    key,
    SLEIGH.width,
    SLEIGH.height,
    `${tube("M30.5 62 L30.5 74 M86.5 62 L86.5 74", 3, trimDark)}
    ${tube("M8 74 Q3 74 5 70 M8 74 L98 74 Q117 74 117 61 Q117 53 110 53", 4, trim)}
    <path d="${SLEIGH_BODY}" fill="${body}"/>
    <path d="M9 50 Q60 59 112 47 L110 54 Q106 66 92 66 L26 66 Q17 66 14 58 Z" fill="${shade}"/>
    <path d="M14 26 Q10 28 12 36 L17 50" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.5"/>
    <path d="M44 52 L80 52" stroke="#ffffff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.4"/>
    <path d="M10 50 Q60 59 111 47" fill="none" stroke="${trim}" stroke-width="4"/>
    <path d="${SLEIGH_BODY}" fill="none" ${line(3.5)}/>
    <circle cx="108" cy="40" r="4.5" fill="${trim}" ${line(2)}/>
    ${dot(36)}${dot(58)}${dot(80)}`,
  );
}

export function sackTexture(): ArtTexture {
  return single(
    CharacterKeys.sack,
    SACK.width,
    SACK.height,
    `<g transform="rotate(-8 23 15)">
      <rect x="14" y="7" width="18" height="16" rx="3" fill="#5fe0c8" ${line(2.5)}/>
      <rect x="21" y="7" width="4" height="16" fill="#ff7eb3"/>
      <rect x="14" y="7" width="18" height="16" rx="3" fill="none" ${line(2.5)}/>
    </g>
    <g transform="rotate(12 38 12)">
      <rect x="30" y="3" width="16" height="17" rx="3" fill="#b69cff" ${line(2.5)}/>
      <rect x="36" y="3" width="4" height="17" fill="${GOLD}"/>
      <rect x="30" y="3" width="16" height="17" rx="3" fill="none" ${line(2.5)}/>
    </g>
    <path d="M8 58 Q2 34 18 22 Q32 14 46 22 Q60 34 54 58 Z" fill="#b5855c" ${line(3)}/>
    <path d="M16 24 Q32 30 48 24" fill="none" stroke="#8a5a3b" stroke-width="3" stroke-linecap="round"/>
    <path d="M14 34 Q12 44 15 52" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.35"/>
    <path d="M42 32 Q50 42 46 54" fill="none" stroke="#8a5a3b" stroke-width="3" stroke-linecap="round" opacity="0.45"/>`,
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
  const d = `M${String(hipX)} ${String(hipY)} L${String(hipX + kx)} ${String(hipY + ky)} L${String(hipX + hx)} ${String(hipY + hy)}`;
  return `${tube(d, 4, color)}<circle cx="${String(hipX + hx)}" cy="${String(hipY + hy)}" r="3" fill="${INK}"/>`;
}

const ANTLERS = "M57 6 Q54 0 50 0 M56 6 Q56 -1 60 -2 M57 4 Q52 2 50 6 M60 8 Q60 1 66 0 M61 6 Q66 4 68 6";

function reindeerFrame(pose: LegPose): string {
  const [frontA, frontB, backA, backB] = pose;
  return `
    ${leg(48, 36, frontB, BROWN_DARK)}
    ${leg(18, 36, backB, BROWN_DARK)}
    <path d="M7 26 Q0 22 4 17 Q11 19 13 25 Z" fill="${FUR}" ${line(2.5)}/>
    <path d="M46 26 Q52 14 58 12 L62 18 Q56 22 54 32 Z" fill="${BROWN}" ${line(3)}/>
    <ellipse cx="32" cy="30" rx="23" ry="12" fill="${BROWN}" ${line(3)}/>
    <ellipse cx="32" cy="35" rx="15" ry="4.5" fill="${CREAM}" opacity="0.8"/>
    <path d="M16 24 Q24 20 34 20" stroke="#ffffff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.4"/>
    ${tube(ANTLERS, 2.4, CREAM)}
    <ellipse cx="52" cy="9" rx="5" ry="2.6" transform="rotate(-25 52 9)" fill="${BROWN}" ${line(2.5)}/>
    <circle cx="60" cy="13" r="9" fill="${BROWN}" ${line(3)}/>
    <ellipse cx="67" cy="17" rx="6.5" ry="5" fill="${CREAM}" ${line(2.5)}/>
    <ellipse cx="57" cy="17" rx="2.5" ry="1.6" fill="${BLUSH}" opacity="0.85"/>
    <ellipse cx="61" cy="11" rx="1.9" ry="2.5" fill="${INK}"/><circle cx="60.5" cy="10.2" r="0.8" fill="#ffffff"/>
    <circle cx="71" cy="18" r="3" fill="${INK}"/>
    ${tube("M44 22 Q48 30 46 40", 3.5, RED)}
    <circle cx="46" cy="33" r="3.6" fill="${GOLD}" ${line(2)}/>
    ${leg(48, 36, frontA, BROWN)}
    ${leg(18, 36, backA, BROWN)}`;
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
