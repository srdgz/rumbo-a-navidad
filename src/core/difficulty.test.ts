import { describe, expect, it } from "vitest";
import { DIFFICULTIES, sackSize, scrollSpeed, showsTrajectory } from "./difficulty";

describe("difficulty", () => {
  it("gives more hearts on easy", () => {
    expect(DIFFICULTIES.facil.hearts).toBe(5);
    expect(DIFFICULTIES.normal.hearts).toBe(3);
  });

  it("always shows the trajectory on easy", () => {
    expect(showsTrajectory("facil", false)).toBe(true);
    expect(showsTrajectory("facil", true)).toBe(true);
  });

  it("shows the trajectory on normal only when the level asks for it", () => {
    expect(showsTrajectory("normal", true)).toBe(true);
    expect(showsTrajectory("normal", false)).toBe(false);
  });

  it("adds spare gifts to the sack", () => {
    expect(sackSize("normal", 6)).toBe(8);
    expect(sackSize("facil", 6)).toBe(10);
  });

  it("slows the world down by 15% on easy", () => {
    expect(scrollSpeed("normal", 1)).toBe(220);
    expect(scrollSpeed("normal", 1.2)).toBeCloseTo(264);
    expect(scrollSpeed("facil", 1)).toBeCloseTo(187);
  });
});
