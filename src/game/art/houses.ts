import { CHIMNEY_WIDTH, type House } from "../../core/house";
import type { Point } from "../../core/geometry";
import { GROUND_Y } from "../../core/world";
import { pick, svgDocument, type ArtTexture } from "./svg";

export interface HouseArt {
  readonly texture: ArtTexture;
  readonly x: number;
  readonly y: number;
  readonly windows: readonly Point[];
}

const WINDOW = { width: 26, height: 30, inset: 32, drop: 28 } as const;
const NORMAL_MARGIN = 16;
const HOME_MARGIN = 150;

const INK = "#3b2250";
const SNOW = "#ffffff";
const GLASS = "#3a4a9a";
const KNOB = "#ffd54a";
const WREATH = "#2fb9a1";
const BERRY = "#ff4d63";

interface Palette {
  readonly wall: string;
  readonly wallShade: string;
  readonly roof: string;
  readonly roofShade: string;
  readonly door: string;
}

const palettes: readonly [Palette, ...Palette[]] = [
  { wall: "#ffc9a3", wallShade: "#f2a57e", roof: "#ff4d63", roofShade: "#d6334c", door: "#5fe0c8" },
  { wall: "#8ef0de", wallShade: "#5fe0c8", roof: "#b69cff", roofShade: "#8a6df0", door: "#ff7eb3" },
  { wall: "#ffb3d1", wallShade: "#ff8fbd", roof: "#2fb9a1", roofShade: "#1f9483", door: "#ffd54a" },
  { wall: "#ffe27a", wallShade: "#f5c84a", roof: "#e0508e", roofShade: "#b93a72", door: "#b69cff" },
  { wall: "#d2c2ff", wallShade: "#b69cff", roof: "#f0a92e", roofShade: "#cf8a1c", door: "#ff4d63" },
];

const HOME: Palette = {
  wall: "#ffc9a3",
  wallShade: "#f2a57e",
  roof: "#ff4d63",
  roofShade: "#d6334c",
  door: "#3fbf7f",
};
const bulbs = ["#ffd54a", "#ff7eb3", "#5fe0c8", "#b69cff"] as const;

const patterns = `
  <pattern id="brick" width="24" height="14" patternUnits="userSpaceOnUse">
    <rect width="24" height="14" fill="#ffc9a3"/>
    <path d="M0 0.7 H24 M0 7.7 H24 M12 0 V7 M0 7 V14 M24 7 V14" stroke="#e8a27c" stroke-width="2"/>
  </pattern>
  <pattern id="brickDim" width="24" height="14" patternUnits="userSpaceOnUse">
    <rect width="24" height="14" fill="#c99a8a"/>
    <path d="M0 0.7 H24 M0 7.7 H24 M12 0 V7 M0 7 V14 M24 7 V14" stroke="#a87b70" stroke-width="2"/>
  </pattern>
  <pattern id="tiles" width="16" height="10" patternUnits="userSpaceOnUse">
    <rect width="16" height="10" fill="#ff4d63"/>
    <path d="M0 10 Q4 3 8 10 Q12 3 16 10" fill="none" stroke="#d6334c" stroke-width="2"/>
  </pattern>
  <pattern id="tilesDim" width="16" height="10" patternUnits="userSpaceOnUse">
    <rect width="16" height="10" fill="#c0506a"/>
    <path d="M0 10 Q4 3 8 10 Q12 3 16 10" fill="none" stroke="#9c3d55" stroke-width="2"/>
  </pattern>`;

const line = (width: number) =>
  `stroke="${INK}" stroke-width="${String(width)}" stroke-linejoin="round" stroke-linecap="round"`;

function n(value: number): string {
  return String(Math.round(value * 10) / 10);
}

export function houseTextureKey(house: House): string {
  const width = house.right - house.left;
  const offset = house.chimney.centerX - house.left;
  return `art-house-${n(width)}-${n(house.eaveY)}-${n(offset)}-${house.chimney.kind}-${String(house.id % 20)}`;
}

