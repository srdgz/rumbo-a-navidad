export const LevelEvents = {
  throw: "level-throw",
  pause: "level-pause",
  hint: "level-hint",
} as const;

export const RegistryKeys = {
  run: "run",
  level: "level",
  inputKind: "inputKind",
} as const;

export interface LevelInfo {
  readonly id: number;
  readonly name: string;
  readonly tutorial: boolean;
}

export interface Hint {
  readonly text: string;
  readonly ms: number;
}
