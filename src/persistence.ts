import type { Movement, Schedule, Payee, Message, Phase } from "./model.ts";
import type { Booking, Decisions } from "./OfficeWork";
type DemoState = {
  movements: Movement[];
  schedule: Schedule;
  payees: Payee[];
  messages: Message[];
  booking: Booking;
  officeDecisions: Decisions;
  phase: Phase;
  transferIndex: number;
  theme: number;
  greeting: string;
  hide: boolean;
  pause: boolean;
  privateStart: boolean;
  revoked: string[];
  read: string[];
  muted: string[];
  quick: string[];
  subjects: string[];
  agenda: string[];
};
type Value<K extends string> = K extends keyof DemoState
  ? DemoState[K]
  : unknown;
const prefix = "ak.main.";
const listeners = new Set<() => void>();
let revision = 0;
export const snapshot = () => revision;
function notify() {
  revision++;
  for (const listener of listeners) listener();
}
function external(event: StorageEvent) {
  if (event.key === null || event.key.startsWith(prefix)) {
    if (event.key === null) cache.clear();
    else cache.delete(event.key.slice(prefix.length));
    notify();
  }
}
export function subscribe(listener: () => void) {
  if (!listeners.size && typeof window !== "undefined")
    window.addEventListener("storage", external);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size && typeof window !== "undefined") {
      window.removeEventListener("storage", external);
      cache.clear();
    }
  };
}

// Stable snapshots let a review detect an intervening write before committing.
const temporary = new Map<string, unknown>();
const cache = new Map<string, { raw: string | null; value: unknown }>();
function read(key: string) {
  try {
    return localStorage.getItem(prefix + key);
  } catch {
    return null;
  }
}
export function save<K extends string>(
  key: K,
  value: Value<K>,
  expected?: Value<K>,
) {
  let raw: string;
  try {
    raw = typeof value === "string" ? value : JSON.stringify(value);
  } catch {
    return false;
  }
  const previous = read(key);
  if (expected !== undefined) {
    const entry = cache.get(key);
    if (!entry || entry.raw !== previous) {
      cache.delete(key);
      notify();
      return false;
    }
    if (entry.value !== expected) return false;
  }
  if (raw === previous) {
    if (temporary.delete(key)) notify();
    return true;
  }
  try {
    localStorage.setItem(prefix + key, raw);
  } catch {
    // Keep discretion and motion controls usable in a storage-restricted tab.
    if (!["hide", "pause", "theme", "privateStart"].includes(key)) return false;
    temporary.set(key, value);
    notify();
    return true;
  }
  temporary.delete(key);
  cache.set(key, { raw, value });
  if (!key.startsWith("draft.") && !key.startsWith("scenario.")) notify();
  return true;
}
export function stored<T>(key: string, initial: T): T {
  if (temporary.has(key)) return temporary.get(key) as T;
  const cached = cache.get(key);
  // A mounted app receives external changes via the storage event.
  const raw =
    cached && listeners.size && typeof window !== "undefined"
      ? cached.raw
      : read(key);
  if (
    cached &&
    cached.raw === raw &&
    (raw !== null ||
      key === "movements" ||
      key === "schedule" ||
      key === "payees")
  )
    return cached.value as T;
  let value = initial;
  try {
    if (raw !== null) {
      const result = typeof initial === "string" ? raw : JSON.parse(raw);
      if (
        result !== null &&
        typeof result === typeof initial &&
        Array.isArray(initial) === Array.isArray(result) &&
        (!(key === "theme" || key === "phase") || [0, 1, 2].includes(result))
      )
        value = result;
    }
  } catch {
    /* Ignore malformed demo data. */
  }
  cache.set(key, { raw, value });
  return value;
}
