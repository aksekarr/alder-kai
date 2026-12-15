import { useState } from "react";
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(
      "ak.main." + key,
      typeof value === "string" ? value : JSON.stringify(value),
    );
    return true;
  } catch {
    return false;
  }
}
export function stored<T>(key: string, initial: T): T {
  try {
    const raw = localStorage.getItem("ak.main." + key);
    if (raw === null) return initial;
    if (typeof initial === "string") return raw as T;
    const result = JSON.parse(raw);
    if (typeof initial === "number" && ![0, 1, 2].includes(result))
      return initial;
    if (Array.isArray(initial) && !Array.isArray(result)) return initial;
    return typeof result === typeof initial ? result : initial;
  } catch {
    return initial;
  }
}
export function useStored<T>(key: string, initial: T) {
  const [value, set] = useState<T>(() => stored(key, initial));
  return [
    value,
    (next: T) => {
      set(next);
      save(key, next);
    },
  ] as const;
}
