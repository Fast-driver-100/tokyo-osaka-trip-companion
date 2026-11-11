export function readStorage<T>(key: string, fallback: T, valid: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(`jwalk:${key}`);
    if (!raw) return fallback;
    const value: unknown = JSON.parse(raw);
    return valid(value) ? value : fallback;
  } catch { return fallback; }
}

export function writeStorage(key: string, value: unknown) {
  try { window.localStorage.setItem(`jwalk:${key}`, JSON.stringify(value)); } catch { /* Keep in-memory state when storage is unavailable. */ }
}

export const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");