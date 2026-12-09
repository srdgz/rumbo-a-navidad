import { describe, expect, it } from "vitest";
import {
  bellsFound,
  currentLevel,
  emptySave,
  endlessUnlocked,
  isUnlocked,
  normalizeName,
  parseSave,
  recordEndless,
  recordResult,
  resetProgress,
  totalStars,
  usesGoldenSleigh,
  withAudio,
  withGoldenSleigh,
  withName,
  type SaveData,
} from "./progress";
import type { RunResult } from "./run";

function result(overrides: Partial<RunResult> = {}): RunResult {
  return {
    completed: true,
    outOfHearts: false,
    delivered: 6,
    minDelivered: 3,
    targetChimneys: 6,
    heartsLost: 1,
    leftoverBonus: 40,
    score: 800,
    stars: 2,
    bell: false,
    ...overrides,
  };
}

describe("unlocking", () => {
  it("opens only the first level at the start", () => {
    const save = emptySave();
    expect(isUnlocked(save, 1)).toBe(true);
    expect(isUnlocked(save, 2)).toBe(false);
    expect(currentLevel(save, [1, 2, 3])).toBe(1);
  });

  it("opens the next level when a level is completed", () => {
    const { save, firstCompletion } = recordResult(emptySave(), 1, result());
    expect(firstCompletion).toBe(true);
    expect(isUnlocked(save, 2)).toBe(true);
    expect(isUnlocked(save, 3)).toBe(false);
    expect(currentLevel(save, [1, 2, 3])).toBe(2);
  });

  it("does not open anything when the level is not completed", () => {
    const { save } = recordResult(emptySave(), 1, result({ completed: false, stars: 0, score: 300 }));
    expect(isUnlocked(save, 2)).toBe(false);
    expect(save.levels[1]?.bestScore).toBe(0);
  });
});

describe("recording results", () => {
  it("keeps the best stars, score and bell of every attempt", () => {
    let save = recordResult(emptySave(), 1, result({ stars: 3, score: 900, bell: true })).save;
    const second = recordResult(save, 1, result({ stars: 1, score: 1200 }));
    save = second.save;
    expect(save.levels[1]).toEqual({ stars: 3, bestScore: 1200, bell: true });
    expect(second.newBest).toBe(true);
    expect(second.firstCompletion).toBe(false);
  });

  it("does not call the first score a record", () => {
    expect(recordResult(emptySave(), 1, result()).newBest).toBe(false);
  });

  it("counts stars and bells", () => {
    let save = recordResult(emptySave(), 1, result({ stars: 3, bell: true })).save;
    save = recordResult(save, 2, result({ stars: 2 })).save;
    expect(totalStars(save)).toBe(5);
    expect(bellsFound(save)).toBe(1);
  });

  it("resets the progress but keeps the name and the settings", () => {
    const save = withAudio(withName(recordResult(emptySave(), 1, result()).save, "Ana"), { music: 2 });
    const reset = resetProgress({ ...save, difficulty: "facil" });
    expect(reset.levels).toEqual({});
    expect(reset).toMatchObject({ playerName: "Ana", difficulty: "facil", audio: { music: 2 } });
  });
});

describe("endless mode", () => {
  const withLevels = (bells: number): SaveData => {
    let save = emptySave();
    for (let id = 1; id <= 8; id += 1) {
      save = recordResult(save, id, result({ bell: id <= bells })).save;
    }
    return save;
  };

  it("opens after completing level 8", () => {
    expect(endlessUnlocked(emptySave())).toBe(false);
    expect(endlessUnlocked(withLevels(0))).toBe(true);
  });

  it("keeps the best score and only celebrates beating a previous one", () => {
    const first = recordEndless(emptySave(), 500);
    expect(first).toMatchObject({ newBest: false, bestScore: 500 });
    expect(recordEndless(first.save, 300)).toMatchObject({ newBest: false, bestScore: 500 });
    const better = recordEndless(first.save, 700);
    expect(better).toMatchObject({ newBest: true, bestScore: 700 });
    expect(better.save.endlessBest).toBe(700);
  });

  it("lets the golden sleigh be chosen only with the 8 bells", () => {
    expect(usesGoldenSleigh(withGoldenSleigh(withLevels(7), true))).toBe(false);
    const golden = withGoldenSleigh(withLevels(8), true);
    expect(usesGoldenSleigh(golden)).toBe(true);
    expect(usesGoldenSleigh(withGoldenSleigh(golden, false))).toBe(false);
  });
});

describe("names and settings", () => {
  it("tidies the name", () => {
    expect(normalizeName("   Lucía   María  ")).toBe("Lucía María");
    expect(normalizeName("Una persona con un nombre larguísimo")).toHaveLength(14);
  });

  it("keeps the volume between 0 and 10", () => {
    expect(withAudio(emptySave(), { music: 14, sfx: -3 }).audio).toEqual({ music: 10, sfx: 0 });
  });
});

describe("parseSave", () => {
  it("starts from scratch with missing or broken data", () => {
    expect(parseSave(null)).toEqual(emptySave());
    expect(parseSave("rubbish")).toEqual(emptySave());
    expect(parseSave({ version: 99, playerName: "Ana" })).toEqual(emptySave());
  });

  it("reads a valid save", () => {
    const save = recordResult(withName(emptySave(), "Ana"), 1, result({ bell: true })).save;
    expect(parseSave(JSON.parse(JSON.stringify(save)))).toEqual(save);
  });

  it("repairs the fields that are wrong", () => {
    const save = parseSave({
      version: 1,
      playerName: 7,
      difficulty: "imposible",
      levels: { 1: { stars: 9, bestScore: -4, bell: "yes" }, nope: { stars: 1 }, 2: "x" },
      audio: { music: "loud" },
    });
    expect(save.playerName).toBeNull();
    expect(save.difficulty).toBe("normal");
    expect(save.levels).toEqual({ 1: { stars: 3, bestScore: 0, bell: false } });
    expect(save.audio).toEqual(emptySave().audio);
  });
});
