export const LevelEvents = {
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
  readonly endless: boolean;
  readonly best: number;
}

export interface Hint {
  readonly text: string;
  readonly ms: number;
}
