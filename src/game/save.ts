import type { SaveData } from "../core/progress";
import { askForPersistentStorage, browserStore, loadSave, writeSave } from "../platform/storage";

let current: SaveData | null = null;
let persistenceAsked = false;
const listeners = new Set<(save: SaveData) => void>();

export function onSaveChange(listener: (save: SaveData) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSave(): SaveData {
  current ??= loadSave(browserStore());
  return current;
}

export function updateSave(change: (save: SaveData) => SaveData): SaveData {
  current = change(getSave());
  writeSave(browserStore(), current);
  for (const listener of listeners) listener(current);
  if (!persistenceAsked) {
    persistenceAsked = true;
    askForPersistentStorage();
  }
  return current;
}
