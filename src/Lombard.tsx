import { Contacts, SeniContext } from "./Contacts";
import { tide } from "./art/tide";
import { useState, useRef, useEffect, useContext } from "react";
import { collateral, lendingValue, pledged } from "./investments";
import { gbp, lombardLimit, lombardDebt, marginPosition } from "./model";
const { headroom, available, usage } = marginPosition(lendingValue);
const subject = "Lombard lending · 15 Dec";
export { subject as lombardSubject };
const call = "Margin call · 8 Oct · Closed";
const warning = "Margin warning · 7 Oct · Closed";
const stamp =
  "Securities at 14 Dec close · Credit checked 15 Dec 2026, 09:00 GMT";
export const notices = [
  {
    topic: call,
    title: "Margin call",
    date: "8 Oct 2026 · 09:15 BST",
    value: 715000,
    text: "The bank requested a £35,000 repayment or additional eligible collateral providing £35,000 of lending value by 12:00 BST on 9 October.",
    outcome:
      "8 Oct · 15:40 BST — The bank accepted additional collateral and closed the call. No repayment was made.",
  },
  {
    topic: warning,
    title: "Early warning",
    date: "7 Oct 2026 · 16:30 BST",
    value: 805000,
    text: "The bank flagged a narrowing buffer after reviewing the pledged assets. No payment was requested.",
    outcome: "8 Oct · 09:15 BST — Superseded by the margin call.",
  },
];
function Line({ name, value }: { name: string; value: number }) {
  return (
    <div className="line">
      <span>{name}</span>
      <span className="money">{gbp(value)}</span>
    </div>
  );
}
export function LombardNote({ topic }: { topic: string }) {
  const notice = notices.find((n) => n.topic === topic);
  if (topic !== subject && !notice) return null;
  return (
    <div className="transfer-note lombard-note">
      <small>{notice ? "Archived · " + notice.date : stamp}</small>
      <Line name="Outstanding" value={lombardDebt} />
      <Line name="Lending value" value={notice?.value ?? lendingValue} />
      <Line
        name={
          notice?.topic === call ? "Shortfall at issue" : "Collateral headroom"
        }
        value={Math.abs(marginPosition(notice?.value ?? lendingValue).headroom)}
      />
      {notice ? (
        <>
          <p>{notice.text}</p>
          <small>{notice.outcome}</small>
        </>
      ) : (
        <small>Within limits · No action required</small>
      )}
    </div>
  );
}
export function Tide({ ratio = usage }: { ratio?: number }) {
  const { paused, theme } = useContext(SeniContext);
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);
  useEffect(() => {
    const canvas = ref.current!;
    if (!canvas.getContext("2d")) return;
    const accent = getComputedStyle(canvas).getPropertyValue("--a").trim();
    return tide(canvas, accent, paused, clock, ratio);
  }, [paused, theme, ratio]);
  return (
    <figure className="tide">
      <canvas ref={ref} aria-hidden="true" />
      <figcaption>
        Lending value used
        <strong>
          {ratio.toLocaleString("en-GB", {
            style: "percent",
            maximumFractionDigits: 2,
          })}
        </strong>
      </figcaption>
      <div className="tide-scale">
        <span>£0</span>
        <span>{gbp(lendingValue)}</span>
      </div>
    </figure>
  );
}
export function Lombard({
  hidden,
  ask,
}: {
  hidden: boolean;
  ask: (s: string) => void;
}) {
  const [tab, select] = useState("Facility");
  return (
    <div className="lombard">
      <h1>Lombard lending</h1>
      {hidden ? (
        <p>Use the eye to reveal private details.</p>
      ) : (
        <>
          <div className="lenses" role="group" aria-label="Lombard lending">
            {["Facility", "Collateral", "Notices"].map((t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() => select(t)}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === "Facility" ? (
            <>
              <Tide />
              <div className="tide-status">
                Within limits · No action required
              </div>
              <div className="tide-available">
                <Line name="Available to draw" value={available} />
              </div>
              <Line name="Borrowed" value={lombardDebt} />
              <Line name="Facility limit" value={lombardLimit} />
              <Line name="Lending value" value={lendingValue} />
              <details className="headroom">
                <summary>
                  Collateral headroom{" "}
                  <span className="money">{gbp(headroom)}</span>
                </summary>
                <p>
                  Your {gbp(pledged)} of pledged investments support another{" "}
                  {gbp(headroom)} of borrowing. You’ve used{" "}
                  {(100 * lombardDebt) / lombardLimit}% of your agreed limit,
                  leaving {gbp(available)} available to draw.
                </p>
              </details>
              <small className="tide-stamp">{stamp}</small>
              <Contacts ask={ask} subject={() => subject} />
            </>
          ) : tab === "Collateral" ? (
            <>
              <h2>{gbp(pledged)} pledged</h2>
              <small>14 Dec 2026 close · Sterling values</small>
              <p>
                The advance rate is the share of each pledged holding the bank
                counts towards your lending value.
              </p>
              {collateral.map((p) => (
                <details key={p.name}>
                  <summary className="row">
                    <span>
                      {p.name}
                      <small>
                        {gbp(p.market)} pledged · {p.rate}%
                      </small>
                    </span>
                    <span className="money">
                      {gbp(p.lending)} <b>⌄</b>
                    </span>
                  </summary>
                  <div className="statement">
                    <Line
                      name={
                        p.units.toLocaleString("en-GB") +
                        " units × " +
                        gbp(p.price)
                      }
                      value={p.market}
                    />
                    <Line name={p.rate + "% lending value"} value={p.lending} />
                  </div>
                </details>
              ))}
              <Line name="Total lending value" value={lendingValue} />
              <small>
                These units are already included in your portfolio. No
                collateral is counted twice.
              </small>
              <Contacts ask={ask} subject={() => subject} />
            </>
          ) : (
            <>
              <h2>No open notices</h2>
              <small>Latest bank check · 15 Dec 2026, 09:00 GMT</small>
              <h2>Archive</h2>
              {notices.map((n) => (
                <details key={n.topic}>
                  <summary className="row">
                    <span>
                      {n.title}
                      <small>{n.date}</small>
                    </span>
                    <span>
                      Closed <b>⌄</b>
                    </span>
                  </summary>
                  <LombardNote topic={n.topic} />
                  <Contacts ask={ask} subject={() => n.topic} />
                </details>
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
}
