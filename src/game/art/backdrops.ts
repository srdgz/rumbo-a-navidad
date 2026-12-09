import type { FarShape, NearShape } from "../style";
import { hex, single, type ArtTexture } from "./svg";

export const FAR = { width: 860, height: 220 } as const;
export const NEAR = { width: 820, height: 220 } as const;
export const GROUND_ART = { width: 256, height: 28 } as const;
export const MOON = { size: 180 } as const;

export const BackdropKeys = {
  ground: "art-ground",
  moon: "art-moon",
  far: (shape: FarShape, color: number) => `art-far-${shape}-${hex(color)}`,
  near: (shape: NearShape, color: number) => `art-near-${shape}-${hex(color)}`,
} as const;

const WINDOW = "#ffb347";
const SNOW = "#f4f7fb";

function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function lighten(color: number, amount: number): string {
  const channel = (shift: number) => {
    const value = (color >> shift) & 0xff;
    return Math.min(255, Math.round(value + (255 - value) * amount));
  };
  return hex((channel(16) << 16) | (channel(8) << 8) | channel(0));
}

function wrapped(width: number, draw: (offset: number) => string): string {
  return [-width, 0, width].map(draw).join("");
}

function far(shape: FarShape, color: number): string {
  const { width: W, height: H } = FAR;
  const base = hex(color);
  const top = lighten(color, 0.12);
  const defs = `<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${base}"/></linearGradient></defs>`;
  switch (shape) {
    case "hills":
      return (
        defs +
        wrapped(W, (o) =>
          [
            [120, 160, 120],
            [430, 200, 95],
            [720, 150, 130],
          ]
            .map(
              ([cx = 0, rx = 0, ry = 0]) =>
                `<ellipse cx="${String(cx + o)}" cy="${String(H)}" rx="${String(rx)}" ry="${String(ry)}" fill="url(#f)"/>
                 <path d="M${String(cx + o - rx * 0.45)} ${String(H - ry * 0.9)} Q${String(cx + o)} ${String(H - ry - 4)} ${String(cx + o + rx * 0.45)} ${String(H - ry * 0.9)}" stroke="${SNOW}" stroke-opacity="0.35" stroke-width="6" fill="none" stroke-linecap="round"/>`,
            )
            .join(""),
        )
      );
    case "mountains":
      return (
        defs +
        wrapped(W, (o) =>
          [
            [0, 340, 200],
            [250, 300, 150],
            [480, 380, 215],
            [740, 260, 140],
          ]
            .map(([x = 0, w = 0, h = 0]) => {
              const px = x + o + w / 2;
              const left = x + o;
              const right = x + o + w;
              return `<path d="M${String(left)} ${String(H)} L${String(px)} ${String(H - h)} L${String(right)} ${String(H)} Z" fill="url(#f)"/>
                <path d="M${String(px)} ${String(H - h)} L${String(right)} ${String(H)} L${String(px + w * 0.1)} ${String(H)} Z" fill="#000" opacity="0.15"/>
                <path d="M${String(px - w * 0.13)} ${String(H - h * 0.74)} L${String(px)} ${String(H - h)} L${String(px + w * 0.13)} ${String(H - h * 0.74)} L${String(px + w * 0.06)} ${String(H - h * 0.68)} L${String(px)} ${String(H - h * 0.76)} L${String(px - w * 0.06)} ${String(H - h * 0.68)} Z" fill="${SNOW}" opacity="0.85"/>`;
            })
            .join(""),
        )
      );
    case "sea": {
      const rand = random(7);
      const waves = Array.from({ length: 22 }, () => {
        const x = Math.round(rand() * (W - 60));
        const y = Math.round(H - 80 + rand() * 70);
        return `<path d="M${String(x)} ${String(y)} q8 -4 16 0 t16 0" stroke="${SNOW}" stroke-opacity="0.22" stroke-width="2" fill="none"/>`;
      }).join("");
      const shimmer = Array.from(
        { length: 7 },
        (_, i) =>
          `<rect x="${String(600 - i * 3)}" y="${String(H - 84 + i * 11)}" width="${String(30 + i * 6)}" height="3" rx="1.5" fill="#ffd166" opacity="${String(0.5 - i * 0.05)}"/>`,
      ).join("");
      return `${defs}<rect x="0" y="${String(H - 90)}" width="${String(W)}" height="90" fill="url(#f)"/>
        <rect x="0" y="${String(H - 92)}" width="${String(W)}" height="3" fill="${SNOW}" opacity="0.25"/>${waves}${shimmer}`;
    }
    case "firs": {
      const rand = random(11);
      const trees: string[] = [];
      for (let x = 0; x < W; x += 55) {
        const h = 90 + Math.round(rand() * 70);
        trees.push(fir(x + 30, H, h, 60, "url(#f)", 0.45));
      }
      return defs + trees.join("");
    }
  }
}

