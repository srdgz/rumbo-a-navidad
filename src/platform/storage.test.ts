import { describe, expect, it } from "vitest";
import { emptySave, withName } from "../core/progress";
import { loadSave, SAVE_KEY, writeSave, type KeyValueStore } from "./storage";

function fakeStore(initial: Record<string, string> = {}): KeyValueStore & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
  };
}

describe("storage", () => {
  it("saves and loads the same data", () => {
    const store = fakeStore();
    const save = withName(emptySave(), "Ana");
    expect(writeSave(store, save)).toBe(true);
    expect(loadSave(store)).toEqual(save);
  });

  it("starts from scratch when the stored text is broken", () => {
    expect(loadSave(fakeStore({ [SAVE_KEY]: "{not json" }))).toEqual(emptySave());
  });

  it("keeps working when the browser refuses to store", () => {
    const store: KeyValueStore = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("full");
      },
    };
    expect(loadSave(store)).toEqual(emptySave());
    expect(writeSave(store, emptySave())).toBe(false);
    expect(loadSave(null)).toEqual(emptySave());
  });
});
