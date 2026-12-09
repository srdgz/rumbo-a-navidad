import { describe, expect, it } from "vitest";
import { levels } from "../../levels";
import { scrollSpeed } from "../difficulty";
import type { LevelDefinition } from "./types";
import { validateLevel } from "./validate";

const expectedSeconds: Record<number, number> = { 1: 60, 2: 70, 3: 80, 4: 85, 5: 90, 6: 95, 7: 100, 8: 110 };

describe.each(levels.map((level) => [level.id, level] as const))("level %i", (id, level) => {
  it("passes validation", () => {
    expect(validateLevel(level)).toEqual([]);
  });

  it("lasts as planned", () => {
    const seconds = level.length / scrollSpeed("normal", level.speed);
    expect(Math.abs(seconds - (expectedSeconds[id] ?? 0))).toBeLessThanOrEqual(10);
  });
});

describe("validateLevel", () => {
  const base: LevelDefinition = {
    id: 99,
    name: "Prueba",
    theme: "pueblo",
    speed: 1,
    minDelivered: 1,
    trajectoryHint: true,
    length: 4000,
    elements: [
      { kind: "house", x: 1000, width: 200, eaveY: 580, chimney: "normal", chimneyOffset: 100 },
      { kind: "bell", x: 2500, y: 200 },
    ],
  };

  it("accepts a simple level", () => {
    expect(validateLevel(base)).toEqual([]);
  });

  it("rejects unsorted elements and overlapping houses", () => {
    const errors = validateLevel({
      ...base,
      elements: [
        { kind: "house", x: 1100, width: 200, eaveY: 580, chimney: "normal", chimneyOffset: 100 },
        { kind: "house", x: 1000, width: 200, eaveY: 580, chimney: "normal", chimneyOffset: 100 },
        { kind: "bell", x: 2500, y: 200 },
      ],
    });
    expect(errors).toContain("element 1 is not sorted by x");
    expect(errors).toContain("house at 1100 overlaps the next one");
  });

  it("rejects a minimum that the chimneys cannot reach", () => {
    expect(validateLevel({ ...base, minDelivered: 2 })).toContain(
      "there are fewer target chimneys than the minimum",
    );
  });

  it("rejects a chimney outside the roof and a cloud below the sky", () => {
    const errors = validateLevel({
      ...base,
      elements: [
        { kind: "house", x: 1000, width: 200, eaveY: 580, chimney: "normal", chimneyOffset: 5 },
        { kind: "cloud", x: 2000, y: 600 },
        { kind: "bell", x: 2500, y: 200 },
      ],
    });
    expect(errors).toContain("house at 1000 has its chimney outside the roof");
    expect(errors).toContain("cloud 1 is outside the sky");
  });

  it("requires exactly one bell", () => {
    expect(validateLevel({ ...base, elements: base.elements.slice(0, 1) })).toContain(
      "the level has 0 bells instead of 1",
    );
  });

  it("rejects a wall of clouds with no gap to fly through", () => {
    const wall = [100, 190, 280, 370, 460].map((y) => ({ kind: "cloud", x: 2000, y }) as const);
    const errors = validateLevel({
      ...base,
      elements: [...base.elements.slice(0, 1), ...wall, ...base.elements.slice(1)],
    });
    expect(errors.some((error) => error.startsWith("there is no free gap"))).toBe(true);
  });

  it("rejects a chimney hidden behind a tall building", () => {
    const errors = validateLevel({
      ...base,
      elements: [
        { kind: "tower", x: 1180, width: 300, top: 160, style: "building" },
        { kind: "house", x: 1490, width: 200, eaveY: 580, chimney: "normal", chimneyOffset: 30 },
        { kind: "bell", x: 2500, y: 200 },
      ],
    });
    expect(errors).toContain("the chimney at 1520 cannot be reached");
  });
});
