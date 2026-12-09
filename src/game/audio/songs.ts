export type Note = readonly [pitch: string | null, units: number];

export interface Song {
  readonly unitSeconds: number;
  readonly barUnits: number;
  readonly beatUnits: number;
  readonly melody: readonly Note[];
  readonly chords: readonly ChordName[];
}

export type ChordName = "C" | "F" | "G" | "G7" | "Am" | "Dm";

export const CHORDS: Record<ChordName, { readonly root: string; readonly notes: readonly string[] }> = {
  C: { root: "C3", notes: ["C4", "E4", "G4"] },
  F: { root: "F2", notes: ["F3", "A3", "C4"] },
  G: { root: "G2", notes: ["G3", "B3", "D4"] },
  G7: { root: "G2", notes: ["G3", "B3", "D4", "F4"] },
  Am: { root: "A2", notes: ["A3", "C4", "E4"] },
  Dm: { root: "D3", notes: ["D4", "F4", "A4"] },
};

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function frequency(pitch: string): number {
  const match = /^([A-G])(#|b)?(-?\d)$/.exec(pitch);
  if (!match) throw new Error(`Unknown pitch ${pitch}`);
  const [, letter = "C", accidental, octave = "4"] = match;
  const semitone =
    (SEMITONES[letter] ?? 0) +
    (accidental === "#" ? 1 : accidental === "b" ? -1 : 0) +
    (Number(octave) - 4) * 12;
  return 440 * 2 ** ((semitone - 9) / 12);
}

const jingleChorusA: readonly Note[] = [
  ["E5", 1],
  ["E5", 1],
  ["E5", 2],
  ["E5", 1],
  ["E5", 1],
  ["E5", 2],
  ["E5", 1],
  ["G5", 1],
  ["C5", 1.5],
  ["D5", 0.5],
  ["E5", 4],
  ["F5", 1],
  ["F5", 1],
  ["F5", 1.5],
  ["F5", 0.5],
  ["F5", 1],
  ["E5", 1],
  ["E5", 1],
  ["E5", 0.5],
  ["E5", 0.5],
];

export const jingleBells: Song = {
  unitSeconds: 0.4,
  barUnits: 4,
  beatUnits: 1,
  melody: [
    ...jingleChorusA,
    ["E5", 1],
    ["D5", 1],
    ["D5", 1],
    ["E5", 1],
    ["D5", 2],
    ["G5", 2],
    ...jingleChorusA,
    ["G5", 1],
    ["G5", 1],
    ["F5", 1],
    ["D5", 1],
    ["C5", 4],
  ],
  chords: ["C", "C", "C", "C", "F", "C", "G", "G", "C", "C", "C", "C", "F", "C", "G7", "C"],
};

export const silentNight: Song = {
  unitSeconds: 0.28,
  barUnits: 6,
  beatUnits: 3,
  melody: [
    ["G4", 3],
    ["A4", 1],
    ["G4", 2],
    ["E4", 6],
    ["G4", 3],
    ["A4", 1],
    ["G4", 2],
    ["E4", 6],
    ["D5", 4],
    ["D5", 2],
    ["B4", 6],
    ["C5", 4],
    ["C5", 2],
    ["G4", 6],
    ["A4", 4],
    ["A4", 2],
    ["C5", 3],
    ["B4", 1],
    ["A4", 2],
    ["G4", 3],
    ["A4", 1],
    ["G4", 2],
    ["E4", 6],
    ["A4", 4],
    ["A4", 2],
    ["C5", 3],
    ["B4", 1],
    ["A4", 2],
    ["G4", 3],
    ["A4", 1],
    ["G4", 2],
    ["E4", 6],
    ["D5", 4],
    ["D5", 2],
    ["F5", 3],
    ["D5", 1],
    ["B4", 2],
    ["C5", 6],
    ["E5", 6],
    ["C5", 3],
    ["G4", 1],
    ["E4", 2],
    ["G4", 3],
    ["F4", 1],
    ["D4", 2],
    ["C4", 12],
  ],
  chords: [
    "C",
    "C",
    "C",
    "C",
    "G",
    "G",
    "C",
    "C",
    "F",
    "F",
    "C",
    "C",
    "F",
    "F",
    "C",
    "C",
    "G",
    "G",
    "C",
    "C",
    "C",
    "G7",
    "C",
    "C",
  ],
};

export function songUnits(song: Song): number {
  return song.melody.reduce((total, [, units]) => total + units, 0);
}

export function volumeGain(step: number, steps = 10): number {
  if (step <= 0) return 0;
  return (Math.min(step, steps) / steps) ** 2;
}
