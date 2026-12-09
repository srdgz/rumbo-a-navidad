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

const walls = ["#4a5f88", "#5d5578", "#4c6a6a", "#6e5a55", "#556a8c"] as const;
const roofs = ["#8a3434", "#2f5a46", "#6b3f6e", "#7a4a2e", "#34507a"] as const;
const doors = ["#2f8f5b", "#a82a2f", "#3f5f9a", "#6b4a2e"] as const;
const bulbs = ["#ff6b6b", "#ffd166", "#6be3a0", "#7fb8ff"] as const;

const patterns = `
  <pattern id="brick" width="24" height="14" patternUnits="userSpaceOnUse">
    <rect width="24" height="14" fill="#a3573a"/>
    <path d="M0 0.7 H24 M0 7.7 H24 M12 0 V7 M0 7 V14 M24 7 V14" stroke="#7d4530" stroke-width="1.4"/>
  </pattern>
  <pattern id="brickDim" width="24" height="14" patternUnits="userSpaceOnUse">
    <rect width="24" height="14" fill="#7d4a36"/>
    <path d="M0 0.7 H24 M0 7.7 H24 M12 0 V7 M0 7 V14 M24 7 V14" stroke="#5e3426" stroke-width="1.4"/>
  </pattern>
  <pattern id="chimneyBrick" width="20" height="16" patternUnits="userSpaceOnUse">
    <rect width="20" height="16" fill="#9c5a3c"/>
    <path d="M0 1 H20 M0 9 H20 M10 1 V9 M0 9 V16 M20 9 V16" stroke="#7d4530" stroke-width="1.6"/>
  </pattern>
  <pattern id="tiles" width="16" height="10" patternUnits="userSpaceOnUse">
    <rect width="16" height="10" fill="#b5442f"/>
    <path d="M0 10 Q4 3 8 10 Q12 3 16 10" fill="none" stroke="#8a2f22" stroke-width="1.6"/>
  </pattern>
  <pattern id="tilesDim" width="16" height="10" patternUnits="userSpaceOnUse">
    <rect width="16" height="10" fill="#8a3a2c"/>
    <path d="M0 10 Q4 3 8 10 Q12 3 16 10" fill="none" stroke="#66281e" stroke-width="1.6"/>
  </pattern>
  <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/>
  </linearGradient>`;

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
  const wallFill = home ? "url(#brick)" : pick(walls, id);
  const roofFill = home ? "url(#tiles)" : pick(roofs, id);
  const wallLeft = house.left + 12;
  const wallRight = house.right - 12;
  const { chimney } = house;

  const parts: string[] = [`<defs>${patterns}</defs>`];
  if (home) parts.push(neighbours(house, X, Y));

  parts.push(
    `<rect x="${X(chimney.left)}" y="${Y(chimney.topY)}" width="${n(CHIMNEY_WIDTH)}" height="${n(house.eaveY - chimney.topY)}" fill="url(#chimneyBrick)"/>`,
    `<rect x="${X(wallLeft)}" y="${Y(house.eaveY)}" width="${n(wallRight - wallLeft)}" height="${n(GROUND_Y - house.eaveY + 2)}" fill="${wallFill}"/>`,
    `<rect x="${X(wallLeft)}" y="${Y(house.eaveY)}" width="${n(wallRight - wallLeft)}" height="${n(GROUND_Y - house.eaveY + 2)}" fill="url(#shade)"/>`,
  );

  const roofPoints = `${X(house.left - 6)},${Y(house.eaveY + 4)} ${X(house.peakX)},${Y(house.peakY - 2)} ${X(house.right + 6)},${Y(house.eaveY + 4)}`;
  parts.push(`<polygon points="${roofPoints}" fill="${roofFill}"/>`);
  if (!home) {
    for (let y = house.peakY + 14; y < house.eaveY; y += 13) {
      const t = (y - house.peakY) / (house.eaveY - house.peakY);
      const half = ((house.right - house.left) / 2 + 6) * t;
      parts.push(
        `<path d="M${X(house.peakX - half)} ${Y(y)} H${X(house.peakX + half)}" stroke="#000" stroke-opacity="0.18" stroke-width="2"/>`,
      );
    }
  }
  parts.push(
    `<path d="M${X(house.left - 6)} ${Y(house.eaveY + 4)} H${X(house.right + 6)}" stroke="#000" stroke-opacity="0.3" stroke-width="5"/>`,
    `<polyline points="${X(house.left - 4)},${Y(house.eaveY)} ${X(house.peakX)},${Y(house.peakY - 4)} ${X(house.right + 4)},${Y(house.eaveY)}" fill="none" stroke="#f4f7fb" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`,
  );
  for (const [dx, r] of [
    [0.22, 4],
    [0.4, 3],
    [0.68, 4.5],
    [0.84, 3],
  ] as const) {
    const x = house.left + (house.right - house.left) * dx;
    const roofY =
      x <= house.peakX
        ? house.eaveY - ((x - house.left) / (house.peakX - house.left)) * 60
        : house.eaveY - ((house.right - x) / (house.right - house.peakX)) * 60;
    parts.push(`<circle cx="${X(x)}" cy="${Y(roofY + 4)}" r="${n(r)}" fill="#f4f7fb"/>`);
  }
  parts.push(
    `<rect x="${X(chimney.left - 5)}" y="${Y(chimney.topY - 6)}" width="${n(CHIMNEY_WIDTH + 10)}" height="12" rx="6" fill="#f4f7fb"/>`,
  );

  const doorX = house.peakX - 16;
  const doorTop = GROUND_Y - 52;
  parts.push(
    `<rect x="${X(doorX - 4)}" y="${Y(doorTop - 4)}" width="40" height="58" rx="15" fill="#000" opacity="0.25"/>`,
    `<path d="M${X(doorX)} ${Y(GROUND_Y)} V${Y(doorTop + 14)} Q${X(doorX)} ${Y(doorTop)} ${X(doorX + 16)} ${Y(doorTop)} Q${X(doorX + 32)} ${Y(doorTop)} ${X(doorX + 32)} ${Y(doorTop + 14)} V${Y(GROUND_Y)} Z" fill="${home ? "#2f8f5b" : pick(doors, id)}"/>`,
    `<circle cx="${X(doorX + 25)}" cy="${Y(GROUND_Y - 24)}" r="2.2" fill="#ffd166"/>`,
    `<circle cx="${X(house.peakX)}" cy="${Y(doorTop + 18)}" r="8" fill="none" stroke="#2f8f5b" stroke-width="5"/>`,
    `<circle cx="${X(house.peakX - 4)}" cy="${Y(doorTop + 13)}" r="1.6" fill="#d63a3a"/>`,
    `<circle cx="${X(house.peakX + 5)}" cy="${Y(doorTop + 20)}" r="1.6" fill="#d63a3a"/>`,
    `<path d="M${X(house.peakX - 4)} ${Y(doorTop + 26)} L${X(house.peakX)} ${Y(doorTop + 24)} L${X(house.peakX + 4)} ${Y(doorTop + 26)} L${X(house.peakX)} ${Y(doorTop + 28)} Z" fill="#d63a3a"/>`,
  );

  for (const top of windowTops) {
    parts.push(
      `<rect x="${X(top.x - 3)}" y="${Y(top.y - 3)}" width="${n(WINDOW.width + 6)}" height="${n(WINDOW.height + 6)}" rx="2" fill="#1a2540"/>`,
      `<rect x="${X(top.x)}" y="${Y(top.y)}" width="${n(WINDOW.width)}" height="${n(WINDOW.height)}" fill="#24324f"/>`,
      `<path d="M${X(top.x + 3)} ${Y(top.y + 3)} L${X(top.x + 10)} ${Y(top.y + 3)} L${X(top.x + 3)} ${Y(top.y + 12)} Z" fill="#fff" opacity="0.12"/>`,
      `<path d="M${X(top.x + WINDOW.width / 2)} ${Y(top.y)} V${Y(top.y + WINDOW.height)} M${X(top.x)} ${Y(top.y + WINDOW.height / 2)} H${X(top.x + WINDOW.width)}" stroke="#1a2540" stroke-width="2.4"/>`,
      `<rect x="${X(top.x - 5)}" y="${Y(top.y + WINDOW.height + 1)}" width="${n(WINDOW.width + 10)}" height="5" rx="2.5" fill="#f4f7fb"/>`,
    );
  }

  if (home || id % 2 === 0) parts.push(lights(wallLeft, wallRight, house.eaveY + 9, X, Y));
  if (home) {
    parts.push(
      `<circle cx="${X(house.peakX)}" cy="${Y(doorTop - 10)}" r="5" fill="#ffd166"/>`,
      `<circle cx="${X(house.peakX)}" cy="${Y(doorTop - 10)}" r="12" fill="#ffd166" opacity="0.25"/>`,
      `<rect x="${X(doorX - 6)}" y="${Y(GROUND_Y - 4)}" width="44" height="6" rx="2" fill="#a82a2f"/>`,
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
    `<path d="M${X(left)} ${Y(y)} Q${X((left + right) / 2)} ${Y(y + 10)} ${X(right)} ${Y(y)}" fill="none" stroke="#1b2333" stroke-width="1.4"/>`,
  ];
  const count = Math.max(5, Math.round((right - left) / 22));
  for (let i = 0; i <= count; i += 1) {
    const t = i / count;
    const x = left + (right - left) * t;
    const sag = 20 * t * (1 - t);
    parts.push(`<circle cx="${X(x)}" cy="${Y(y + sag + 3)}" r="3.2" fill="${pick(bulbs, i)}"/>`);
  }
  return parts.join("");
}

