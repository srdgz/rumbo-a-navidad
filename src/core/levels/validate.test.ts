import { describe, expect, it } from "vitest";
import { levels } from "../../levels";
import { scrollSpeed } from "../difficulty";
import type { LevelDefinition } from "./types";
import { validateLevel } from "./validate";

const expectedSeconds: Record<number, number> = { 1: 60 };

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
    elements: [{ kind: "house", x: 1000, width: 200, eaveY: 580, chimney: "normal", chimneyOffset: 100 }],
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
      ],
    });
    expect(errors).toContain("element 1 is not sorted by x");
    expect(errors).toContain("house at 1100 overlaps the next one");
  });

  it("rejects a minimum that the chimneys cannot reach", () => {
    expect(validateLevel({ ...base, minDelivered: 2 })).toContain(
      "there are fewer normal chimneys than the minimum",
    );
  });

  it("rejects a chimney outside the roof and a cloud below the sky", () => {
    const errors = validateLevel({
      ...base,
      elements: [
        { kind: "house", x: 1000, width: 200, eaveY: 580, chimney: "normal", chimneyOffset: 5 },
        { kind: "cloud", x: 2000, y: 600 },
      ],
    });
    expect(errors).toContain("house at 1000 has its chimney outside the roof");
    expect(errors).toContain("cloud 1 is outside the sky");
  });
});
