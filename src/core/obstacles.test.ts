import { describe, expect, it } from "vitest";
import {
  BALLOON_RISE,
  BIRD_SPEED,
  balloonPosition,
  firstThrowFor,
  birdPositions,
  fogAt,
  FOG_FADE,
  snowballApex,
  snowballPositions,
  SNOWBALL_FIRST_THROW,
  SNOWBALL_LEAD,
  towerBox,
  windAt,
} from "./obstacles";
import { GROUND_Y } from "./world";

describe("moving obstacles", () => {
  it("flies birds to the left as a flock", () => {
    const [leader, second] = birdPositions({ kind: "bird", x: 1000, y: 200, pattern: "line", count: 2 }, 2);
    expect(leader).toEqual({ x: 1000 - BIRD_SPEED * 2, y: 200 });
    expect(second?.x).toBeGreaterThan(leader?.x ?? 0);
  });

  it("makes wave birds go up and down", () => {
    const bird = { kind: "bird", x: 0, y: 200, pattern: "wave", count: 1 } as const;
    const heights = [0, 0.4, 0.8, 1.2].map((t) => birdPositions(bird, t)[0]?.y ?? 0);
    expect(Math.min(...heights)).toBeLessThan(170);
    expect(Math.max(...heights)).toBeGreaterThan(230);
  });

  it("lets balloons rise slowly", () => {
    expect(balloonPosition({ kind: "balloon", x: 500, y: 600 }, 2).y).toBe(600 - BALLOON_RISE * 2);
  });

  it("throws snowballs that come back to the ground", () => {
    const snowman = { kind: "snowman", x: 800, interval: 2, power: 900 } as const;
    expect(snowballPositions(snowman, SNOWBALL_FIRST_THROW - 0.1)).toEqual([]);
    expect(snowballPositions(snowman, SNOWBALL_FIRST_THROW + 0.5)).toHaveLength(1);
    expect(snowballPositions(snowman, SNOWBALL_FIRST_THROW + 1.9)).toHaveLength(0);
    expect(snowballApex(snowman)).toBeLessThan(GROUND_Y - 300);
  });

  it("times a throw just before the sleigh flies over", () => {
    const snowman = { kind: "snowman", x: 800, interval: 2.4, power: 900 } as const;
    const first = firstThrowFor(snowman, 5);
    const throwsBeforeArrival = Math.floor((5 - first) / snowman.interval);
    expect(first + throwsBeforeArrival * snowman.interval).toBeCloseTo(5 - SNOWBALL_LEAD);
    expect(firstThrowFor(snowman, 1)).toBe(SNOWBALL_FIRST_THROW);
  });
});

describe("zones", () => {
  const winds = [{ kind: "wind", x: 1000, length: 500, push: 60, gust: -200 } as const];
  const fogs = [{ kind: "fog", x: 2000, length: 2000 } as const];

  it("applies wind only inside its zone", () => {
    expect(windAt(winds, 999)).toEqual({ push: 0, gust: 0 });
    expect(windAt(winds, 1200)).toMatchObject({ push: 60, gust: -200 });
  });

  it("fades the fog in and out at its edges", () => {
    expect(fogAt(fogs, 1999)).toBe(0);
    expect(fogAt(fogs, 2000 + FOG_FADE / 2)).toBeCloseTo(0.5);
    expect(fogAt(fogs, 3000)).toBe(1);
    expect(fogAt(fogs, 4000 - FOG_FADE / 4)).toBeCloseTo(0.25);
  });
});

describe("towers", () => {
  it("stand on the ground with a small margin", () => {
    const box = towerBox({ kind: "tower", x: 100, width: 120, top: 300, style: "building" });
    expect(box.y + box.height).toBe(GROUND_Y);
    expect(box.x).toBeGreaterThan(100);
  });
});