export function houseArt(house: House): HouseArt {
  const home = house.chimney.kind === "special";
  const margin = home ? HOME_MARGIN : NORMAL_MARGIN;
  const ox = house.left - margin;
  const oy = house.chimney.topY - 16;
  const width = house.right - house.left + margin * 2;
  const height = GROUND_Y + 2 - oy;
  const X = (x: number) => n(x - ox);
  const Y = (y: number) => n(y - oy);

  const windowTops: Point[] = [
    { x: house.left + WINDOW.inset, y: house.eaveY + WINDOW.drop },
    { x: house.right - WINDOW.inset - WINDOW.width, y: house.eaveY + WINDOW.drop },
  ];
  const id = house.id;
  const palette = home ? HOME : pick(palettes, id);
  const wallFill = home ? "url(#brick)" : palette.wall;
  const roofFill = home ? "url(#tiles)" : palette.roof;
  const wallLeft = house.left + 12;
  const wallRight = house.right - 12;
  const wallHeight = GROUND_Y - house.eaveY + 2;
  const { chimney } = house;

  const parts: string[] = [`<defs>${patterns}</defs>`];
  if (home) parts.push(neighbours(house, X, Y));

  const chimneyHeight = house.eaveY - chimney.topY;
  parts.push(
    `<rect x="${X(chimney.left)}" y="${Y(chimney.topY)}" width="${n(CHIMNEY_WIDTH)}" height="${n(chimneyHeight)}" rx="4" fill="#ffc9a3" ${line(4)}/>`,
    `<rect x="${X(chimney.right - 10)}" y="${Y(chimney.topY + 6)}" width="7" height="${n(chimneyHeight - 8)}" fill="#f2a57e"/>`,
    `<path d="M${X(chimney.left + 2)} ${Y(chimney.topY + 20)} H${X(chimney.right - 2)} M${X(chimney.left + 2)} ${Y(chimney.topY + 34)} H${X(chimney.right - 2)} M${X(chimney.centerX)} ${Y(chimney.topY + 20)} V${Y(chimney.topY + 34)}" stroke="#e8a27c" stroke-width="3"/>`,
    `<rect x="${X(wallLeft)}" y="${Y(house.eaveY)}" width="${n(wallRight - wallLeft)}" height="${n(wallHeight)}" fill="${wallFill}"/>`,
    `<rect x="${X(wallLeft)}" y="${Y(GROUND_Y - 22)}" width="${n(wallRight - wallLeft)}" height="24" fill="${palette.wallShade}" opacity="${home ? "0.5" : "0.8"}"/>`,
    `<rect x="${X(wallLeft)}" y="${Y(house.eaveY)}" width="${n(wallRight - wallLeft)}" height="${n(wallHeight + 6)}" fill="none" ${line(5)}/>`,
  );

  const eave = (dx: number, dy: number) => `${X(house.left - dx)},${Y(house.eaveY + dy)}`;
  const eaveRight = (dx: number, dy: number) => `${X(house.right + dx)},${Y(house.eaveY + dy)}`;
  const roofPoints = `${eave(6, 4)} ${X(house.peakX)},${Y(house.peakY - 2)} ${eaveRight(6, 4)}`;
  parts.push(`<polygon points="${roofPoints}" fill="${roofFill}" ${line(5)}/>`);
  if (!home) {
    parts.push(
      `<path d="M${X(house.peakX + 10)} ${Y(house.peakY + 12)} L${X(house.right - 8)} ${Y(house.eaveY - 4)}" stroke="${palette.roofShade}" stroke-width="7" stroke-linecap="round"/>`,
    );
  }
  const snow = `${X(house.left - 4)},${Y(house.eaveY)} ${X(house.peakX)},${Y(house.peakY - 4)} ${X(house.right + 4)},${Y(house.eaveY)}`;
  parts.push(
    `<polyline points="${snow}" fill="none" stroke="${INK}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>`,
    `<polyline points="${snow}" fill="none" stroke="${SNOW}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`,
  );
  for (const [dx, r] of [
    [0.22, 5],
    [0.4, 3.5],
    [0.68, 5.5],
    [0.84, 3.5],
  ] as const) {
    const x = house.left + (house.right - house.left) * dx;
    const roofY =
      x <= house.peakX
        ? house.eaveY - ((x - house.left) / (house.peakX - house.left)) * 60
        : house.eaveY - ((house.right - x) / (house.right - house.peakX)) * 60;
    parts.push(`<circle cx="${X(x)}" cy="${Y(roofY + 5)}" r="${n(r)}" fill="${SNOW}" ${line(3)}/>`);
  }
  parts.push(
    `<polyline points="${snow}" fill="none" stroke="${SNOW}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`,
    `<rect x="${X(chimney.left - 6)}" y="${Y(chimney.topY - 7)}" width="${n(CHIMNEY_WIDTH + 12)}" height="13" rx="6.5" fill="${SNOW}" ${line(4)}/>`,
  );

  const doorX = house.peakX - 16;
  const doorTop = GROUND_Y - 52;
  const doorPath = `M${X(doorX)} ${Y(GROUND_Y + 2)} V${Y(doorTop + 14)} Q${X(doorX)} ${Y(doorTop)} ${X(doorX + 16)} ${Y(doorTop)} Q${X(doorX + 32)} ${Y(doorTop)} ${X(doorX + 32)} ${Y(doorTop + 14)} V${Y(GROUND_Y + 2)}`;
  parts.push(
    `<path d="${doorPath} Z" fill="${palette.door}" ${line(4)}/>`,
    `<circle cx="${X(doorX + 25)}" cy="${Y(GROUND_Y - 24)}" r="3" fill="${KNOB}" ${line(1.5)}/>`,
    `<circle cx="${X(house.peakX)}" cy="${Y(doorTop + 18)}" r="8" fill="none" stroke="${INK}" stroke-width="8"/>`,
    `<circle cx="${X(house.peakX)}" cy="${Y(doorTop + 18)}" r="8" fill="none" stroke="${WREATH}" stroke-width="4.5"/>`,
    `<circle cx="${X(house.peakX - 4)}" cy="${Y(doorTop + 13)}" r="1.8" fill="${BERRY}"/>`,
    `<circle cx="${X(house.peakX + 5)}" cy="${Y(doorTop + 20)}" r="1.8" fill="${BERRY}"/>`,
    `<path d="M${X(house.peakX - 4)} ${Y(doorTop + 26)} L${X(house.peakX)} ${Y(doorTop + 24)} L${X(house.peakX + 4)} ${Y(doorTop + 26)} L${X(house.peakX)} ${Y(doorTop + 28)} Z" fill="${BERRY}" ${line(1.5)}/>`,
  );

  for (const top of windowTops) {
    parts.push(
      `<rect x="${X(top.x)}" y="${Y(top.y)}" width="${n(WINDOW.width)}" height="${n(WINDOW.height)}" rx="3" fill="${GLASS}" ${line(4)}/>`,
      `<path d="M${X(top.x + 4)} ${Y(top.y + 4)} L${X(top.x + 10)} ${Y(top.y + 4)} L${X(top.x + 4)} ${Y(top.y + 12)} Z" fill="#ffffff" opacity="0.3"/>`,
      `<path d="M${X(top.x + WINDOW.width / 2)} ${Y(top.y)} V${Y(top.y + WINDOW.height)} M${X(top.x)} ${Y(top.y + WINDOW.height / 2)} H${X(top.x + WINDOW.width)}" stroke="${INK}" stroke-width="3"/>`,
      `<rect x="${X(top.x - 5)}" y="${Y(top.y + WINDOW.height + 1)}" width="${n(WINDOW.width + 10)}" height="6" rx="3" fill="${SNOW}" ${line(2.5)}/>`,
    );
  }

  if (home || id % 2 === 0) parts.push(lights(wallLeft, wallRight, house.eaveY + 9, X, Y));
  if (home) {
    parts.push(
      `<circle cx="${X(house.peakX)}" cy="${Y(doorTop - 10)}" r="14" fill="#ffe27a" opacity="0.35"/>`,
      `<circle cx="${X(house.peakX)}" cy="${Y(doorTop - 10)}" r="6" fill="#ffe27a" ${line(2.5)}/>`,
      `<rect x="${X(doorX - 6)}" y="${Y(GROUND_Y - 5)}" width="44" height="7" rx="3" fill="${BERRY}" ${line(2.5)}/>`,
    );
  }

  return {
    texture: {
      key: houseTextureKey(house),
      frameWidth: width,
      frameHeight: height,
      frames: 1,
      svg: svgDocument(width, height, parts.join("")),
    },
    x: ox,
    y: oy,
    windows: windowTops.map((top) => ({ x: top.x + WINDOW.width / 2, y: top.y + WINDOW.height / 2 })),
  };
}

