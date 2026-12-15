import { useState } from "react";
import {
  outlook,
  money,
  paymentDay,
  defaultSchedule,
  type Schedule,
  type Phase,
} from "./model";
import { useStored } from "./storage";
const gbp = (v: number) => money(v, false);
export function Payments({
  phase,
  forecast,
}: {
  phase: Phase;
  forecast: () => void;
}) {
  const [schedule, update] = useStored<Schedule>("schedule", defaultSchedule);
  const [step, show] = useState("list");
  const [name, pick] = useState("Linden Architects");
  const [amount, enter] = useState("");
  const [date, setDate] = useState("2026-12-21");
  const [reference, write] = useState("");
  const [notice, say] = useState("");
  const [cancel, request] = useState("");
  const payees = [
    "Linden Architects",
    "Westmere School",
    "Marley & Finch",
    "Northbank Insurance",
  ];
  const value = Number(amount),
    day = paymentDay(date);
  const plan = outlook(phase, false, schedule);
  const proposed = { name, day, amount: -value, reference: reference.trim() };
  const next = [...schedule, proposed];
  const projected = step === "review" ? outlook(phase, false, next) : null;
  function review() {
    if (!/^\d+$/.test(amount) || value < 1 || value > plan.opening)
      return say(
        "Enter whole pounds between £1 and " + gbp(plan.opening) + ".",
      );
    if (!Number.isInteger(day) || day < 1 || day > 90)
      return say("Choose 16 December 2026 to 15 March 2027.");
    if (
      schedule.some(
        (p) => p.name === name && p.day === day && p.amount === -value,
      )
    )
      return say("That payment is already scheduled.");
    say("");
    show("review");
  }
  if (step === "form")
    return (
      <form
        className="pay"
        onSubmit={(e) => {
          e.preventDefault();
          review();
        }}
      >
        <h2>Schedule a payment</h2>
        <small>Demo only · No money will be sent</small>
        <label>
          Saved payee
          <select value={name} onChange={(e) => pick(e.target.value)}>
            {payees.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          Amount in whole pounds
          <input
            inputMode="numeric"
            value={amount}
            placeholder="£0"
            onChange={(e) => enter(e.target.value.replace(/[£,]/g, "").trim())}
          />
        </label>
        <label>
          Payment date
          <input
            type="date"
            value={date}
            min="2026-12-16"
            max="2027-03-15"
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label>
          Reference (optional)
          <input
            maxLength={30}
            value={reference}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <small role="alert">{notice}</small>
        <button className="primary">Review payment</button>
        <button
          className="link"
          type="button"
          onClick={() => {
            say("");
            show("list");
          }}
        >
          Cancel
        </button>
      </form>
    );
  if (projected)
    return (
      <div className="pay">
        <h2>Review payment</h2>
        <small>From current account · •• 1234</small>
        <div className="statement">
          <div className="line">
            {name}
            <span className="money">{gbp(value)}</span>
          </div>
          <div className="line">
            {new Date(date).toLocaleDateString("en-GB", {
              dateStyle: "long",
              timeZone: "UTC",
            })}
          </div>
          {reference}
        </div>
        <p>
          With the capital call on 4 February, your lowest projected balance
          would be {gbp(projected.low.balance)} on {projected.low.date}.
        </p>
        {projected.low.balance < 0 && (
          <p className="transfer-note">
            This plan leaves a funding gap. You can change the amount or date
            before continuing.
          </p>
        )}
        <small>Simulation only · No payment will be sent</small>
        <button
          className="primary"
          onClick={() => {
            update(next);
            show("list");
            say("Scheduled in the demo. Today’s balance is unchanged.");
            enter("");
            write("");
          }}
        >
          Schedule in demo
        </button>
        <button className="link" onClick={() => show("form")}>
          Edit payment
        </button>
      </div>
    );
  return (
    <>
      <h2>Upcoming payments</h2>
      <small>Current account · Next 90 days · Demo</small>
      <button
        className="secondary"
        onClick={() => {
          show("form");
          request("");
          say("");
        }}
      >
        Schedule a payment
      </button>
      <p role="status">{notice}</p>
      {plan.events
        .filter((e) => e.status === "Scheduled")
        .map((e) => (
          <div key={e.key}>
            <button
              className="row"
              aria-expanded={cancel === e.key}
              onClick={() => request(cancel === e.key ? "" : e.key)}
            >
              <span>
                {e.name}
                <small>
                  {e.date} {e.day <= 16 ? 2026 : 2027} {e.reference}
                </small>
              </span>
              <span className="money">
                {gbp(e.amount)} <b>›</b>
              </span>
            </button>
            {cancel === e.key && (
              <div className="receipt">
                Remove this payment from the demo and forecast?
                <div className="line">
                  <button onClick={() => request("")}>Keep</button>
                  <button
                    className="accent"
                    onClick={() => {
                      update(schedule.filter((_, i) => String(i) !== e.key));
                      request("");
                      say("Payment cancelled in the demo.");
                    }}
                  >
                    Cancel payment
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      {!schedule.length && <p>No payments scheduled.</p>}
      <button className="link" onClick={forecast}>
        See the 90-day forecast ›
      </button>
    </>
  );
}
