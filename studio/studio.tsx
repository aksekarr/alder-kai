import { createRoot } from "react-dom/client";
import { useRef, useEffect, useState } from "react";
import { Board } from "./Board";
import { gbp, lombardDebt, lombardLimit, marginPosition } from "../src/model";
import { lendingValue, pledged, collateral } from "../src/investments";
import { notices } from "../src/Lombard";
import { instrument } from "./instruments";

const { available, headroom, usage } = marginPosition(lendingValue);
const pct = (n: number) =>
  n.toLocaleString("en-GB", { style: "percent", maximumFractionDigits: 1 });
const names = ["Guilloché", "Tide", "Orrery"];

function Figure({
  study,
  accent,
  still,
}: {
  study: number;
  accent: string;
  still: boolean;
}) {
  const clock = useRef(0);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(
    () => instrument(ref.current!, study, accent, still, clock),
    [study, accent, still],
  );
  return (
    <div className={"figure f" + study}>
      <canvas ref={ref} aria-hidden="true" />
      <div className="value">
        <small>
          {["Facility used", "Lending value used", "Amount borrowed"][study]}
        </small>
        <strong>
          {
            [pct(lombardDebt / lombardLimit), pct(usage), gbp(lombardDebt)][
              study
            ]
          }
        </strong>
        {study === 0 && <small>of {gbp(lombardLimit)}</small>}
      </div>
      {study === 0 ? (
        <div className="scale">
          <span>0</span>
          <span>100%</span>
        </div>
      ) : study === 1 ? (
        <div className="scale">
          <span>£0</span>
          <span>{gbp(lendingValue)}</span>
        </div>
      ) : (
        <div className="legend">
          <span>Facility {pct(lombardDebt / lombardLimit)}</span>
          <span>Lending value {pct(usage)}</span>
        </div>
      )}
    </div>
  );
}
const labels = ["Facility", "Collateral", "Notices"];
function LombardStudies() {
  const [tab, show] = useState(0),
    [detail, expand] = useState(false);
  return (
    <Board names={names}>
      {({ study: i, accent, still, hidden }) => (
        <>
          <h1>Lombard lending</h1>
          <div className="tabs">
            {labels.map((n, j) => (
              <button key={j} aria-pressed={tab === j} onClick={() => show(j)}>
                {n}
              </button>
            ))}
          </div>
          {hidden ? (
            <p className="mask">Use the eye to reveal private details.</p>
          ) : tab === 0 ? (
            <>
              <Figure study={i} accent={accent} still={still} />
              <div className="status">
                <i />
                Within limits <span>·</span> No action required
              </div>
              <div className="summary">
                <small>Available to draw</small>
                <strong>{gbp(available)}</strong>
              </div>
              <div className="row">
                <span>Borrowed</span>
                {gbp(lombardDebt)}
              </div>
              <div className="row">
                <span>Facility limit</span>
                {gbp(lombardLimit)}
              </div>
              <div className="row">
                <span>Lending value</span>
                {gbp(lendingValue)}
              </div>
              <button
                className="row info"
                onClick={() => expand(!detail)}
                aria-expanded={detail}
              >
                <span>
                  Collateral headroom <b>{detail ? "−" : "+"}</b>
                </span>
                {gbp(headroom)}
              </button>
              {detail && (
                <p>
                  Your collateral supports another {gbp(headroom)}. Your agreed
                  limit leaves {gbp(available)} available to draw.
                </p>
              )}
            </>
          ) : tab === 1 ? (
            <>
              <h2>{gbp(pledged)} pledged</h2>
              <p>
                Each percentage shows the share of the holding that counts
                towards your lending value.
              </p>
              {collateral.map((c) => (
                <details key={c.name}>
                  <summary>
                    {c.name}
                    <small>
                      {gbp(c.market)} × {c.rate}%
                    </small>
                  </summary>
                  <p>{gbp(c.lending)} lending value</p>
                </details>
              ))}
              <div className="row">
                <span>Lending value</span>
                {gbp(lendingValue)}
              </div>
            </>
          ) : (
            <>
              <h2>No open notices</h2>
              <p>Archive</p>
              {notices.map((n) => (
                <details key={n.topic}>
                  <summary>
                    {n.title} · Closed<small>{n.date}</small>
                  </summary>
                  <p>{n.text}</p>
                  <p>{n.outcome}</p>
                </details>
              ))}
            </>
          )}
          {!hidden && (
            <footer>
              Securities at 14 Dec close
              <br />
              Credit checked 15 Dec 2026 · 09:00 GMT
            </footer>
          )}
        </>
      )}
    </Board>
  );
}
createRoot(document.querySelector("#root")!).render(<LombardStudies />);
