import type {
  BirdElement,
  ChimneyKind,
  CollectibleElement,
  HouseElement,
  LevelDefinition,
  LevelElement,
  TowerElement,
} from "../core/levels/types";

export type HouseSpec = readonly [width: number, eaveY: number, chimneyOffset: number, chimney?: ChimneyKind];

export function house(x: number, [width, eaveY, chimneyOffset, chimney = "normal"]: HouseSpec): HouseElement {
  return { kind: "house", x, width, eaveY, chimney, chimneyOffset };
}

export function houseRow(start: number, spacing: number, specs: readonly HouseSpec[]): HouseElement[] {
  return specs.map((spec, index) => house(start + index * spacing, spec));
}

export function gapCenter(row: readonly HouseElement[], index: number): number {
  const left = row[index];
  const right = row[index + 1];
  if (!left) throw new Error(`No house ${index}`);
  if (!right) return left.x + left.width + 600;
  return Math.round((left.x + left.width + right.x) / 2);
}

export const cloud = (x: number, y: number): LevelElement => ({ kind: "cloud", x, y });
export const storm = (x: number, y: number): LevelElement => ({ kind: "storm", x, y });
export const balloon = (x: number, y: number): LevelElement => ({ kind: "balloon", x, y });
export const plane = (x: number, y: number): LevelElement => ({ kind: "plane", x, y });
export const fog = (x: number, length: number): LevelElement => ({ kind: "fog", x, length });

export function bird(
  x: number,
  y: number,
  pattern: BirdElement["pattern"] = "line",
  count: BirdElement["count"] = 1,
): LevelElement {
  return { kind: "bird", x, y, pattern, count };
}

export function tower(
  centerX: number,
  width: number,
  top: number,
  style: TowerElement["style"] = "building",
): LevelElement {
  return { kind: "tower", x: Math.round(centerX - width / 2), width, top, style };
}

export function snowman(x: number, power = 900, interval = 2.4): LevelElement {
  return { kind: "snowman", x, interval, power };
}

export function wind(x: number, length: number, push: number, gust: number): LevelElement {
  return { kind: "wind", x, length, push, gust };
}

const collectible =
  (kind: CollectibleElement["kind"]) =>
  (x: number, y: number): CollectibleElement => ({ kind, x, y });

export const star = collectible("star");
export const cookie = collectible("cookie");
export const giftbox = collectible("giftbox");
export const bell = collectible("bell");

export function starArc(x: number, y: number, count = 3, spacing = 70): CollectibleElement[] {
  const middle = (count - 1) / 2;
  return Array.from({ length: count }, (_, index) =>
    star(x + index * spacing, y - Math.round(30 * (1 - ((index - middle) / (middle || 1)) ** 2))),
  );
}

export function defineLevel(
  definition: Omit<LevelDefinition, "elements"> & {
    readonly elements: readonly (LevelElement | readonly LevelElement[])[];
  },
): LevelDefinition {
  const elements = definition.elements.flat().sort((a, b) => a.x - b.x);
  return { ...definition, elements };
}
