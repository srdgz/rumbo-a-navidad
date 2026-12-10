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

const SNOW = "#ffffff";
const SNOW_SHADE = "#d9defa";
const INK = "#3b2250";
const RED = "#ff4d63";
const RED_DARK = "#d6334c";
const FEATHER = "#e6ecff";
const FEATHER_DARK = "#b8c4f0";
const BEAK = "#ffb347";
const BLUSH = "#ff9aa8";
const WOOD = "#b5855c";

const line = (width: number) =>
  `stroke="${INK}" stroke-width="${String(width)}" stroke-linejoin="round" stroke-linecap="round"`;

function tube(d: string, width: number, color: string): string {
  return `<path d="${d}" stroke="${INK}" stroke-width="${String(width + 4)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" stroke="${color}" stroke-width="${String(width)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function birdFrame(wingUp: boolean): string {
  const wing = wingUp ? "M30 20 Q34 1 50 3 Q44 14 42 22 Z" : "M30 24 Q36 41 50 39 Q44 30 42 24 Z";
  return `
    <path d="M50 22 L61 15 L59 24 L61 32 Z" fill="${FEATHER_DARK}" ${line(2.5)}/>
    <ellipse cx="36" cy="26" rx="19" ry="11" fill="${FEATHER}" ${line(3)}/>
    <ellipse cx="35" cy="31" rx="12" ry="4" fill="${SNOW}"/>
    <circle cx="18" cy="20" r="10" fill="${FEATHER}" ${line(3)}/>
    <path d="M9 18 L2 21 L9 24 Z" fill="${BEAK}" ${line(2)}/>
    <ellipse cx="15" cy="18.5" rx="2.2" ry="2.8" fill="${INK}"/>
    <circle cx="14.4" cy="17.4" r="0.8" fill="${SNOW}"/>
    <path d="M11 13.5 L18 15" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="21" cy="24" rx="2.4" ry="1.6" fill="${BLUSH}"/>
    ${tube("M22 27 Q28 30 30 25 M28 28 L31 35", 3, RED)}
    <path d="${wing}" fill="${FEATHER_DARK}" ${line(2.5)}/>`;
}

const envelopes = [
  ["#ff7eb3", "#fff6e9"],
  ["#5fe0c8", "#ffd54a"],
  ["#b69cff", "#ff9cc6"],
] as const;

const ENVELOPE = "M42 4 Q78 4 78 40 Q78 64 54 84 L30 84 Q6 64 6 40 Q6 4 42 4 Z";

function balloonFrame(index: number): string {
  const [main, stripe] = envelopes[index % envelopes.length] ?? envelopes[0];
  return `
    <path d="M31 86 L34 100 M53 86 L50 100" stroke="${INK}" stroke-width="2.5"/>
    <path d="${ENVELOPE}" fill="${main}"/>
    <path d="M42 4 Q56 6 56 40 Q56 66 48 84 L36 84 Q28 66 28 40 Q28 6 42 4 Z" fill="${stripe}"/>
    <path d="M42 4 Q48 8 48 40 Q48 66 44 84 L40 84 Q36 66 36 40 Q36 8 42 4 Z" fill="${main}"/>
    <path d="${ENVELOPE}" fill="none" ${line(3.5)}/>
    <path d="M18 18 Q12 32 14 46" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.55"/>
    <rect x="28" y="81" width="28" height="6" rx="3" fill="${WOOD}" ${line(2.5)}/>
    <rect x="30" y="99" width="24" height="17" rx="4" fill="${WOOD}" ${line(3)}/>
    <path d="M31 106 H53" stroke="#8a5a3b" stroke-width="2.5"/>`;
}

const CLOUD =
  "M30 86 Q4 86 6 66 Q8 48 30 48 Q32 22 60 22 Q74 4 100 8 Q128 4 140 26 Q166 20 178 44 Q204 48 202 70 Q200 88 178 88 Z";

function cloudShape(fill: string, light: string, shade: string, angry: boolean): string {
  const face = angry
    ? `<path d="M80 50 L94 56 M128 50 L114 56" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
       <ellipse cx="90" cy="62" rx="4" ry="5" fill="${INK}"/><ellipse cx="118" cy="62" rx="4" ry="5" fill="${INK}"/>
       <path d="M96 76 Q104 70 112 76" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="90" cy="60" rx="3.6" ry="4.6" fill="${INK}"/><ellipse cx="118" cy="60" rx="3.6" ry="4.6" fill="${INK}"/>
       <ellipse cx="82" cy="70" rx="5" ry="3" fill="${BLUSH}" opacity="0.7"/><ellipse cx="126" cy="70" rx="5" ry="3" fill="${BLUSH}" opacity="0.7"/>
       <path d="M99 70 Q104 74 109 70" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `
    <path d="${CLOUD}" fill="${fill}"/>
    <path d="M30 88 Q16 88 14 80 Q60 92 100 86 Q150 92 196 78 Q196 90 178 90 Z" fill="${shade}"/>
    <path d="M62 36 Q70 20 92 18 Q112 16 122 30 Q100 24 80 34 Z" fill="${light}"/>
    <path d="M146 38 Q162 34 172 46 Q160 42 150 46 Z" fill="${light}"/>
    <path d="${CLOUD}" fill="none" ${line(4)}/>
    ${face}`;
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
      `<path d="M150 30 L168 3 L186 3 L184 32 Z" fill="${RED}" ${line(3)}/>
      <path d="M168 3 L186 3 L185 10 L166 10 Z" fill="${SNOW}"/>
      <path d="M12 42 Q12 24 40 24 L176 24 Q194 26 196 40 Q194 54 176 56 L40 56 Q12 56 12 42 Z" fill="${SNOW}"/>
      <path d="M14 46 L196 44 L194 50 Q186 56 176 56 L40 56 Q18 56 14 46 Z" fill="${SNOW_SHADE}"/>
      <rect x="40" y="38" width="152" height="6" fill="${RED}"/>
      <path d="M12 42 Q12 24 40 24 L176 24 Q194 26 196 40 Q194 54 176 56 L40 56 Q12 56 12 42 Z" fill="none" ${line(3.5)}/>
      <path d="M18 34 Q22 27 34 27 L36 36 Z" fill="#7fc4ff" ${line(2.5)}/>
      ${[56, 74, 92, 110, 128, 146]
        .map((x) => `<circle cx="${String(x)}" cy="32" r="4" fill="#7fc4ff" ${line(2)}/>`)
        .join("")}
      <path d="M84 46 L120 46 L106 69 L92 69 Z" fill="${FEATHER_DARK}" ${line(3)}/>
      <path d="M160 40 L186 40 L182 48 L166 48 Z" fill="${FEATHER_DARK}" ${line(2.5)}/>`,
    ),
    single(
      ObstacleKeys.snowman,
      SNOWMAN_ART.width,
      SNOWMAN_ART.height,
      `${tube("M70 62 L91 47 M86 50 L91 42 M86 50 L96 50", 3, "#9c6438")}
      <circle cx="50" cy="95" r="27" fill="${SNOW}" ${line(3)}/>
      <path d="M28 106 Q50 120 72 106 Q68 118 50 120 Q32 118 28 106 Z" fill="${SNOW_SHADE}"/>
      <circle cx="50" cy="58" r="21" fill="${SNOW}" ${line(3)}/>
      <circle cx="50" cy="32" r="15" fill="${SNOW}" ${line(3)}/>
      <rect x="32" y="17" width="36" height="7" rx="3" fill="#4a3a6b" ${line(2.5)}/>
      <rect x="38" y="2" width="24" height="17" rx="3" fill="#4a3a6b" ${line(2.5)}/>
      <rect x="39.5" y="12" width="21" height="5" fill="${RED}"/>
      <ellipse cx="44" cy="29" rx="2.4" ry="3" fill="${INK}"/><ellipse cx="56" cy="29" rx="2.4" ry="3" fill="${INK}"/>
      <path d="M40 24.5 L47 26.5 M60 24.5 L53 26.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="40" cy="36" rx="3" ry="2" fill="${BLUSH}"/><ellipse cx="60" cy="36" rx="3" ry="2" fill="${BLUSH}"/>
      <path d="M49 33 L33 36.5 L49 37.5 Z" fill="${BEAK}" ${line(2)}/>
      <path d="M44 40 Q50 44 56 40" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M32 46 Q50 54 68 46 L68 53 Q50 60 32 53 Z" fill="${RED}" ${line(2.5)}/>
      <path d="M60 52 L66 74 L58 74 L54 54 Z" fill="${RED_DARK}" ${line(2.5)}/>
      <circle cx="50" cy="63" r="2.8" fill="${INK}"/><circle cx="50" cy="72" r="2.8" fill="${INK}"/>
      <circle cx="50" cy="88" r="3" fill="${INK}"/>`,
    ),
    single(
      ObstacleKeys.snowball,
      32,
      32,
      `<circle cx="16" cy="16" r="13" fill="${SNOW}" ${line(3)}/>
      <path d="M8 21 Q16 27 24 21" stroke="${SNOW_SHADE}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="12" cy="11" r="3" fill="${SNOW_SHADE}"/>`,
    ),
    single(ObstacleKeys.cloud, 210, 100, cloudShape("#8e97c9", "#b3bbe6", "#6f78ad", false)),
    single(ObstacleKeys.storm, 210, 100, cloudShape("#4a4580", "#625da0", "#36316a", true)),
    single(
      ObstacleKeys.bolt,
      60,
      110,
      `<path d="M36 2 L11 54 L28 54 L15 108 L51 45 L33 45 L46 2 Z" fill="#ffd54a" ${line(3.5)}/>
      <path d="M38 8 L20 48" stroke="#fff6c9" stroke-width="3.5" stroke-linecap="round"/>`,
    ),
  ];
}
