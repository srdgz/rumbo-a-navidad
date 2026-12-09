import { describe, expect, it } from "vitest";
import { buildHouse, roofYAt, ROOF_HEIGHT } from "./house";

const house = buildHouse(7, {
  kind: "house",
  x: 100,
  width: 200,
  eaveY: 600,
  chimney: "normal",
  chimneyOffset: 60,
});

describe("house", () => {
  it("puts the chimney above the roof", () => {
    const roofAtChimney = roofYAt(house, house.chimney.centerX);
    expect(roofAtChimney).not.toBeNull();
    expect(house.chimney.topY).toBeLessThan(roofAtChimney ?? 0);
  });

  it("slopes the roof from the eaves up to the peak", () => {
    expect(roofYAt(house, 100)).toBe(600);
    expect(roofYAt(house, 200)).toBe(600 - ROOF_HEIGHT);
    expect(roofYAt(house, 300)).toBe(600);
    expect(roofYAt(house, 150)).toBe(600 - ROOF_HEIGHT / 2);
  });

  it("has no roof outside the house", () => {
    expect(roofYAt(house, 99)).toBeNull();
    expect(roofYAt(house, 301)).toBeNull();
  });
});
