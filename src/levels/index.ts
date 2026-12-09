import type { LevelDefinition } from "../core/levels/types";
import { level1 } from "./level1";

export const levels: readonly LevelDefinition[] = [level1];

export function levelById(id: number): LevelDefinition {
  const level = levels.find((candidate) => candidate.id === id);
  if (!level) throw new Error(`Unknown level ${id}`);
  return level;
}