function fir(cx: number, base: number, height: number, width: number, fill: string, snow: number): string {
  const tiers = 3;
  const parts: string[] = [];
  for (let i = 0; i < tiers; i += 1) {
    const tierTop = base - height + (height * i) / (tiers + 0.6);
    const tierBottom = tierTop + height / 2;
    const half = (width / 2) * (0.55 + (i / tiers) * 0.45);
    parts.push(
      `<path d="M${String(cx)} ${String(tierTop)} L${String(cx + half)} ${String(tierBottom)} L${String(cx - half)} ${String(tierBottom)} Z" fill="${fill}"/>`,
      `<path d="M${String(cx)} ${String(tierTop)} L${String(cx + half * 0.4)} ${String(tierTop + height * 0.12)} L${String(cx - half * 0.4)} ${String(tierTop + height * 0.12)} Z" fill="${SNOW}" opacity="${String(snow)}"/>`,
    );
  }
  return parts.join("");
}

function near(shape: NearShape, color: number): string {
  const { width: W, height: H } = NEAR;
  const body = hex(color);
  const edge = lighten(color, 0.1);
  const window = (x: number, y: number, w = 12, h = 14, alpha = 0.55) =>
    `<rect x="${String(x)}" y="${String(y)}" width="${String(w)}" height="${String(h)}" rx="1.5" fill="${WINDOW}" opacity="${String(alpha)}"/>`;
  const rand = random(shape.length * 31 + color);
  switch (shape) {
    case "town":
      return [
        { x: 10, w: 90, h: 120 },
        { x: 120, w: 70, h: 90 },
        { x: 210, w: 110, h: 140 },
        { x: 350, w: 80, h: 100 },
        { x: 450, w: 120, h: 130 },
        { x: 600, w: 70, h: 85 },
        { x: 690, w: 100, h: 115 },
      ]
        .map((b, i) => {
          const top = H - b.h;
          const lit = rand() > 0.3;
          return `<rect x="${String(b.x + b.w * 0.65)}" y="${String(top + 2)}" width="12" height="24" fill="${body}"/>
            <rect x="${String(b.x)}" y="${String(top + 30)}" width="${String(b.w)}" height="${String(b.h - 30)}" fill="${body}"/>
            <path d="M${String(b.x - 8)} ${String(top + 32)} L${String(b.x + b.w / 2)} ${String(top)} L${String(b.x + b.w + 8)} ${String(top + 32)} Z" fill="${edge}"/>
            <path d="M${String(b.x - 6)} ${String(top + 30)} L${String(b.x + b.w / 2)} ${String(top + 2)} L${String(b.x + b.w + 6)} ${String(top + 30)}" stroke="${SNOW}" stroke-opacity="0.55" stroke-width="5" fill="none" stroke-linejoin="round"/>
            ${window(b.x + 16, top + 48, 12, 14, lit ? 0.6 : 0.2)}
            ${window(b.x + b.w - 28, top + 48, 12, 14, i % 2 === 0 ? 0.55 : 0.2)}
            ${b.h > 110 ? window(b.x + b.w / 2 - 6, top + 80, 12, 14, 0.45) : ""}`;
        })
        .join("");
    case "firs": {
      const trees: string[] = [];
      for (let x = 0; x < W; x += 70) {
        const tall = 110 + Math.round(rand() * 80);
        trees.push(fir(x + 35, H, tall, 70, body, 0.6));
      }
      return trees.join("");
    }
    case "towers":
      return [
        { x: 0, w: 80, h: 200 },
        { x: 95, w: 60, h: 150 },
        { x: 170, w: 100, h: 215 },
        { x: 290, w: 70, h: 170 },
        { x: 380, w: 110, h: 190 },
        { x: 510, w: 60, h: 140 },
        { x: 590, w: 90, h: 210 },
        { x: 700, w: 110, h: 165 },
      ]
        .map((b) => {
          const top = H - b.h;
          const windows: string[] = [];
          for (let y = top + 16; y < H - 20; y += 28) {
            for (let x = b.x + 12; x < b.x + b.w - 14; x += 24) {
              if (rand() > 0.35) windows.push(window(x, y, 10, 12, 0.25 + rand() * 0.4));
            }
          }
          return `<rect x="${String(b.x)}" y="${String(top)}" width="${String(b.w)}" height="${String(b.h)}" fill="${body}"/>
            <rect x="${String(b.x)}" y="${String(top)}" width="${String(b.w)}" height="6" fill="${edge}"/>
            <rect x="${String(b.x - 2)}" y="${String(top - 4)}" width="${String(b.w + 4)}" height="6" rx="3" fill="${SNOW}" opacity="0.6"/>
            ${windows.join("")}`;
        })
        .join("");
    case "boats":
      return `<rect x="0" y="${String(H - 40)}" width="${String(W)}" height="40" fill="${body}"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${String(i * 105 + 20)}" y="${String(H - 52)}" width="8" height="14" fill="${edge}"/>`).join("")}
        ${[60, 330, 600]
          .map(
            (
              x,
            ) => `<path d="M${String(x)} ${String(H - 66)} L${String(x + 140)} ${String(H - 66)} L${String(x + 118)} ${String(H - 38)} L${String(x + 10)} ${String(H - 38)} Z" fill="${edge}"/>
              <rect x="${String(x + 18)}" y="${String(H - 88)}" width="60" height="22" fill="${body}"/>
              <rect x="${String(x + 62)}" y="${String(H - 180)}" width="5" height="114" fill="${body}"/>
              <path d="M${String(x + 68)} ${String(H - 176)} L${String(x + 68)} ${String(H - 92)} L${String(x + 128)} ${String(H - 92)} Z" fill="${SNOW}" opacity="0.25"/>
              ${window(x + 26, H - 82, 10, 10, 0.6)}${window(x + 44, H - 82, 10, 10, 0.4)}
              <circle cx="${String(x + 64)}" cy="${String(H - 182)}" r="3" fill="#ff6b6b"/>`,
          )
          .join("")}`;
    case "farms":
      return `${[40, 440]
        .map(
          (x) => `<rect x="${String(x)}" y="${String(H - 110)}" width="150" height="110" fill="${body}"/>
            <path d="M${String(x - 12)} ${String(H - 108)} L${String(x + 75)} ${String(H - 170)} L${String(x + 162)} ${String(H - 108)} Z" fill="${edge}"/>
            <path d="M${String(x - 10)} ${String(H - 110)} L${String(x + 75)} ${String(H - 168)} L${String(x + 160)} ${String(H - 110)}" stroke="${SNOW}" stroke-opacity="0.5" stroke-width="6" fill="none"/>
            <path d="M${String(x + 55)} ${String(H)} V${String(H - 60)} H${String(x + 95)} V${String(H)} M${String(x + 55)} ${String(H - 60)} L${String(x + 95)} ${String(H)} M${String(x + 95)} ${String(H - 60)} L${String(x + 55)} ${String(H)}" stroke="${edge}" stroke-width="4" fill="none"/>
            <rect x="${String(x + 190)}" y="${String(H - 160)}" width="40" height="160" fill="${body}"/>
            <circle cx="${String(x + 210)}" cy="${String(H - 160)}" r="20" fill="${edge}"/>
            ${window(x + 20, H - 84, 24, 20, 0.5)}`,
        )
        .join("")}
        ${Array.from({ length: Math.ceil(W / 26) }, (_, i) => `<rect x="${String(i * 26)}" y="${String(H - 24)}" width="6" height="24" fill="${body}"/>`).join("")}
        <rect x="0" y="${String(H - 18)}" width="${String(W)}" height="4" fill="${body}"/>`;
  }
}

export function farTexture(shape: FarShape, color: number): ArtTexture {
  return single(BackdropKeys.far(shape, color), FAR.width, FAR.height, far(shape, color));
}

export function nearTexture(shape: NearShape, color: number): ArtTexture {
  return single(BackdropKeys.near(shape, color), NEAR.width, NEAR.height, near(shape, color));
}

export function groundTexture(): ArtTexture {
  const { width: W, height: H } = GROUND_ART;
  const rand = random(3);
  const glints = Array.from(
    { length: 10 },
    () =>
      `<circle cx="${String(Math.round(rand() * W))}" cy="${String(10 + Math.round(rand() * 14))}" r="1.2" fill="#fff"/>`,
  ).join("");
  return single(
    BackdropKeys.ground,
    W,
    H,
    `<path d="M0 8 Q32 0 64 6 Q100 12 136 5 Q176 -1 212 6 Q236 10 256 8 V${String(H)} H0 Z" fill="${SNOW}"/>
    <path d="M0 ${String(H - 6)} Q64 ${String(H - 10)} 128 ${String(H - 6)} Q192 ${String(H - 2)} 256 ${String(H - 6)} V${String(H)} H0 Z" fill="#d7e2f0"/>
    ${glints}`,
  );
}

export function moonTexture(): ArtTexture {
  const { size } = MOON;
  const c = size / 2;
  return single(
    BackdropKeys.moon,
    size,
    size,
    `<defs>
      <radialGradient id="glow"><stop offset="0.3" stop-color="#ffd166" stop-opacity="0.28"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
      <radialGradient id="disc" cx="0.4" cy="0.35"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe5ee"/></radialGradient>
    </defs>
    <circle cx="${String(c)}" cy="${String(c)}" r="${String(c)}" fill="url(#glow)"/>
    <circle cx="${String(c)}" cy="${String(c)}" r="48" fill="url(#disc)"/>
    <circle cx="${String(c - 18)}" cy="${String(c - 12)}" r="9" fill="#cfd8e4"/>
    <circle cx="${String(c + 14)}" cy="${String(c + 18)}" r="6" fill="#cfd8e4"/>
    <circle cx="${String(c + 20)}" cy="${String(c - 16)}" r="4" fill="#cfd8e4"/>
    <circle cx="${String(c - 8)}" cy="${String(c + 22)}" r="3.5" fill="#cfd8e4"/>`,
  );
}
