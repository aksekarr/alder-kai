import { useState } from "react";
import { save, stored } from "./persistence.ts";
export { save, stored };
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
