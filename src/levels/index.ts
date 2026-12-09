import type { LevelDefinition } from "../core/levels/types";
import { level1 } from "./level1";
import { level2 } from "./level2";
import { level3 } from "./level3";
import { level4 } from "./level4";
import { level5 } from "./level5";
import { level6 } from "./level6";
import { level7 } from "./level7";
import { level8 } from "./level8";

export const levels: readonly LevelDefinition[] = [
  level1,
  level2,
  level3,
  level4,
  level5,
  level6,
  level7,
  level8,
];

export function levelById(id: number): LevelDefinition {
  const level = levels.find((candidate) => candidate.id === id);
  if (!level) throw new Error(`Unknown level ${id}`);
  return level;
}

export function nextLevelId(id: number): number | null {
  return levels.some((level) => level.id === id + 1) ? id + 1 : null;
}
