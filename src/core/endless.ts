import { BASE_SPEED } from "./world";
import type { LevelDefinition, LevelElement } from "./levels/types";

export type SectionDifficulty = 1 | 2 | 3 | 4 | 5;

export interface Section {
  readonly name: string;
  readonly difficulty: SectionDifficulty;
  readonly length: number;
  readonly elements: readonly LevelElement[];
}

export const ENDLESS = {
  start: 1500,
  startSpeed: 1,
  speedStep: 0.05,
  stepSeconds: 30,
  maxSpeed: 1.6,
  maxDifficulty: 5,
} as const;

export function speedLevel(seconds: number): number {
  return Math.floor(Math.max(0, seconds) / ENDLESS.stepSeconds);
}

export function endlessSpeed(seconds: number): number {
  const speed = ENDLESS.startSpeed * (1 + ENDLESS.speedStep) ** speedLevel(seconds);
  return Math.min(ENDLESS.maxSpeed, Math.round(speed * 1000) / 1000);
}

export function maxSectionDifficulty(seconds: number): SectionDifficulty {
  return Math.min(ENDLESS.maxDifficulty, 1 + speedLevel(seconds)) as SectionDifficulty;
}

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickSection(
  catalog: readonly Section[],
  seconds: number,
  random: () => number,
  previous: Section | null = null,
): Section {
  const top = maxSectionDifficulty(seconds);
  const allowed = catalog.filter((section) => section.difficulty <= top);
  const choices = allowed.length > 1 ? allowed.filter((section) => section !== previous) : allowed;
  const weights = choices.map((section) => (section.difficulty === top ? 3 : 1) + section.difficulty);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = random() * total;
  for (const [index, section] of choices.entries()) {
    roll -= weights[index] ?? 0;
    if (roll < 0) return section;
  }
  const last = choices.at(-1);
  if (!last) throw new Error("The endless catalog is empty");
  return last;
}

export interface PlacedSection {
  readonly section: Section;
  readonly offset: number;
  readonly elements: readonly LevelElement[];
}

export function placeSection(section: Section, offset: number): LevelElement[] {
  return section.elements.map((element) => ({ ...element, x: element.x + offset }));
}

export class EndlessCourse {
  private end: number = ENDLESS.start;
  private previous: Section | null = null;
  private readonly random: () => number;

  constructor(
    private readonly catalog: readonly Section[],
    seed: number,
  ) {
    this.random = seededRandom(seed);
  }

  get length(): number {
    return this.end;
  }

  next(seconds: number): PlacedSection {
    const section = pickSection(this.catalog, seconds, this.random, this.previous);
    const placed = { section, offset: this.end, elements: placeSection(section, this.end) };
    this.previous = section;
    this.end += section.length;
    return placed;
  }
}

export function plannedCourse(
  catalog: readonly Section[],
  seed: number,
  seconds: number,
  speed: number = ENDLESS.startSpeed,
): LevelDefinition {
  const course = new EndlessCourse(catalog, seed);
  const elements: LevelElement[] = [];
  let time = 0;
  while (time < seconds) {
    const before = course.length;
    elements.push(...course.next(time).elements);
    time += (course.length - before) / (BASE_SPEED * endlessSpeed(time));
  }
  return {
    id: 0,
    name: "Modo infinito",
    theme: "pueblo",
    speed,
    minDelivered: 0,
    trajectoryHint: false,
    length: course.length,
    elements,
  };
}
