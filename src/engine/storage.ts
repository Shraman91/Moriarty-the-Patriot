export interface GamePersistence {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

const memory = new Map<string, string>();

export const localGamePersistence: GamePersistence = {
  getItem(key) {
    try { return globalThis.localStorage?.getItem(key) ?? memory.get(key) ?? null; }
    catch { return memory.get(key) ?? null; }
  },
  setItem(key, value) {
    memory.set(key, value);
    try { globalThis.localStorage?.setItem(key, value); }
    catch { /* The current session can still use memory. */ }
  },
  removeItem(key) {
    memory.delete(key);
    try { globalThis.localStorage?.removeItem(key); }
    catch { /* Storage can be disabled by the browser. */ }
  },
};
