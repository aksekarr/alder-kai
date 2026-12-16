import { createRoot } from "react-dom/client";
import { useEffect, useRef, useState } from "react";
import { gbp } from "../src/model";
import { Board } from "./Board";
import { draw, plans, marker } from "./forecast";
import "./ahead.css";
const names = ["Aurora", "Passage", "Parallax"];
const labels = [
  "Projected balance",
  "Money in ↑  ·  Money out ↓",
  "Selected plan  ━    Other date  ┄",
];
function Plot({
  study,
  early,
  still,
  accent,
  active,
  select,
}: {
  study: number;
  early: boolean;
  still: boolean;
  accent: string;
  active: string;
  select: (s: string) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    clock = useRef(0);
  useEffect(
    () => draw(canvas.current!, study, early, active, accent, still, clock),
    [study, early, active, accent, still],
  );
  const plan = plans[Number(early)];
  return (
    <div className="plot">
      <div className="caption">{labels[study]}</div>
      <canvas ref={canvas} aria-hidden="true" />
      {plan.events.map((e) => {
        const [x, y] = marker(study, e);
        return (
          <button
            key={e.key}
            className="point"
            aria-label={e.name + " on " + e.date}
            aria-pressed={e.key === active}
            onClick={() => select(e.key)}
            style={{ left: (x + 170) / 3.4 + "%", top: (y + 124) / 2.48 + "%" }}
          />
        );
      })}
      <div className="dates">
        <span>15 Dec</span>
        <span>Jan</span>
        <span>Feb</span>
        <span>15 Mar</span>
      </div>
    </div>
  );
}
function Studies() {
  const [early, setEarly] = useState(true),
    [active, select] = useState("Capital call");
  const plan = plans[Number(early)],
    current = plan.events.find((e) => e.key === active)!;
  const gap = plan.low.balance < 0;
  return (
    <Board names={names}>
      {({ study, accent, still, hidden }) => (
        <div className="ahead">
          <h1>Looking ahead</h1>
          <small>Current account · 90-day illustration</small>
          {hidden ? (
            <p>Use the eye to reveal private details.</p>
          ) : (
            <>
              <div
                className="choice"
                role="group"
                aria-label="Capital call date"
              >
                {[false, true].map((v) => (
                  <button
                    key={String(v)}
                    aria-pressed={early === v}
                    onClick={() => {
                      setEarly(v);
                      select("Capital call");
                    }}
                  >
                    {v ? "Early · 21 Jan" : "Planned · 4 Feb"}
                  </button>
                ))}
              </div>
              <div aria-live="polite" className="reading">
                <strong>{gbp(Math.abs(plan.low.balance))}</strong>
                <span>{gap ? "shortfall" : "lowest balance"}</span>
              </div>
              <p className="explain">
                {gap
                  ? "The capital call comes seven days before the bond is due to pay out on 28 January."
                  : "The bond is due to pay out a week before the call. Cash reaches its low on 3 March."}
              </p>
              <Plot {...{ study, early, still, accent, active, select }} />
              <div aria-live="polite" className="checkpoint">
                <span>
                  {current.date} · {current.name}
                  <small>Projected balance after</small>
                </span>
                <span className={current.balance < 0 ? "negative" : ""}>
                  {gbp(current.balance)}
                </span>
              </div>
              <div className="items">
                {plan.events.map((e) => (
                  <button
                    key={e.key}
                    onClick={() => select(e.key)}
                    aria-pressed={current.key === e.key}
                  >
                    <span>{e.date}</span>
                    <span>{e.name}</span>
                    <span>
                      {e.amount > 0 ? "+" : ""}
                      {gbp(e.amount)}
                    </span>
                  </button>
                ))}
              </div>
              <div className="ends">
                <div>
                  <small>15 Dec · Available</small>
                  {gbp(plan.opening)}
                </div>
                <div>
                  <small>15 Mar · Projected</small>
                  {gbp(plan.closing)}
                </div>
              </div>
              <details>
                <summary>How to read this</summary>
                <p>
                  {
                    [
                      "The line shows cash after each event. The light below £0 marks a funding gap.",
                      "Each plume shows one payment. Money comes in above the line and goes out below it. Taller plumes represent larger amounts.",
                      "The dotted line traces the other call date. The band shows when the two balances differ.",
                    ][study]
                  }{" "}
                  Select a point or a payment to see the resulting balance.
                </p>
                <p>
                  15 December 2026 to 15 March 2027. The card is assumed paid in
                  full. The capital call and bond dates may change. Only the
                  listed events are included. A shortfall is unfunded. No
                  overdraft is assumed.
                </p>
              </details>
            </>
          )}
        </div>
      )}
    </Board>
  );
}
createRoot(document.querySelector("#root")!).render(<Studies />);
