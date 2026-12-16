import { useSyncExternalStore } from "react";
import { save, stored, snapshot, subscribe } from "./persistence.ts";
export { save, stored };
export function useDemoStore() {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
export function useStored<T>(key: string, initial: T) {
  useDemoStore();
  return [stored(key, initial), (next: T) => save(key, next)] as const;
}
