import { guided } from "./guide";
import { useState } from "react";
import { gbp, defaultSchedule, movements, type Phase } from "../model";
import { stored } from "../storage";
import { callForecast, scaleDates, type Case, timing } from "./case";
function capitalCall(early = true) {
  return callForecast(
    early,
    stored<Phase>("phase", 0),
    stored("schedule", defaultSchedule),
    movements(),
  );
}
export function callNote(account: string) {
  const cash = capitalCall();
  const outcome = cash.gap ? gbp(cash.gap) + " short" : "at " + gbp(cash.after);
  return (
    "If the £185,000 capital call moves from 4 Feb to " +
    cash.date +
    ", our forecast puts " +
    account +
    " " +
    outcome +
    "."
  );
}

export function Timing({ c }: { c: Case }) {
  const [early, setEarly] = useState(true);
  const info = timing(c);
  if (!info)
    return (
      <div className="fact">
        <small>Liquidity plan · 14 Dec</small>One £185,000 call is expected on 4
        Feb and could move to 21 Jan. The £140,000 gilt matures on 28 Jan.
        Confirm the purchase date before comparing cash needs.
      </div>
    );
  const events = [
    {
      date: early ? "2027-01-21" : "2027-02-04",
      label: early ? "21 Jan" : "4 Feb",
      name: early ? "Possible early call" : "Expected call",
      amount: "£185,000",
    },
    {
      date: info.date,
      label: info.label,
      name: "Completion",
      amount: "£350,000 request",
    },
    {
      date: "2027-01-28",
      label: "28 Jan",
      name: "Gilt maturity",
      amount: "+£140,000",
    },
  ].sort((a, b) => a.date.localeCompare(b.date));
  const scale = scaleDates(events.map((e) => e.date));
  const cash = capitalCall(early);
  const n = Math.abs(info.days);
  const gapLabel = n === 1 ? "one day" : n === 6 ? "six days" : n + " days";
  return (
    <section className="timing" data-guide-context="timing">
      <label>Seni · Liquidity check</label>
      <h3>
        {info.days === 0
          ? "The gilt matures on completion day"
          : "The gilt matures " +
            gapLabel +
            (info.days > 0 ? " after" : " before") +
            " completion"}
      </h3>
      {guided && c.stage === 3 ? (
        <p aria-live="polite">
          A fund can ask Alexander to pay in £185,000 he’s already committed. If
          this capital call falls on {cash.date}, his current account would{" "}
          {cash.gap
            ? "be " + gbp(cash.gap) + " short"
            : "have " + gbp(cash.after) + " left"}
          . His gilt, a UK government bond, pays out £140,000 on 28 Jan.
        </p>
      ) : (
        <p>
          {early
            ? "The call could move to 21 Jan, seven days before the gilt pays out."
            : "The expected call on 4 Feb falls seven days after the gilt pays out."}{" "}
          Confirm when funds will clear.
        </p>
      )}
      <div className="filters" role="group" aria-label="Capital call timing">
        {[true, false].map((e) => (
          <button
            key={String(e)}
            aria-pressed={early === e}
            onClick={() => setEarly(e)}
          >
            {e ? "Early · 21 Jan" : "Expected · 4 Feb"}
          </button>
        ))}
      </div>
      <div className="dates" key={String(early)} aria-live="polite">
        <svg viewBox="0 0 300 45" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              d={`M0 23 Q25 ${2 + i * 3} 50 23 C90 ${53 - i * 4} 103 ${i * 3} 150 23 S214 ${4 + i * 3} 250 23 Q280 ${i * 3} 300 23`}
            />
          ))}
          {scale.map((x, i) => (
            <line
              key={i}
              x1={x * 3}
              y1="23"
              x2={50 + i * 100}
              y2="45"
              stroke="#bcd8ff"
              strokeWidth="0.6"
            />
          ))}
        </svg>
        {events.map((e, i) => (
          <div key={e.name}>
            <i style={{ left: scale[i] + "%" }} />
            <time>{e.label}</time>
            <strong>{e.name}</strong>
            <small>{e.amount}</small>
          </div>
        ))}
      </div>
      <small>
        One capital call, two possible dates. The completion date is client
        stated.
      </small>
      <div className="cashcheck" aria-live="polite">
        <strong>
          {cash.gap
            ? gbp(cash.gap) + " current account shortfall"
            : gbp(cash.after) + " left in the current account"}
        </strong>
        <p>
          Projected balance before the {cash.date} call: {gbp(cash.before)}. The
          call requires £185,000. Savings, portfolio cash and the proposed
          property transaction are excluded.
        </p>
        <details>
          <summary>How this was calculated</summary>
          <div>Current balance · {gbp(cash.opening)}</div>
          {cash.prior.map((e, i) => (
            <div key={i}>
              {e.date} · {e.name} · {gbp(e.amount)}{" "}
              {e.key === "card" ? "(assumed)" : ""}
            </div>
          ))}
          <div>Balance after call · {gbp(cash.after)}</div>
        </details>
      </div>
      <details>
        <summary>Based on 3 sources</summary>
        <details>
          <summary>Cash forecast · 15 Dec</summary>£185,000 expected on 4
          February 2027. The earliest date modelled is 21 January.
        </details>
        <details>
          <summary>Fixed income holdings · 14 Dec close</summary>UK gilt ·
          £140,000 redemption expected on 28 January 2027.
        </details>
        <details>
          <summary>Client correspondence · 15 Dec</summary>
          {c.reply}
        </details>
      </details>
    </section>
  );
}