function lights(
  left: number,
  right: number,
  y: number,
  X: (x: number) => string,
  Y: (y: number) => string,
): string {
  const parts = [
    `<path d="M${X(left)} ${Y(y)} Q${X((left + right) / 2)} ${Y(y + 10)} ${X(right)} ${Y(y)}" fill="none" stroke="${INK}" stroke-width="2"/>`,
  ];
  const count = Math.max(5, Math.round((right - left) / 22));
  for (let i = 0; i <= count; i += 1) {
    const t = i / count;
    const x = left + (right - left) * t;
    const sag = 20 * t * (1 - t);
    parts.push(`<circle cx="${X(x)}" cy="${Y(y + sag + 4)}" r="3.6" fill="${pick(bulbs, i)}" ${line(1.6)}/>`);
  }
  return parts.join("");
}

function neighbours(house: House, X: (x: number) => string, Y: (y: number) => string): string {
  const eave = house.eaveY + 12;
  const ridge = house.eaveY - 28;
  const leftEdge = house.left - HOME_MARGIN;
  const rightEdge = house.right + HOME_MARGIN;
  const block = (from: number, to: number, roofFrom: number, roofTo: number) => `
    <rect x="${X(from)}" y="${Y(eave)}" width="${n(to - from)}" height="${n(GROUND_Y - eave + 6)}" fill="url(#brickDim)" ${line(4)}/>
    <polygon points="${X(roofFrom)},${Y(eave + 2)} ${X(roofFrom)},${Y(ridge)} ${X(roofTo)},${Y(ridge)} ${X(roofTo)},${Y(eave + 2)}" fill="url(#tilesDim)" ${line(4)}/>
    <path d="M${X(roofFrom)} ${Y(ridge + 1)} H${X(roofTo)}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M${X(roofFrom)} ${Y(ridge + 1)} H${X(roofTo)}" stroke="${SNOW}" stroke-width="7" stroke-linecap="round"/>`;
  const window = (x: number) =>
    `<rect x="${X(x)}" y="${Y(eave + 22)}" width="24" height="28" rx="3" fill="#ffe27a" opacity="0.85" ${line(3)}/>
     <path d="M${X(x + 12)} ${Y(eave + 22)} V${Y(eave + 50)} M${X(x)} ${Y(eave + 36)} H${X(x + 24)}" stroke="${INK}" stroke-width="2.5"/>`;
  return `${block(leftEdge + 3, house.left + 12, leftEdge + 3, house.left + 2)}
    ${block(house.right - 12, rightEdge - 3, house.right - 2, rightEdge - 3)}
    ${window(leftEdge + 50)}
    ${window(rightEdge - 74)}`;
}
