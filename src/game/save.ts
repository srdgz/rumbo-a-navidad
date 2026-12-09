import type { SaveData } from "../core/progress";
import { askForPersistentStorage, browserStore, loadSave, writeSave } from "../platform/storage";

let current: SaveData | null = null;
let persistenceAsked = false;

export function getSave(): SaveData {
  current ??= loadSave(browserStore());
  return current;
}

export function updateSave(change: (save: SaveData) => SaveData): SaveData {
  current = change(getSave());
  writeSave(browserStore(), current);
  if (!persistenceAsked) {
    persistenceAsked = true;
    askForPersistentStorage();
  }
  return current;
}
