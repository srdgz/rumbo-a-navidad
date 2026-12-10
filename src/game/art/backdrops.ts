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

const WINDOW = "#ffe27a";
const WINDOW_OFF = "#3a4a9a";
const SNOW = "#ffffff";
const INK = "#3b2250";
const OUTLINE = 4;

const line = (width: number = OUTLINE) =>
  `stroke="${INK}" stroke-width="${String(width)}" stroke-linejoin="round" stroke-linecap="round"`;

function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function mix(color: number, target: number, amount: number): string {
  const channel = (shift: number) => {
    const value = (color >> shift) & 0xff;
    return Math.min(255, Math.max(0, Math.round(value + (target - value) * amount)));
  };
  return hex((channel(16) << 16) | (channel(8) << 8) | channel(0));
}

const lighten = (color: number, amount: number) => mix(color, 255, amount);
const darken = (color: number, amount: number) => mix(color, 0, amount);

function wrapped(width: number, draw: (offset: number) => string): string {
  return [-width, 0, width].map(draw).join("");
}

function far(shape: FarShape, color: number): string {
  const { width: W, height: H } = FAR;
  const base = hex(color);
  const shade = darken(color, 0.18);
  switch (shape) {
    case "hills":
      return wrapped(W, (o) =>
        [
          [120, 160, 120],
          [430, 200, 95],
          [720, 150, 130],
        ]
          .map(
            ([cx = 0, rx = 0, ry = 0]) =>
              `<ellipse cx="${String(cx + o)}" cy="${String(H + 6)}" rx="${String(rx)}" ry="${String(ry)}" fill="${base}" ${line()}/>
               <path d="M${String(cx + o + rx * 0.2)} ${String(H + 6 - ry * 0.96)} Q${String(cx + o + rx * 0.75)} ${String(H - ry * 0.55)} ${String(cx + o + rx * 0.9)} ${String(H)}" stroke="${shade}" stroke-width="16" fill="none" stroke-linecap="round" opacity="0.7"/>
               <path d="M${String(cx + o - rx * 0.45)} ${String(H + 6 - ry * 0.9)} Q${String(cx + o - rx * 0.1)} ${String(H + 6 - ry - 6)} ${String(cx + o + rx * 0.3)} ${String(H + 6 - ry * 0.94)}" stroke="${SNOW}" stroke-opacity="0.7" stroke-width="7" fill="none" stroke-linecap="round"/>`,
          )
          .join(""),
      );
    case "mountains":
      return wrapped(W, (o) =>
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
            const capY = H - h * 0.72;
            return `<path d="M${String(left)} ${String(H + 4)} L${String(px)} ${String(H - h)} L${String(right)} ${String(H + 4)} Z" fill="${base}" ${line()}/>
              <path d="M${String(px)} ${String(H - h + 4)} L${String(right - 3)} ${String(H + 2)} L${String(px + w * 0.12)} ${String(H + 2)} Z" fill="${shade}"/>
              <path d="M${String(px - w * 0.14)} ${String(capY)} L${String(px)} ${String(H - h)} L${String(px + w * 0.14)} ${String(capY)} Q${String(px + w * 0.07)} ${String(capY + 10)} ${String(px + w * 0.03)} ${String(capY + 2)} Q${String(px - w * 0.03)} ${String(capY + 12)} ${String(px - w * 0.08)} ${String(capY + 3)} Z" fill="${SNOW}" ${line(3)}/>`;
          })
          .join(""),
      );
    case "sea": {
      const rand = random(7);
      const waves = Array.from({ length: 22 }, () => {
        const x = Math.round(rand() * (W - 60));
        const y = Math.round(H - 76 + rand() * 66);
        return `<path d="M${String(x)} ${String(y)} q8 -5 16 0 t16 0" stroke="${SNOW}" stroke-opacity="0.5" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      }).join("");
      const shimmer = Array.from(
        { length: 7 },
        (_, i) =>
          `<rect x="${String(600 - i * 3)}" y="${String(H - 80 + i * 11)}" width="${String(30 + i * 6)}" height="4" rx="2" fill="${WINDOW}" opacity="${String(0.75 - i * 0.07)}"/>`,
      ).join("");
      return `<rect x="-10" y="${String(H - 90)}" width="${String(W + 20)}" height="100" fill="${base}" ${line()}/>
        <rect x="0" y="${String(H - 50)}" width="${String(W)}" height="50" fill="${shade}" opacity="0.6"/>${waves}${shimmer}`;
    }
    case "firs": {
      const rand = random(11);
      const trees: string[] = [];
      for (let x = 0; x < W; x += 55) {
        const h = 90 + Math.round(rand() * 70);
        trees.push(fir(x + 30, H, h, 60, base));
      }
      return trees.join("");
    }
  }
}

function fir(cx: number, base: number, height: number, width: number, fill: string): string {
  const top = base - height;
  const half = width / 2;
  const x = (dx: number) => String(cx + dx);
  const y = (dy: number) => String(top + dy);
  const h = height;
  const body = `M${x(0)} ${y(0)} Q${x(half * 0.2)} ${y(h * 0.22)} ${x(half * 0.62)} ${y(h * 0.42)} L${x(half * 0.32)} ${y(h * 0.42)} Q${x(half * 0.7)} ${y(h * 0.68)} ${x(half)} ${y(h * 0.9)} Q${x(0)} ${y(h * 0.98)} ${x(-half)} ${y(h * 0.9)} Q${x(-half * 0.7)} ${y(h * 0.68)} ${x(-half * 0.32)} ${y(h * 0.42)} L${x(-half * 0.62)} ${y(h * 0.42)} Q${x(-half * 0.2)} ${y(h * 0.22)} ${x(0)} ${y(0)} Z`;
  return `<rect x="${x(-5)}" y="${y(h * 0.88)}" width="10" height="${String(h * 0.14)}" rx="3" fill="#9c6438" ${line(3)}/>
    <path d="${body}" fill="${fill}" ${line()}/>
    <path d="M${x(-half * 0.22)} ${y(h * 0.16)} Q${x(0)} ${y(h * 0.08)} ${x(half * 0.2)} ${y(h * 0.17)} M${x(-half * 0.55)} ${y(h * 0.6)} Q${x(-half * 0.25)} ${y(h * 0.5)} ${x(0)} ${y(h * 0.58)} M${x(half * 0.15)} ${y(h * 0.7)} Q${x(half * 0.45)} ${y(h * 0.62)} ${x(half * 0.7)} ${y(h * 0.74)}" stroke="${SNOW}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
}

function near(shape: NearShape, color: number): string {
  const { width: W, height: H } = NEAR;
  const body = hex(color);
  const roof = lighten(color, 0.22);
  const shade = darken(color, 0.15);
  const window = (x: number, y: number, w = 12, h = 14, lit = true) =>
    `<rect x="${String(x)}" y="${String(y)}" width="${String(w)}" height="${String(h)}" rx="2" fill="${lit ? WINDOW : WINDOW_OFF}" ${line(2.5)}/>`;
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
          return `<rect x="${String(b.x + b.w * 0.65)}" y="${String(top + 4)}" width="12" height="24" fill="${body}" ${line(3)}/>
            <rect x="${String(b.x)}" y="${String(top + 30)}" width="${String(b.w)}" height="${String(b.h - 26)}" fill="${body}" ${line()}/>
            <path d="M${String(b.x - 8)} ${String(top + 32)} L${String(b.x + b.w / 2)} ${String(top)} L${String(b.x + b.w + 8)} ${String(top + 32)} Z" fill="${roof}" ${line()}/>
            <path d="M${String(b.x - 6)} ${String(top + 30)} L${String(b.x + b.w / 2)} ${String(top + 2)} L${String(b.x + b.w + 6)} ${String(top + 30)}" stroke="${SNOW}" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
            ${window(b.x + 16, top + 48, 12, 14, lit)}
            ${window(b.x + b.w - 28, top + 48, 12, 14, i % 2 === 0)}
            ${b.h > 110 ? window(b.x + b.w / 2 - 6, top + 80, 12, 14, !lit) : ""}`;
        })
        .join("");
    case "firs": {
      const trees: string[] = [];
      for (let x = 0; x < W; x += 70) {
        const tall = 110 + Math.round(rand() * 80);
        trees.push(fir(x + 35, H + 4, tall, 70, body));
      }
      return trees.join("");
    }
    case "towers":
      return [
        { x: 4, w: 76, h: 200 },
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
              const roll = rand();
              if (roll > 0.35) windows.push(window(x, y, 10, 12, roll > 0.55));
            }
          }
          return `<rect x="${String(b.x)}" y="${String(top)}" width="${String(b.w)}" height="${String(b.h + 4)}" fill="${body}" ${line()}/>
            <rect x="${String(b.x + 2)}" y="${String(top + 2)}" width="10" height="${String(b.h)}" fill="${roof}" opacity="0.6"/>
            <rect x="${String(b.x - 3)}" y="${String(top - 5)}" width="${String(b.w + 6)}" height="9" rx="4.5" fill="${SNOW}" ${line(3)}/>
            ${windows.join("")}`;
        })
        .join("");
    case "boats":
      return `<rect x="-10" y="${String(H - 40)}" width="${String(W + 20)}" height="48" fill="${body}" ${line()}/>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${String(i * 105 + 20)}" y="${String(H - 52)}" width="9" height="14" rx="2" fill="${roof}" ${line(3)}/>`).join("")}
        ${[60, 330, 600]
          .map(
            (
              x,
            ) => `<rect x="${String(x + 62)}" y="${String(H - 180)}" width="6" height="114" fill="${roof}" ${line(3)}/>
              <path d="M${String(x + 70)} ${String(H - 172)} L${String(x + 70)} ${String(H - 94)} L${String(x + 128)} ${String(H - 94)} Z" fill="${SNOW}" ${line(3)}/>
              <rect x="${String(x + 18)}" y="${String(H - 88)}" width="60" height="24" rx="3" fill="${body}" ${line(3)}/>
              <path d="M${String(x)} ${String(H - 66)} L${String(x + 140)} ${String(H - 66)} L${String(x + 118)} ${String(H - 38)} L${String(x + 10)} ${String(H - 38)} Z" fill="${roof}" ${line()}/>
              <path d="M${String(x + 8)} ${String(H - 58)} L${String(x + 132)} ${String(H - 58)}" stroke="${shade}" stroke-width="5"/>
              ${window(x + 26, H - 82, 10, 10, true)}${window(x + 44, H - 82, 10, 10, false)}
              <circle cx="${String(x + 65)}" cy="${String(H - 184)}" r="4" fill="#ff4d63" ${line(2)}/>`,
          )
          .join("")}`;
    case "farms":
      return `${Array.from({ length: Math.ceil(W / 26) }, (_, i) => `<rect x="${String(i * 26 + 4)}" y="${String(H - 26)}" width="7" height="30" rx="2" fill="${roof}" ${line(2.5)}/>`).join("")}
        <rect x="-4" y="${String(H - 20)}" width="${String(W + 8)}" height="6" fill="${roof}" ${line(2.5)}/>
        ${[40, 440]
          .map(
            (
              x,
            ) => `<rect x="${String(x + 190)}" y="${String(H - 160)}" width="40" height="164" fill="${body}" ${line()}/>
            <circle cx="${String(x + 210)}" cy="${String(H - 160)}" r="20" fill="${roof}" ${line()}/>
            <rect x="${String(x)}" y="${String(H - 110)}" width="150" height="114" fill="${body}" ${line()}/>
            <path d="M${String(x - 12)} ${String(H - 108)} L${String(x + 75)} ${String(H - 170)} L${String(x + 162)} ${String(H - 108)} Z" fill="${roof}" ${line()}/>
            <path d="M${String(x - 10)} ${String(H - 110)} L${String(x + 75)} ${String(H - 168)} L${String(x + 160)} ${String(H - 110)}" stroke="${SNOW}" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
            <rect x="${String(x + 55)}" y="${String(H - 60)}" width="40" height="64" fill="${shade}" ${line(3)}/>
            <path d="M${String(x + 55)} ${String(H - 60)} L${String(x + 95)} ${String(H)} M${String(x + 95)} ${String(H - 60)} L${String(x + 55)} ${String(H)}" stroke="${roof}" stroke-width="4"/>
            ${window(x + 20, H - 84, 24, 20, true)}`,
          )
          .join("")}`;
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
    { length: 8 },
    () =>
      `<circle cx="${String(Math.round(rand() * W))}" cy="${String(12 + Math.round(rand() * 10))}" r="1.4" fill="#d9defa"/>`,
  ).join("");
  const top = "M0 9 Q32 1 64 7 Q100 13 136 6 Q176 0 212 7 Q236 11 256 9";
  return single(
    BackdropKeys.ground,
    W,
    H,
    `<path d="${top} V${String(H)} H0 Z" fill="${SNOW}"/>
    <path d="M0 ${String(H - 7)} Q64 ${String(H - 11)} 128 ${String(H - 7)} Q192 ${String(H - 3)} 256 ${String(H - 7)} V${String(H)} H0 Z" fill="#d9defa"/>
    <path d="${top}" fill="none" ${line()}/>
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
      <radialGradient id="glow"><stop offset="0.3" stop-color="#ffe27a" stop-opacity="0.3"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="${String(c)}" cy="${String(c)}" r="${String(c)}" fill="url(#glow)"/>
    <circle cx="${String(c)}" cy="${String(c)}" r="48" fill="#fff4d6" ${line(5)}/>
    <circle cx="${String(c + 14)}" cy="${String(c - 8)}" r="9" fill="#f3e2b8"/>
    <circle cx="${String(c + 8)}" cy="${String(c + 20)}" r="6" fill="#f3e2b8"/>
    <circle cx="${String(c - 12)}" cy="${String(c + 12)}" r="4.5" fill="#f3e2b8"/>
    <path d="M${String(c - 30)} ${String(c - 20)} Q${String(c - 26)} ${String(c - 33)} ${String(c - 13)} ${String(c - 37)}" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  );
}
