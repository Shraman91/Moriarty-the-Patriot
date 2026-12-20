export interface GamePersistence {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

const memory = new Map<string, string>();

export const localGamePersistence: GamePersistence = {
  getItem(key) {
    try {
      const saved = globalThis.localStorage?.getItem(key);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && "state" in parsed && parsed.state && typeof parsed.state === "object") return saved;
      }
    } catch { /* Disabled storage and malformed saves both fall back to memory. */ }
    return memory.get(key) ?? null;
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
