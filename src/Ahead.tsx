import { stored } from "./storage";
import { resolveSubject } from "./subjects";
import { defaultSchedule, movements } from "./model";
import { useLayout } from "./useLayout";
import { drawAurora, scaleFor, x } from "./art/aurora";
import { SeniContext } from "./Contacts";
import { useState, useRef, useContext, useMemo } from "react";
import { gbp, outlook, type Phase } from "./model";

type Plan = ReturnType<typeof outlook>;
function Aurora({
  plan,
  y,
  active,
  select,
}: {
  plan: Plan;
  y: (value: number) => number;
  active: string;
  select: (s: string) => void;
}) {
  const { theme, paused } = useContext(SeniContext);
  const canvas = useRef<HTMLCanvasElement>(null),
    clock = useRef(0);
  useLayout(() => {
    const el = canvas.current!;
    if (!el.getContext("2d")) return;
    const accent = getComputedStyle(document.body)
      .getPropertyValue("--a")
      .trim();
    return drawAurora(el, plan, y, active, accent, paused, clock);
  }, [theme, paused, plan, active, y]);
  return (
    <figure className="aurora">
      <figcaption>Projected balance</figcaption>
      <canvas ref={canvas} aria-hidden="true" />
      {plan.events.map((e) => (
        <button
          key={e.key}
          aria-label={e.name + " on " + e.date + ", balance " + gbp(e.balance)}
          aria-pressed={active === e.key}
          onClick={() => select(e.key)}
          style={{
            left: (x(e.day) + 170) / 3.4 + "%",
            top: (y(e.balance) + 124) / 2.48 + "%",
          }}
        />
      ))}
      <div className="dates">
        <span>15 Dec</span>
        <span>Jan</span>
        <span>Feb</span>
        <span>15 Mar</span>
      </div>
    </figure>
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
  const schedule = stored("schedule", defaultSchedule);
  const history = movements();
  const { plans, y } = useMemo(() => {
    const plans = [false, true].map((v) =>
      outlook(phase, v, schedule, 0, history),
    );
    return { plans, y: scaleFor(plans) };
  }, [phase, schedule, history]);
  const plan = plans[Number(early)];
  const custom =
    history.length > 0 ||
    JSON.stringify(schedule) !== JSON.stringify(defaultSchedule);
  const { opening, events, closing, low, gapDays } = plan;
  const current = events.find((e) => e.key === active) ?? low;
  if (hidden)
    return (
      <>
        <h1>Looking ahead</h1>
        <p>Use the eye to reveal private details.</p>
      </>
    );
  return (
    <div className="changes ahead">
      <h1>Looking ahead</h1>
      <small>Current account · Next 90 days · Illustration</small>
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
            {v ? "Early · 21 Jan" : "Planned · 4 Feb"}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <div className="big">
          {gbp(Math.abs(low.balance))}{" "}
          <span>{low.balance < 0 ? "shortfall" : "lowest balance"}</span>
        </div>
        <p className="reading">
          {custom
            ? "With the capital call on " +
              plan.callDate +
              ", cash reaches its lowest point on " +
              low.date +
              ". " +
              (low.balance < 0
                ? "The projected payments exceed available funds."
                : "All scheduled payments are covered.")
            : gapDays
              ? "The capital call comes seven days before the bond is due to pay out on 28 January."
              : "The bond is due to pay out a week before the capital call. Cash reaches its low point on 3 March."}
        </p>
      </div>
      <Aurora y={y} plan={plan} active={current.key} select={select} />
      <div className="line checkpoint" aria-live="polite">
        <span>
          {current.date} · {current.name}
          <small>Projected balance after</small>
        </span>
        <span className="money" data-negative={current.balance < 0}>
          {gbp(current.balance)}
        </span>
      </div>
      <div className="drivers">
        {events.map((e) => (
          <button
            key={e.key}
            className="row"
            aria-pressed={current.key === e.key}
            onClick={() => select(e.key)}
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
      <details>
        <summary>What’s included?</summary>
        <small>
          15 Dec 2026 to 15 Mar 2027. Only the entries shown are modelled. Any
          outstanding card balance is assumed paid on 29 December. Payments are
          counted before same-day receipts. The capital call is a request to pay
          into a fund. We assume the bond proceeds reach this account on 28
          January. Both dates could change.
        </small>
        <p>
          {phase ? "The £50,000 transfer has already left this account. " : ""}
          Flexi Saver, portfolio cash, trust and company assets, and borrowing
          are excluded. A negative figure shows an unfunded amount. No overdraft
          is assumed.
        </p>
      </details>
    </div>
  );
}
export function ScenarioNote({ topic }: { topic: string }) {
  const context = resolveSubject(topic);
  if (context.kind !== "scenario") return null;
  const plan = context.plan;
  if (context.saved) {
    return (
      <div className="transfer-note">
        <small>90-day illustration · Starting cash {gbp(plan.opening)}</small>
        {plan.events.map((e) => (
          <div className="line" key={e.key}>
            <span>
              {e.date} · {e.name}
            </span>
            <span>{gbp(e.amount)}</span>
          </div>
        ))}
        <p>
          Lowest balance {gbp(plan.low.balance)} on {plan.low.date}. Projected
          15 Mar balance {gbp(plan.closing)}.
        </p>
      </div>
    );
  }
  const p = plan;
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
        Assumes full card repayment on 29 Dec. Includes £25,000 school fees on 6
        Jan and £18,000 property costs on 3 Mar. Projected 15 Mar balance{" "}
        {gbp(p.closing)}.
      </small>
    </div>
  );
}
