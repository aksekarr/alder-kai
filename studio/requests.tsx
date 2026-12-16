import { createRoot } from "react-dom/client";
import { useLayoutEffect, useRef, useState } from "react";
import { Board } from "./Board";
import { requestArt } from "./requestArt";
import "./requests.css";

const updates = [
  {
    label: "Received",
    date: "15 Dec · 09:12",
    note: "I’ve received your request. I’ll check how both dates fit around your gilt maturity.",
    next: "Next update",
    when: "15 Dec by 16:00",
  },
  {
    label: "In review",
    date: "15 Dec · 14:20",
    note: "I’m checking how much cash you’d have available on 21 January and 4 February, either side of your gilt maturity.",
    next: "Comparison due",
    when: "17 Dec by 12:00",
  },
  {
    label: "Ready",
    date: "17 Dec · 10:05",
    note: "I’ve sent both cash positions to your Documents. We can talk through the difference whenever you’re ready.",
    next: "Delivered to Documents",
    when: "17 Dec at 10:05",
  },
];
function Art({
  study,
  accent,
  still,
  stage,
}: {
  study: number;
  accent: string;
  still: boolean;
  stage: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    clock = useRef(0),
    position = useRef(stage);
  useLayoutEffect(
    () =>
      requestArt(canvas.current!, study, accent, still, clock, position, stage),
    [study, accent, still, stage],
  );
  return (
    <div className="request-art" aria-hidden="true">
      <canvas ref={canvas} />
      {study === 1 && (
        <div className="dial">
          <span>{stage + 1}</span> of 3
        </div>
      )}
    </div>
  );
}
function Requests() {
  const [stage, setStage] = useState(1),
    [history, show] = useState(false);
  const current = updates[stage];
  return (
    <Board names={["Relay", "Meridian", "Bloom"]}>
      {({ study, accent, still, hidden }) => (
        <div className="request">
          <small>Private Office &nbsp; / &nbsp; AK-01</small>
          <h1>Capital call review</h1>
          <small>{hidden ? "••••••" : "£185,000"} · Cash comparison only</small>
          <Art {...{ study, accent, still, stage }} />
          <div className="milestones">
            {updates.map(({ label }, i) => (
              <span key={label} aria-current={i === stage ? "step" : undefined}>
                {i < stage ? "✓ " : ""}
                {label}
              </span>
            ))}
          </div>
          <div className="update" aria-live="polite">
            <div className="row">
              Eleanor Shaw <small>{current.date}</small>
            </div>
            <p>{current.note}</p>
            <div className="deadline">
              {current.next}
              <span>{current.when}</span>
            </div>
          </div>
          <button
            className="history"
            aria-expanded={history}
            onClick={() => show(!history)}
          >
            Request history <span>{history ? "−" : "+"}</span>
          </button>
          {history && (
            <div className="log">
              <small>15 Dec · 09:10</small>Cash comparison requested
              {updates.slice(0, stage + 1).map((u) => (
                <div key={u.label}>
                  <small>{u.date}</small>
                  {u.label}
                </div>
              ))}
            </div>
          )}
          <footer>
            Preview request stage
            <div className="preview">
              {updates.map(({ label }, i) => (
                <button
                  key={label}
                  aria-pressed={stage === i}
                  onClick={() => setStage(i)}
                >
                  {label}
                </button>
              ))}
            </div>
          </footer>
        </div>
      )}
    </Board>
  );
}
createRoot(document.getElementById("root")!).render(<Requests />);
