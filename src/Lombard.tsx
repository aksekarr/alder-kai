import { useState } from "react";
import { collateral, lendingValue, pledged } from "./investments";
import { money, lombardLimit, lombardDebt, marginPosition } from "./model";
const gbp = (v: number) => money(v, false);
const { headroom, available, usage } = marginPosition(lendingValue);
const subject = "Lombard lending · 15 Dec";
const call = "Margin call · 8 Oct · Closed";
const warning = "Margin warning · 7 Oct · Closed";
const stamp =
  "Securities at 14 Dec close · Credit checked 15 Dec 2026, 09:00 GMT";
const notices = [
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
function Cover() {
  const end = 14 + 292 * usage;
  return (
    <svg className="cover" viewBox="0 0 320 62" aria-hidden="true">
      {Array.from({ length: 96 }, (_, i) => {
        const x = 14 + (292 * i) / 95;
        const h = 9 + 12 * Math.sin((i * Math.PI) / 95) ** 2;
        return (
          <path
            key={i}
            d={`M${x} ${31 - h}v${2 * h}`}
            opacity={x < end ? 0.28 : 0.95}
            strokeDasharray="0.4 3.3"
            strokeWidth="1.35"
          />
        );
      })}
      <path d={`M14 31H${end}`} opacity=".4" />
      <path d={`M${end} 31H306`} />
      {[14, end, 306].map((x) => (
        <g key={x}>
          <circle
            cx={x}
            cy="31"
            r="8"
            fill="currentColor"
            stroke="none"
            opacity=".12"
          />
          <circle cx={x} cy="31" r="2.7" fill="currentColor" />
        </g>
      ))}
    </svg>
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
        <p>
          Show balances to view your facility, pledged holdings and notices.
        </p>
      ) : (
        <>
          <div className="big">{gbp(lombardDebt)}</div>
          <small>
            Outstanding · {(100 * lombardDebt) / lombardLimit}% of{" "}
            {gbp(lombardLimit)} facility
          </small>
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
              <div className="line">
                <h2>Within limits</h2>
                <span className="accent">No action required</span>
              </div>
              <small>{stamp}</small>
              <Cover />
              <div className="line cover-label">
                <small>{usage * 100}% of lending value used</small>
                <small>Headroom</small>
              </div>
              <div className="line">
                <span className="money">{gbp(lombardDebt)}</span>
                <span className="money accent">{gbp(headroom)}</span>
              </div>
              <div className="statement">
                <Line name="Pledged investments" value={pledged} />
                <Line name="Lending value" value={lendingValue} />
                <Line name="Available to draw" value={available} />
              </div>
              <p>
                Your collateral covers {gbp(headroom)} more than you owe. Your
                agreed facility limit leaves {gbp(available)} available to draw.
              </p>
              <button className="secondary" onClick={() => ask(subject)}>
                Discuss with Eleanor ↗
              </button>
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
              <button className="secondary" onClick={() => ask(subject)}>
                Discuss with Eleanor ↗
              </button>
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
                  <button className="link" onClick={() => ask(n.topic)}>
                    Discuss this notice with Eleanor ↗
                  </button>
                </details>
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
}
