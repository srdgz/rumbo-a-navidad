import { describe, expect, it } from "vitest";
import { CHORDS, frequency, jingleBells, silentNight, songUnits, volumeGain } from "./songs";

describe("songs", () => {
  it.each([
    ["Jingle Bells", jingleBells],
    ["Noche de paz", silentNight],
  ])("%s fills every bar of its chords", (_name, song) => {
    expect(songUnits(song)).toBe(song.chords.length * song.barUnits);
  });

  it("knows every pitch it plays", () => {
    const pitches = [jingleBells, silentNight].flatMap((song) =>
      song.melody.flatMap(([pitch]) => (pitch ? [pitch] : [])),
    );
    const chordPitches = Object.values(CHORDS).flatMap((chord) => [chord.root, ...chord.notes]);
    for (const pitch of [...pitches, ...chordPitches]) expect(frequency(pitch)).toBeGreaterThan(30);
  });
});

describe("frequency", () => {
  it("tunes A4 to 440 Hz and follows octaves", () => {
    expect(frequency("A4")).toBeCloseTo(440);
    expect(frequency("A5")).toBeCloseTo(880);
    expect(frequency("C4")).toBeCloseTo(261.63, 1);
    expect(frequency("F#4")).toBeCloseTo(369.99, 1);
  });

  it("rejects unknown names", () => {
    expect(() => frequency("H2")).toThrow();
  });
});

describe("volumeGain", () => {
  it("is silent at zero and full at the top step", () => {
    expect(volumeGain(0)).toBe(0);
    expect(volumeGain(10)).toBe(1);
    expect(volumeGain(15)).toBe(1);
  });

  it("grows faster near the top so low steps stay soft", () => {
    expect(volumeGain(5)).toBeCloseTo(0.25);
    expect(volumeGain(2)).toBeLessThan(volumeGain(3));
  });
});
