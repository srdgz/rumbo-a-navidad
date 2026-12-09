import type { Point, Rect } from "./geometry";
import { MOUTH_HALF_WIDTH, roofYAt, type House } from "./house";
import { FIXED_STEP, GRAVITY, GROUND_Y } from "./world";

export interface GiftState extends Point {
  readonly vx: number;
  readonly vy: number;
}

export interface GiftWorld {
  readonly houses: readonly House[];
  readonly solids: readonly Rect[];
}

export type GiftOutcome =
  | { readonly type: "flying" }
  | {
      readonly type: "delivered";
      readonly house: House;
      readonly perfect: boolean;
      readonly x: number;
      readonly y: number;
    }
  | { readonly type: "missed"; readonly x: number; readonly y: number };

export type GustAt = (x: number) => number;

const flying: GiftOutcome = { type: "flying" };
const still: GustAt = () => 0;

export function launchGift(x: number, y: number, vx: number): GiftState {
  return { x, y, vx, vy: 0 };
}

export function stepGift(gift: GiftState, dt: number, gust = 0): GiftState {
  const vx = gift.vx + gust * dt;
  const vy = gift.vy + GRAVITY * dt;
  return { x: gift.x + vx * dt, y: gift.y + vy * dt, vx, vy };
}

export function resolveGift(prev: Point, next: Point, world: GiftWorld): GiftOutcome {
  for (const house of world.houses) {
    const { chimney } = house;
    if (prev.y < chimney.topY && next.y >= chimney.topY) {
      const t = (chimney.topY - prev.y) / (next.y - prev.y);
      const x = prev.x + (next.x - prev.x) * t;
      const offset = Math.abs(x - chimney.centerX);
      if (offset <= MOUTH_HALF_WIDTH) {
        return { type: "delivered", house, perfect: offset <= MOUTH_HALF_WIDTH / 3, x, y: chimney.topY };
      }
    }
  }

  for (const house of world.houses) {
    const { chimney } = house;
    if (next.x >= chimney.left && next.x <= chimney.right && next.y >= chimney.topY) {
      return { type: "missed", x: next.x, y: next.y };
    }
    const roofY = roofYAt(house, next.x);
    if (roofY !== null && next.y >= roofY) return { type: "missed", x: next.x, y: roofY };
  }

  for (const solid of world.solids) {
    if (next.x >= solid.x && next.x <= solid.x + solid.width && next.y >= solid.y) {
      return { type: "missed", x: next.x, y: Math.max(solid.y, Math.min(next.y, prev.y)) };
    }
  }

  if (next.y >= GROUND_Y) return { type: "missed", x: next.x, y: GROUND_Y };
  return flying;
}

export interface GiftPrediction {
  readonly path: readonly Point[];
  readonly outcome: GiftOutcome;
}

export function predictGift(
  start: GiftState,
  world: GiftWorld,
  gustAt: GustAt = still,
  maxSteps = 240,
): GiftPrediction {
  const path: Point[] = [{ x: start.x, y: start.y }];
  let gift = start;
  for (let step = 0; step < maxSteps; step += 1) {
    const next = stepGift(gift, FIXED_STEP, gustAt(gift.x));
    const outcome = resolveGift(gift, next, world);
    if (outcome.type !== "flying") {
      path.push({ x: outcome.x, y: outcome.y });
      return { path, outcome };
    }
    path.push({ x: next.x, y: next.y });
    gift = next;
  }
  return { path, outcome: flying };
}
