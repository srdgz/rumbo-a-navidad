import { parseSave, type SaveData } from "../core/progress";

export const SAVE_KEY = "rumbo-a-navidad";

export type KeyValueStore = Pick<Storage, "getItem" | "setItem">;

export function loadSave(store: KeyValueStore | null): SaveData {
  if (!store) return parseSave(null);
  try {
    const raw = store.getItem(SAVE_KEY);
    return parseSave(raw === null ? null : JSON.parse(raw));
  } catch {
    return parseSave(null);
  }
}

export function writeSave(store: KeyValueStore | null, save: SaveData): boolean {
  if (!store) return false;
  try {
    store.setItem(SAVE_KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

export function browserStore(): KeyValueStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function askForPersistentStorage(): void {
  const storage = navigator.storage as StorageManager | undefined;
  if (!storage?.persist) return;
  void storage.persisted().then((persisted) => (persisted ? true : storage.persist()));
}
