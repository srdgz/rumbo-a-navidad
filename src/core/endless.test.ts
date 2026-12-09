import { describe, expect, it } from "vitest";
import { sections } from "../levels/endless";
import {
  ENDLESS,
  endlessSpeed,
  maxSectionDifficulty,
  pickSection,
  placeSection,
  plannedCourse,
  seededRandom,
} from "./endless";
import { houses, isCollectible } from "./levels/types";
import { validateLevel } from "./levels/validate";

const FIVE_MINUTES = 300;

describe("endless speed", () => {
  it("goes up 5 % every 30 seconds up to a limit", () => {
    expect(endlessSpeed(0)).toBe(1);
    expect(endlessSpeed(29.9)).toBe(1);
    expect(endlessSpeed(30)).toBe(1.05);
    expect(endlessSpeed(60)).toBe(1.103);
    expect(endlessSpeed(10_000)).toBe(ENDLESS.maxSpeed);
  });

  it("allows one harder section every 30 seconds", () => {
    expect(maxSectionDifficulty(0)).toBe(1);
    expect(maxSectionDifficulty(31)).toBe(2);
    expect(maxSectionDifficulty(125)).toBe(5);
    expect(maxSectionDifficulty(1000)).toBe(5);
  });
});

describe("section catalog", () => {
  it("has sections of every difficulty", () => {
    for (const difficulty of [1, 2, 3, 4, 5]) {
      expect(sections.some((section) => section.difficulty === difficulty)).toBe(true);
    }
  });

  it("puts one house at the start of every section and no bells or gift boxes", () => {
    for (const section of sections) {
      const sectionHouses = section.elements.filter((element) => element.kind === "house");
      expect(sectionHouses).toHaveLength(1);
      expect(sectionHouses[0]?.x).toBe(0);
      expect(sectionHouses[0]?.kind === "house" && sectionHouses[0].chimney).not.toBe("special");
      expect(section.elements.some((element) => element.kind === "bell" || element.kind === "giftbox")).toBe(
        false,
      );
      expect(section.elements.every((element) => element.x < section.length)).toBe(true);
    }
  });

  it.each(sections.map((section) => [section.name, section] as const))(
    "section «%s» works after any other at the top speed",
    (_name, section) => {
      for (const before of sections) {
        const offset = ENDLESS.start + before.length;
        const level = {
          ...plannedCourse(sections, 1, 0),
          speed: ENDLESS.maxSpeed,
          length: offset + section.length,
          elements: [...placeSection(before, ENDLESS.start), ...placeSection(section, offset)],
        };
        expect(validateLevel(level, 0)).toEqual([]);
      }
    },
  );
});

describe("pickSection", () => {
  it("only picks sections that the elapsed time allows", () => {
    const random = seededRandom(7);
    for (let i = 0; i < 200; i += 1) {
      expect(pickSection(sections, 0, random).difficulty).toBe(1);
      expect(pickSection(sections, 65, random).difficulty).toBeLessThanOrEqual(3);
    }
  });

  it("never repeats the same section twice in a row", () => {
    const random = seededRandom(3);
    let previous = pickSection(sections, 200, random);
    for (let i = 0; i < 300; i += 1) {
      const next = pickSection(sections, 200, random, previous);
      expect(next).not.toBe(previous);
      previous = next;
    }
  });

  it("is the same course for the same seed", () => {
    const first = plannedCourse(sections, 42, 120);
    const second = plannedCourse(sections, 42, 120);
    expect(second).toEqual(first);
    expect(plannedCourse(sections, 43, 120)).not.toEqual(first);
  });
});

describe("a five minute run", () => {
  it.each([1, 2, 3])("with seed %i has no impossible sections", (seed) => {
    for (const speed of [ENDLESS.startSpeed, ENDLESS.maxSpeed]) {
      const level = plannedCourse(sections, seed, FIVE_MINUTES, speed);
      expect(validateLevel(level, 0)).toEqual([]);
    }
  });

  it("reaches the hardest sections and keeps stars and cookies coming", () => {
    const level = plannedCourse(sections, 5, FIVE_MINUTES);
    expect(houses(level).length).toBeGreaterThan(40);
    expect(level.elements.filter(isCollectible).length).toBeGreaterThan(30);
    expect(level.elements.some((element) => element.kind === "plane")).toBe(true);
  });
});
