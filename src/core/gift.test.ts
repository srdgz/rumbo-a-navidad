import { describe, expect, it } from "vitest";
import { launchGift, predictGift, resolveGift, stepGift, type GiftState } from "./gift";
import { buildHouse, CHIMNEY_RISE, MOUTH_HALF_WIDTH } from "./house";
import { FIXED_STEP, GRAVITY, GROUND_Y } from "./world";

const house = buildHouse(1, {
  kind: "house",
  x: 1000,
  width: 200,
  eaveY: 580,
  chimney: "normal",
  chimneyOffset: 150,
});
const world = { houses: [house], solids: [] };
const chimneyX = 1150;
const mouthY = 580 - CHIMNEY_RISE;

function dropFrom(x: number, y = 300): GiftState {
  return launchGift(x, y, 0);
}

describe("gift flight", () => {
  it("keeps the sleigh's horizontal speed and falls with gravity", () => {
    const gift = stepGift(launchGift(0, 0, 220), 0.5);
    expect(gift.x).toBeCloseTo(110);
    expect(gift.vy).toBeCloseTo(GRAVITY * 0.5);
    expect(gift.y).toBeGreaterThan(0);
  });
});

describe("resolveGift", () => {
  it("delivers when crossing the mouth of the chimney", () => {
    const outcome = resolveGift({ x: chimneyX, y: mouthY - 5 }, { x: chimneyX, y: mouthY + 5 }, world);
    expect(outcome).toMatchObject({ type: "delivered", perfect: true });
  });

  it("forgives a gift that grazes the chimney edge", () => {
    const x = chimneyX + MOUTH_HALF_WIDTH - 1;
    const outcome = resolveGift({ x, y: mouthY - 5 }, { x, y: mouthY + 5 }, world);
    expect(outcome).toMatchObject({ type: "delivered", perfect: false });
  });

  it("misses when the gift lands on the roof", () => {
    const outcome = resolveGift({ x: 1050, y: 500 }, { x: 1050, y: 560 }, world);
    expect(outcome.type).toBe("missed");
  });

  it("misses on the ground between houses", () => {
    const outcome = resolveGift({ x: 1400, y: GROUND_Y - 5 }, { x: 1400, y: GROUND_Y + 5 }, world);
    expect(outcome).toEqual({ type: "missed", x: 1400, y: GROUND_Y });
  });

  it("keeps flying in the open sky", () => {
    expect(resolveGift({ x: 500, y: 100 }, { x: 503, y: 110 }, world).type).toBe("flying");
  });
});

describe("predictGift", () => {
  it("predicts exactly what a live gift does", () => {
    const start = launchGift(chimneyX - 180, 320, 220);
    const prediction = predictGift(start, world);

    let gift = start;
    let outcome = resolveGift(gift, stepGift(gift, FIXED_STEP), world);
    while (outcome.type === "flying") {
      const next = stepGift(gift, FIXED_STEP);
      outcome = resolveGift(gift, next, world);
      gift = next;
    }
    expect(prediction.outcome).toEqual(outcome);
  });

  it("needs to be released ahead of the chimney when the sleigh is moving", () => {
    const fromAbove = predictGift(launchGift(chimneyX, 320, 220), world);
    expect(fromAbove.outcome.type).toBe("missed");

    const fallTime = Math.sqrt((2 * (mouthY - 320)) / GRAVITY);
    const ahead = predictGift(launchGift(chimneyX - 220 * fallTime, 320, 220), world);
    expect(ahead.outcome.type).toBe("delivered");
  });

  it("delivers a gift dropped straight above the chimney", () => {
    expect(predictGift(dropFrom(chimneyX), world).outcome.type).toBe("delivered");
  });
});

describe("solids and wind", () => {
  it("misses when the gift hits the top of a building", () => {
    const tower = { x: 2000, y: 300, width: 150, height: 400 };
    const outcome = resolveGift({ x: 2050, y: 295 }, { x: 2052, y: 305 }, { houses: [], solids: [tower] });
    expect(outcome).toEqual({ type: "missed", x: 2052, y: 300 });
  });

  it("lets a tailwind carry the gift further", () => {
    const calm = predictGift(launchGift(0, 100, 220), { houses: [], solids: [] });
    const windy = predictGift(launchGift(0, 100, 220), { houses: [], solids: [] }, () => 300);
    expect(windy.outcome.type).toBe("missed");
    expect(calm.outcome.type).toBe("missed");
    if (windy.outcome.type === "missed" && calm.outcome.type === "missed") {
      expect(windy.outcome.x).toBeGreaterThan(calm.outcome.x + 50);
    }
  });
});
