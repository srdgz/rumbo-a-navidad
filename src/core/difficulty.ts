import { BASE_SPEED } from "./world";

export type Difficulty = "facil" | "normal";

export interface DifficultySettings {
  readonly hearts: number;
  readonly speedMultiplier: number;
  readonly alwaysShowTrajectory: boolean;
  readonly spareGifts: number;
}

export const DIFFICULTIES: Readonly<Record<Difficulty, DifficultySettings>> = {
  facil: { hearts: 5, speedMultiplier: 0.85, alwaysShowTrajectory: true, spareGifts: 4 },
  normal: { hearts: 3, speedMultiplier: 1, alwaysShowTrajectory: false, spareGifts: 2 },
};

export function showsTrajectory(difficulty: Difficulty, levelHint: boolean): boolean {
  return levelHint || DIFFICULTIES[difficulty].alwaysShowTrajectory;
}

export function sackSize(difficulty: Difficulty, normalChimneys: number): number {
  return normalChimneys + DIFFICULTIES[difficulty].spareGifts;
}

export function scrollSpeed(difficulty: Difficulty, levelSpeed: number): number {
  return BASE_SPEED * levelSpeed * DIFFICULTIES[difficulty].speedMultiplier;
}
