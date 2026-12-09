import { shrink, type Rect } from "./geometry";

export const SLEIGH_BOUNDS = { left: -50, top: -44, width: 231, height: 69 } as const;
export const SLEIGH_HITBOX_FACTOR = 0.7;

export function sleighBounds(x: number, y: number): Rect {
  return {
    x: x + SLEIGH_BOUNDS.left,
    y: y + SLEIGH_BOUNDS.top,
    width: SLEIGH_BOUNDS.width,
    height: SLEIGH_BOUNDS.height,
  };
}

export function sleighHitbox(x: number, y: number): Rect {
  return shrink(sleighBounds(x, y), SLEIGH_HITBOX_FACTOR);
}

export const GIFT_DROP_OFFSET_Y = 14;