function neighbours(house: House, X: (x: number) => string, Y: (y: number) => string): string {
  const eave = house.eaveY + 12;
  const ridge = house.eaveY - 28;
  const leftEdge = house.left - HOME_MARGIN;
  const rightEdge = house.right + HOME_MARGIN;
  const block = (from: number, to: number, roofFrom: number, roofTo: number) => `
    <rect x="${X(from)}" y="${Y(eave)}" width="${n(to - from)}" height="${n(GROUND_Y - eave + 2)}" fill="url(#brickDim)"/>
    <polygon points="${X(roofFrom)},${Y(eave + 2)} ${X(roofFrom)},${Y(ridge)} ${X(roofTo)},${Y(ridge)} ${X(roofTo)},${Y(eave + 2)}" fill="url(#tilesDim)"/>
    <path d="M${X(roofFrom)} ${Y(ridge + 2)} H${X(roofTo)}" stroke="#f4f7fb" stroke-width="6" stroke-linecap="round"/>
    <rect x="${X(from)}" y="${Y(eave)}" width="${n(to - from)}" height="${n(GROUND_Y - eave + 2)}" fill="#0b1d3a" opacity="0.35"/>`;
  const window = (x: number) =>
    `<rect x="${X(x)}" y="${Y(eave + 22)}" width="24" height="28" fill="#ffb347" opacity="0.55"/>
     <path d="M${X(x + 12)} ${Y(eave + 22)} V${Y(eave + 50)} M${X(x)} ${Y(eave + 36)} H${X(x + 24)}" stroke="#5e3426" stroke-width="2"/>`;
  return `${block(leftEdge, house.left + 12, leftEdge, house.left + 2)}
    ${block(house.right - 12, rightEdge, house.right - 2, rightEdge)}
    ${window(leftEdge + 50)}
    ${window(rightEdge - 74)}`;
}
