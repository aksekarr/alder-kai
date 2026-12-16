import { useContext, useRef, useState } from "react";
import { SeniContext } from "./Contacts";
import { useLayout } from "./useLayout";
import { drawRelay } from "./art/relay";
import { save, stored } from "./storage";
import { defaultSchedule, gbp, outlook, type Phase } from "./model";
import type { Decision } from "./OfficeWork";

export const stages = ["Received", "In review", "Ready"];
export function requestStage(id: string) {
  const value = stored<number>("request." + id, 0);
  return value === 1 || value === 2 ? value : 0;
}
function Comparison({ phase }: { phase: Phase }) {
  const schedule = stored("schedule", defaultSchedule);
  return (
    <>
      <small>
        Projected current account balance just after the £185,000 call, using
        your current payment schedule.
      </small>
      {[true, false].map((early) => {
        const plan = outlook(phase, early, schedule);
        const call = plan.events.find((e) => e.key === "Capital call")!;
        return (
          <div className="line" key={call.date}>
            <span>{call.date}</span>
            <span className="money">{gbp(call.balance)}</span>
          </div>
        );
      })}
    </>
  );
}
export function Relay({
  id,
  decision,
  by,
  phase,
}: {
  id: string;
  decision: Exclude<Decision, "Declined">;
  by: string;
  phase: Phase;
}) {
  const stage = requestStage(id),
    revision = decision === "Changes requested",
    cash = id === "AK-01";
  const { theme, paused } = useContext(SeniContext);
  const canvas = useRef<HTMLCanvasElement>(null),
    clock = useRef(0),
    position = useRef(stage);
  const [failed, setFailed] = useState(false);
  useLayout(() => {
    const el = canvas.current!;
    if (!el.getContext("2d")) return;
    return drawRelay(
      el,
      ["#9cdaff", "#ffd198", "#e5baff"][theme],
      paused,
      clock,
      position,
      stage,
    );
  }, [stage, theme, paused]);
  const notes = revision
    ? [
        "I’ve received your request for changes. You can add any details below.",
        "I’m revising the scope for you. I’ll share it here before any work begins.",
        cash
          ? "I suggest we start with the cash position on 21 January. We can add the February comparison after we speak."
          : "I suggest we separate confirmed coupons from estimated dividends and review the two schedules together.",
      ]
    : cash
      ? [
          "I’ve received your request to compare the two capital call dates. No money will move.",
          "I’m checking how much cash you’d have on 21 January and 4 February, either side of your gilt maturity.",
          "I’ve compared both dates. The £140,000 gilt matures on 28 January, between the two calls.",
        ]
      : [
          "I’ve received your request for a six-month income report.",
          "I’m checking which payments are confirmed and which are estimates.",
          "Here are the payments I expect over the next six months.",
        ];
  const due = revision
    ? "Revision due"
    : cash
      ? "Comparison due"
      : "Report due";
  return (
    <div className="relay">
      <div className="relay-art">
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <ol>
        {stages.map((label, i) => (
          <li key={label} aria-current={i === stage ? "step" : undefined}>
            {label}
          </li>
        ))}
      </ol>
      <div role="status">
        <div className="line">
          <span>Eleanor Shaw</span>
          <small>{stage === 2 ? by : "15 Dec"}</small>
        </div>
        <p>{notes[stage]}</p>
        {stage < 2 ? (
          <div className="line">
            <span>{due}</span>
            <span className="accent">{by}</span>
          </div>
        ) : revision ? (
          <small>Revised proposal · Awaiting your comments</small>
        ) : cash ? (
          <Comparison phase={phase} />
        ) : (
          <>
            <div className="line">
              <span>16 Feb · Estimated dividend</span>
              <span>£4,200</span>
            </div>
            <div className="line">
              <span>5 May · Bond coupon</span>
              <span>£3,250</span>
            </div>
          </>
        )}
      </div>
      <details>
        <summary>Request history</summary>
        <small>15 Dec · {decision}</small>
        {notes.slice(0, stage + 1).map((note, i) => (
          <p key={i}>
            <small>
              {i === 2 ? by : "15 Dec"} · {stages[i]}
            </small>
            {note}
          </p>
        ))}
      </details>
      <button
        className="accent"
        onClick={() => setFailed(!save("request." + id, (stage + 1) % 3))}
      >
        {stage === 2 ? "Replay updates" : "Next update"} · Demo
      </button>
      {failed && (
        <small role="alert">Couldn’t save this update. Try again.</small>
      )}
    </div>
  );
}
