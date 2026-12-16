import {
  scenarioTitle,
  defaultSchedule,
  movements,
  outlook,
  type Phase,
} from "./model.ts";
import { save, stored } from "./persistence.ts";

type Plan = ReturnType<typeof outlook>;
type Subject =
  | { kind: "scenario"; plan: Plan; saved: boolean }
  | { kind: "overseas"; index: number }
  | { kind: "other" };

export function overseasSubject(recipient: string, index: number) {
  return "Overseas payment · " + recipient + " · AK-B" + (index + 1);
}

// Existing conversations are indexed by their original display title. Keep
// that boundary here so consumers don't infer dates or IDs from UI copy.
export function scenarioSubject(phase: Phase, early: boolean) {
  const schedule = stored("schedule", defaultSchedule);
  const plan = outlook(phase, early, schedule);
  if (
    !movements().length &&
    JSON.stringify(schedule) === JSON.stringify(defaultSchedule)
  )
    return plan.topic;
  const text = JSON.stringify(plan);
  for (let id = 1; ; id++) {
    const title = plan.topic + " · Plan " + id;
    const key = "scenario." + title;
    const existing =
      stored(key, "") || stored("scenario." + plan.topic + id, "");
    if (existing === text) return title;
    if (!existing) return save(key, text) ? title : "Cash forecast";
  }
}

export function resolveSubject(topic: string): Subject {
  const receipt = movements().findIndex(
    (m, i) =>
      m.kind === "Overseas" && overseasSubject(m.recipient, i) === topic,
  );
  if (receipt >= 0) return { kind: "overseas", index: receipt };
  const legacy = /^(.*) · Plan (\d+)$/.exec(topic);
  const raw =
    stored("scenario." + topic, "") ||
    (legacy && stored("scenario." + legacy[1] + legacy[2], ""));
  if (raw) {
    try {
      const plan: Plan = JSON.parse(raw);
      if (
        Array.isArray(plan.events) &&
        plan.low &&
        Number.isFinite(plan.opening)
      )
        return { kind: "scenario", plan, saved: true };
    } catch {
      /* An unreadable snapshot must not be presented as a current forecast. */
    }
    return { kind: "other" };
  }
  for (const phase of [0, 1] as const) {
    for (const early of [false, true]) {
      if (topic === scenarioTitle(phase, early))
        return {
          kind: "scenario",
          plan: outlook(phase, early, defaultSchedule, 0, []),
          saved: false,
        };
    }
  }
  return { kind: "other" };
}
