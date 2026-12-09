import { DIFFICULTIES, type Difficulty } from "./difficulty";
import type { RunResult } from "./run";
import type { Stars } from "./stars";

export const SAVE_VERSION = 1;
export const MAX_NAME_LENGTH = 14;
export const AUDIO_STEPS = 10;
export const FINAL_LEVEL = 8;

export interface LevelProgress {
  readonly stars: Stars;
  readonly bestScore: number;
  readonly bell: boolean;
}

export interface AudioSettings {
  readonly music: number;
  readonly sfx: number;
}

export interface SaveData {
  readonly version: typeof SAVE_VERSION;
  readonly playerName: string | null;
  readonly difficulty: Difficulty;
  readonly levels: Readonly<Record<number, LevelProgress>>;
  readonly endlessBest: number;
  readonly goldenSleigh: boolean;
  readonly audio: AudioSettings;
}

export interface RecordOutcome {
  readonly save: SaveData;
  readonly newBest: boolean;
  readonly bestScore: number;
  readonly firstCompletion: boolean;
}

export function emptySave(): SaveData {
  return {
    version: SAVE_VERSION,
    playerName: null,
    difficulty: "normal",
    levels: {},
    endlessBest: 0,
    goldenSleigh: false,
    audio: { music: 7, sfx: 8 },
  };
}

export function levelProgress(save: SaveData, levelId: number): LevelProgress {
  return save.levels[levelId] ?? { stars: 0, bestScore: 0, bell: false };
}

export function isCompleted(save: SaveData, levelId: number): boolean {
  return levelProgress(save, levelId).stars > 0;
}

export function isUnlocked(save: SaveData, levelId: number): boolean {
  return levelId <= 1 || isCompleted(save, levelId - 1);
}

export function currentLevel(save: SaveData, levelIds: readonly number[]): number {
  return levelIds.find((id) => isUnlocked(save, id) && !isCompleted(save, id)) ?? levelIds.at(-1) ?? 1;
}

export function totalStars(save: SaveData): number {
  return Object.values(save.levels).reduce((sum, level) => sum + level.stars, 0);
}

export function bellsFound(save: SaveData): number {
  return Object.values(save.levels).filter((level) => level.bell).length;
}

export function recordResult(save: SaveData, levelId: number, result: RunResult): RecordOutcome {
  const previous = levelProgress(save, levelId);
  const bestScore = Math.max(previous.bestScore, result.completed ? result.score : 0);
  const next: LevelProgress = {
    stars: Math.max(previous.stars, result.stars) as Stars,
    bestScore,
    bell: previous.bell || result.bell,
  };
  return {
    save: { ...save, levels: { ...save.levels, [levelId]: next } },
    newBest: result.completed && result.score > previous.bestScore && previous.bestScore > 0,
    bestScore,
    firstCompletion: result.completed && previous.stars === 0,
  };
}

export interface EndlessRecord {
  readonly save: SaveData;
  readonly newBest: boolean;
  readonly bestScore: number;
}

export function recordEndless(save: SaveData, score: number): EndlessRecord {
  const bestScore = Math.max(save.endlessBest, score);
  return {
    save: { ...save, endlessBest: bestScore },
    newBest: score > save.endlessBest && save.endlessBest > 0,
    bestScore,
  };
}

export function endlessUnlocked(save: SaveData): boolean {
  return isCompleted(save, FINAL_LEVEL);
}

export function goldenSleighUnlocked(save: SaveData): boolean {
  return bellsFound(save) >= FINAL_LEVEL;
}

export function usesGoldenSleigh(save: SaveData): boolean {
  return save.goldenSleigh && goldenSleighUnlocked(save);
}

export function withGoldenSleigh(save: SaveData, golden: boolean): SaveData {
  return { ...save, goldenSleigh: golden && goldenSleighUnlocked(save) };
}

export function normalizeName(name: string): string {
  return name.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH);
}

export function withName(save: SaveData, name: string): SaveData {
  return { ...save, playerName: normalizeName(name) };
}

export function withDifficulty(save: SaveData, difficulty: Difficulty): SaveData {
  return { ...save, difficulty };
}

export function withAudio(save: SaveData, audio: Partial<AudioSettings>): SaveData {
  return {
    ...save,
    audio: {
      music: clampStep(audio.music ?? save.audio.music),
      sfx: clampStep(audio.sfx ?? save.audio.sfx),
    },
  };
}

export function resetProgress(save: SaveData): SaveData {
  return { ...emptySave(), playerName: save.playerName, difficulty: save.difficulty, audio: save.audio };
}

function clampStep(value: number): number {
  return Math.min(AUDIO_STEPS, Math.max(0, Math.round(value)));
}

type Loose = Record<string, unknown>;

function isRecord(value: unknown): value is Loose {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function parseLevel(value: unknown): LevelProgress | null {
  if (!isRecord(value)) return null;
  const stars = Math.min(3, Math.max(0, Math.round(asNumber(value.stars, 0)))) as Stars;
  return {
    stars,
    bestScore: Math.max(0, Math.round(asNumber(value.bestScore, 0))),
    bell: value.bell === true,
  };
}

export function parseSave(raw: unknown): SaveData {
  const base = emptySave();
  if (!isRecord(raw) || raw.version !== SAVE_VERSION) return base;

  const levels: Record<number, LevelProgress> = {};
  if (isRecord(raw.levels)) {
    for (const [key, value] of Object.entries(raw.levels)) {
      const id = Number(key);
      const level = parseLevel(value);
      if (Number.isInteger(id) && id > 0 && level) levels[id] = level;
    }
  }

  const difficulty =
    typeof raw.difficulty === "string" && raw.difficulty in DIFFICULTIES ? raw.difficulty : base.difficulty;
  const audio = isRecord(raw.audio) ? raw.audio : {};
  return withAudio(
    {
      version: SAVE_VERSION,
      playerName: typeof raw.playerName === "string" ? normalizeName(raw.playerName) : null,
      difficulty: difficulty as Difficulty,
      levels,
      endlessBest: Math.max(0, Math.round(asNumber(raw.endlessBest, 0))),
      goldenSleigh: raw.goldenSleigh === true,
      audio: base.audio,
    },
    { music: asNumber(audio.music, base.audio.music), sfx: asNumber(audio.sfx, base.audio.sfx) },
  );
}
