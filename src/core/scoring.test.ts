import { describe, expect, it } from "vitest";
import { deliveryPoints, streakMultiplier } from "./scoring";
import { computeStars } from "./stars";

describe("scoring", () => {
  it("doubles from the third delivery in a row and triples from the sixth", () => {
    expect([1, 2, 3, 5, 6, 9].map(streakMultiplier)).toEqual([1, 1, 2, 2, 3, 3]);
  });

  it("adds the perfect bonus before the multiplier", () => {
    expect(deliveryPoints(false, 1)).toBe(100);
    expect(deliveryPoints(true, 1)).toBe(150);
    expect(deliveryPoints(true, 3)).toBe(300);
  });
});

describe("stars", () => {
  it("gives no stars when the level is not completed", () => {
    expect(computeStars({ completed: false, allDelivered: true, noDamage: true })).toBe(0);
  });

  it("gives one star for completing", () => {
    expect(computeStars({ completed: true, allDelivered: false, noDamage: true })).toBe(1);
  });

  it("gives two stars for every chimney and three without losing hearts", () => {
    expect(computeStars({ completed: true, allDelivered: true, noDamage: false })).toBe(2);
    expect(computeStars({ completed: true, allDelivered: true, noDamage: true })).toBe(3);
  });
});
