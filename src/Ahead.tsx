import { useState } from "react";
import { money, outlook, type Phase } from "./model";

type Plan = ReturnType<typeof outlook>;
const gbp = (n: number) => money(n, false);
const x = (day: number) => 12 + (336 * day) / 90;
// Fixed vertical scale so the two scenarios can be compared directly.
const y = (value: number) => 112 - value / 2800;
function Horizon({
  plan,
  active,
  select,
}: {
  plan: Plan;
  active: string;
  select: (s: string) => void;
}) {
  const points = [
    { day: 0, balance: plan.opening, name: "Today" },
    ...plan.events,
    { day: 90, balance: plan.closing, name: "End" },
  ];
  const path = points
    .map(({ day, balance }, i) =>
      i === 0
        ? "M12 " + y(balance)
        : "H" +
          (x(day) - 3) +
          " Q" +
          x(day) +
          " " +
          y(points[i - 1].balance) +
          " " +
          x(day) +
          " " +
          (y(points[i - 1].balance) +
            (y(balance) - y(points[i - 1].balance)) * 0.12) +
          " V" +
          y(balance),
    )
    .join(" ");
  return (
    <div className="horizon">
      <svg viewBox="0 0 360 168" aria-hidden="true">
        <defs>
          <linearGradient id="mist" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".18" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="pearl">
            <stop stopColor="currentColor" stopOpacity=".85" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={path + " V112 H12 Z"} stroke="none" fill="url(#mist)" />
        <path d="M12 112H348" strokeDasharray="2 4" opacity=".55" />
        <text x="12" y="127" fill="currentColor" stroke="none" fontSize="12">
          £0
        </text>
        <path d={path} strokeWidth="1.25" />
        {points.slice(0, -1).map((p, i) => {
          const next = points[i + 1];
          return (
            <g
              key={p.name}
              style={{ color: p.balance < 0 ? "#ffb193" : undefined }}
            >
              {p.balance < 0 && (
                <path
                  d={
                    "M" +
                    x(p.day) +
                    " 112 V" +
                    y(p.balance) +
                    " H" +
                    x(next.day) +
                    " V112"
                  }
                  strokeWidth="1.6"
                />
              )}
              {Array.from(
                { length: Math.ceil((next.day - p.day) * 3) },
                (_, j) => (
                  <circle
                    key={j}
                    cx={x(p.day) + j * 1.23}
                    cy={
                      y(p.balance) +
                      Math.sin(j * 13.35) * Math.cos(j * 0.21) * 8
                    }
                    r={0.46 + (j % 5) * 0.12}
                    opacity={0.25 + (j % 4) * 0.13}
                  />
                ),
              )}
            </g>
          );
        })}
        {points.map((p) => (
          <g
            key={p.name}
            transform={"translate(" + x(p.day) + " " + y(p.balance) + ")"}
          >
            <circle
              r={p.name === active ? 14 : 9}
              style={{ fill: "url(#pearl)" }}
            />
            <circle r={p.name === active ? 3.8 : 2.3} />
            {p.name === active && <circle r="8" className="ring" />}
          </g>
        ))}
      </svg>
      {plan.events.map((e) => (
        <button
          key={e.name}
          aria-label={e.name + " on " + e.date}
          aria-pressed={active === e.name}
          style={{ left: x(e.day) / 3.6 + "%", top: y(e.balance) / 1.68 + "%" }}
          onClick={() => select(e.name)}
        />
      ))}
    </div>
  );
}
export function Ahead({
  phase,
  early,
  setEarly,
  hidden,
}: {
  phase: Phase;
  early: boolean;
  setEarly: (v: boolean) => void;
  hidden: boolean;
}) {
  const [active, select] = useState("Capital call");
  const plan = outlook(phase, early);
  const { opening, events, closing, low, gapDays } = plan;
  const current = events.find((e) => e.name === active)!;
  if (hidden)
    return (
      <>
        <h1>Looking ahead</h1>
        <p>Show balances to view your cash forecast.</p>
      </>
    );
  return (
    <div className="changes ahead">
      <h1>Looking ahead</h1>
      <small>Current account · Next 90 days · Illustration</small>
      <div aria-live="polite">
        <div className="big">
          {gbp(Math.abs(low.balance))}{" "}
          <span>{gapDays ? "shortfall" : "lowest balance"}</span>
        </div>
        <p className="reading">
          {gapDays
            ? "The capital call falls seven days before the bond pays out. You’d need to cover the gap until 28 January."
            : "The bond is due to pay out a week before the capital call. Cash reaches its low point on 3 March."}
        </p>
      </div>
      <div className="options" role="group" aria-label="Capital call date">
        {[false, true].map((v) => (
          <button
            key={String(v)}
            aria-pressed={early === v}
            onClick={() => {
              setEarly(v);
              select("Capital call");
            }}
          >
            {v ? "Two weeks early · 21 Jan" : "As planned · 4 Feb"}
          </button>
        ))}
      </div>
      <div className="line bookends">
        <div>
          <small>15 Dec · Available</small>
          <span className="money">{gbp(opening)}</span>
        </div>
        <div>
          <small>15 Mar · Projected</small>
          <span className="money">{gbp(closing)}</span>
        </div>
      </div>
      <Horizon plan={plan} active={active} select={select} />
      <div className="line checkpoint" aria-live="polite">
        <span>
          {current.date} · After {current.name.toLowerCase()}
        </span>
        <span className="money">{gbp(current.balance)}</span>
      </div>
      <div className="drivers">
        {events.map((e) => (
          <button
            key={e.name}
            className="row"
            aria-pressed={active === e.name}
            onClick={() => select(e.name)}
          >
            <span className="when">{e.date}</span>
            <span>
              {e.name}
              <small>{e.status}</small>
            </span>
            <span className="money">
              {e.amount > 0 ? "+" : ""}
              {gbp(e.amount)}
            </span>
          </button>
        ))}
      </div>
      <details>
        <summary>What’s included?</summary>
        <small>
          15 Dec 2026 to 15 Mar 2027. Only the four payments shown are modelled.
          The capital call is a request to pay into a fund. We assume the bond
          proceeds reach this account on 28 January. Both dates could change.
        </small>
        <p>
          {phase ? "The £50,000 transfer has already left this account. " : ""}
          Portfolio cash, trust and company assets, and borrowing are excluded.
          A negative figure shows an unfunded amount. No overdraft is assumed.
        </p>
      </details>
    </div>
  );
}
export function ScenarioNote({ topic }: { topic: string }) {
  const p = [
    outlook(0, false),
    outlook(0, true),
    outlook(1, false),
    outlook(1, true),
  ].find((v) => v.topic === topic);
  if (!p) return null;
  return (
    <div className="transfer-note">
      <small>Current account · 90-day illustration</small>
      <p>
        With {gbp(p.opening)} available on 15 Dec, a £185,000 call on{" "}
        {p.callDate}{" "}
        {p.gapDays
          ? "leaves a seven-day gap of " + gbp(-p.low.balance)
          : "leaves a minimum balance of " + gbp(p.low.balance)}
        . Bond proceeds of £140,000 are expected on 28 Jan.{" "}
        {p.gapDays
          ? "The planned 4 Feb date avoids the gap."
          : "This assumes the call stays on 4 Feb."}
      </p>
      <small>
        Includes £25,000 school fees on 6 Jan and £18,000 property costs on 3
        Mar. Projected 15 Mar balance {gbp(p.closing)}.
      </small>
    </div>
  );
}
