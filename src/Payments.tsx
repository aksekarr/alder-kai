import { useLayout } from "./useLayout";
import { Contacts } from "./Contacts";
import { useState, useRef } from "react";
import { drawTransfer } from "./art/transfer";
import {
  outlook,
  gbp,
  paymentDay,
  defaultSchedule,
  instalments,
  movements,
  canMove,
  cashActivity,
  activitySubject,
  type Schedule,
  type Phase,
  type Payee,
  type Movement,
} from "./model";
import { stored, save } from "./storage";
export const defaults: Payee[] = [
  "Linden Architects",
  "Westmere School",
  "Marley & Finch",
  "Northbank Insurance",
].map((name, i) => ({ name, ending: String(3148 + i * 1293) }));
const dateLabel = (day: number) =>
  new Date(Date.UTC(2026, 11, 15 + day)).toLocaleDateString("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
type Base = { phase: Phase; open: (view: string) => void };
export function Upcoming({ phase, open }: Base) {
  const [cancel, request] = useState("");
  const [notice, say] = useState("");
  const schedule = stored("schedule", defaultSchedule);
  const rows = outlook(phase, false, schedule).events.filter(
    (e) => e.status === "Scheduled",
  );
  function remove(index: number, series?: string) {
    const next = schedule.filter((p, i) =>
      series ? p.series !== series : i !== index,
    );
    if (!save("schedule", next, schedule)) return say("Couldn’t save changes.");
    request("");
    say(series ? "Standing order cancelled." : "Payment cancelled.");
  }
  return (
    <>
      <h2>Upcoming payments</h2>
      <small>Current account · Next 90 days</small>
      <button className="secondary" onClick={() => open("Schedule")}>
        Schedule a payment
      </button>
      <p role="status">{notice}</p>
      {rows.map((e) => {
        const p = schedule[Number(e.key)];
        return (
          <div key={e.key}>
            <button
              className="row"
              aria-expanded={cancel === e.key}
              onClick={() => request(cancel === e.key ? "" : e.key)}
            >
              <span>
                {e.name}
                <small>
                  {dateLabel(e.day)} {p.frequency && " · " + p.frequency}{" "}
                  {e.reference}
                </small>
              </span>
              <span className="money">
                {gbp(e.amount)} <b>›</b>
              </span>
            </button>
            {cancel === e.key && (
              <div className="receipt">
                Remove{" "}
                {p.series
                  ? "this instalment or the entire standing order"
                  : "this payment"}{" "}
                from the forecast?
                <div className="line">
                  <button onClick={() => request("")}>Keep</button>
                  <button
                    className="accent"
                    onClick={() => remove(Number(e.key))}
                  >
                    {p.series ? "Skip this date" : "Cancel payment"}
                  </button>
                </div>
                {p.series && (
                  <button
                    className="link"
                    onClick={() => remove(Number(e.key), p.series)}
                  >
                    Cancel standing order
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
      {!rows.length && <p>No payments scheduled.</p>}
      <button className="link" onClick={() => open("ahead")}>
        See the 90-day forecast ›
      </button>
    </>
  );
}

function PaymentLight({ theme, paused }: { theme: number; paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const origin = useRef({ start: null as number | null, held: 0 });
  useLayout(
    () =>
      drawTransfer(canvas.current, 2, theme, paused, performance.now(), origin),
    [theme, paused],
  );
  return <canvas id="stream" ref={canvas} aria-hidden="true" />;
}
type Step =
  | "home"
  | "payees"
  | "add"
  | "form"
  | "review"
  | "history"
  | "receipt"
  | "between"
  | "scheduled";
type Props = Base & {
  initialEnding?: string;
  initialReceipt?: string;
  hidden: boolean;
  theme: number;
  paused: boolean;
  ask: (s: string) => void;
  initial: "schedule" | "home" | "form" | "between" | "payees" | "history";
};
export function Payments({
  phase,
  open,
  hidden,
  theme,
  paused,
  ask,
  initial,
  initialEnding,
  initialReceipt,
}: Props) {
  const [step, show] = useState<Step>(
    initialReceipt ? "receipt" : initial === "schedule" ? "form" : initial,
  );
  const [timing, when] = useState(initial === "schedule" ? "Once" : "Now");
  const [date, setDate] = useState("2026-12-21");
  const [count, times] = useState(3);
  const [amount, enter] = useState("");
  const [reference, write] = useState("");
  const [notice, say] = useState("");
  const [id, select] = useState(initialReceipt ?? "");
  const [fresh, animate] = useState(false);
  const [newName, rename] = useState("");
  const [remove, confirmRemove] = useState("");
  const payees = stored("payees", defaults);
  const [ending, pick] = useState(initialEnding ?? payees[0]?.ending ?? "");
  const recipient = payees.find((p) => p.ending === ending);
  const schedule = stored("schedule", defaultSchedule);
  const history = movements();
  const plan = outlook(phase, false, schedule);
  const posted = cashActivity("Current account", phase).posted.filter(
    (r) => r.amount < 0,
  );
  const receipt = posted.find((r) => r.id === id);
  const value = Number(amount),
    now = timing === "Now",
    repeat = !now && timing !== "Once";
  const days = now
    ? [0]
    : instalments(paymentDay(date), timing, repeat ? count : 1);
  const proposed: Schedule = days.map((day) => ({
    day,
    name: recipient?.name ?? "",
    ending,
    amount: -value,
    reference: reference.trim(),
    frequency: repeat ? timing : undefined,
  }));
  const projected =
    step === "review"
      ? outlook(
          phase,
          false,
          now ? schedule : [...schedule, ...proposed],
          now ? value : 0,
        )
      : null;
  const section = useRef<HTMLElement>(null);
  useLayout(() => {
    if (section.current) section.current.scrollTop = 0;
  }, [step]);
  function go(next: Step) {
    say("");
    confirmRemove("");
    show(next);
  }
  function begin(p?: Payee) {
    pick(p?.ending ?? payees[0]?.ending ?? "");
    enter("");
    write("");
    when("Now");
    go(p || payees.length ? "form" : "add");
  }
  function add() {
    const name = newName.trim();
    if (!name || !/^\p{L}/u.test(name))
      return say("Start the fictional name with a letter.");
    if (payees.some((p) => p.name.toLowerCase() === name.toLowerCase()))
      return say("That payee is already saved.");
    let number = 7000;
    while (
      payees.some((p) => p.ending === String(number)) ||
      history.some(
        (m) => m.kind === "Pay" && m.payee.ending === String(number),
      ) ||
      schedule.some((m) => m.ending === String(number))
    )
      number++;
    const p = { name, ending: String(number) };
    if (!save("payees", [...payees, p], payees))
      return say("Couldn’t save this payee.");
    rename("");
    pick(p.ending);
    go("form");
    say("Payee saved.");
  }
  const reviewed = useRef<{
    history: typeof history;
    schedule: Schedule;
    phase: Phase;
    recipient: Payee;
  } | null>(null);
  function review() {
    if (!recipient) return say("Choose a payee first.");
    if (
      !/^\d+$/.test(amount) ||
      value < 1 ||
      !Number.isSafeInteger(value * days.length)
    )
      return say("Enter a valid amount in whole pounds from £1.");
    if (now && value > plan.opening)
      return say("Enter whole pounds from £1 to " + gbp(plan.opening) + ".");
    if (!now && days.some((d) => !Number.isInteger(d) || d < 1 || d > 90))
      return say(
        "All payments must fall between 16 Dec 2026 and 15 Mar 2027. Choose an earlier start or fewer payments.",
      );
    if (
      !now &&
      schedule.some(
        (s) =>
          s.name === recipient.name &&
          days.includes(s.day) &&
          s.amount === -value,
      )
    )
      return say(
        "A payment with the same amount and payee is already scheduled on one of these dates.",
      );
    reviewed.current = { history, schedule, phase, recipient };
    go("review");
  }
  function confirm() {
    const prior = reviewed.current;
    if (
      !recipient ||
      !prior ||
      prior.history !== history ||
      prior.schedule !== schedule ||
      prior.phase !== phase ||
      prior.recipient !== recipient
    ) {
      go("form");
      return say(
        "Your payment details or balance changed. Please review again.",
      );
    }
    if (now) {
      const move: Movement = {
        kind: "Pay",
        payee: recipient,
        amount: value,
        reference: reference.trim(),
      };
      if (
        !canMove(phase, history, move) ||
        !save("movements", [...history, move], history)
      )
        return say("Payment could not be saved.");
      select("AK-B" + (history.length + 1));
      animate(true);
      go("receipt");
    } else {
      const series = repeat ? String(Date.now()) : undefined;
      if (
        !save(
          "schedule",
          [...schedule, ...proposed.map((p) => ({ ...p, series }))],
          schedule,
        )
      )
        return say("Schedule could not be saved.");
      go("scheduled");
    }
  }
  const row = (title: string, sub: string, click: () => void) => (
    <button className="row" onClick={click}>
      <span>
        {title}
        <small>{sub}</small>
      </span>
      <b>›</b>
    </button>
  );
  const back =
    step === "review"
      ? "form"
      : step === "receipt" && !fresh
        ? "history"
        : "home";
  const toBanking = hidden || step === "home" || step === initial;
  const titles = {
    home: "Pay & transfer",
    form: "Pay someone",
    payees: "Manage payees",
    add: "Add a payee",
    review: "Review payment",
    scheduled: repeat ? "Standing order set up" : "Payment scheduled",
    receipt:
      receipt?.status === "In transit"
        ? "Transfer in transit"
        : fresh
          ? "Payment sent"
          : "Payment receipt",
    history: "Payment history",
    between: "Between my accounts",
  };
  return (
    <section className="product payments" ref={section}>
      <div className="art-slot" aria-hidden="true" />
      <button
        className="back"
        onClick={() => (toBanking ? open("overview") : go(back))}
      >
        ‹ &nbsp; {toBanking ? "Banking" : titles[back]}
      </button>
      {hidden ? (
        <>
          <h1>Payments</h1>
          <p>Use the eye to reveal private details.</p>
        </>
      ) : (
        <>
          <h1>{titles[step]}</h1>
          {step === "home" && (
            <>
              <div className="big">{gbp(plan.opening)}</div>
              <small>Available · Current account · •• 1234</small>
              <button className="primary" onClick={() => begin()}>
                Pay someone
              </button>
              {row(
                "Between my accounts",
                "Savings, credit card and portfolio",
                () => go("between"),
              )}
              {row("Manage payees", payees.length + " saved", () =>
                go("payees"),
              )}
              {row(
                "Upcoming payments",
                "Scheduled payments and standing orders",
                () => open("Upcoming"),
              )}
              {row("Payment history", "Receipts and transfers", () =>
                go("history"),
              )}
            </>
          )}
          {step === "between" && (
            <>
              {row("Flexi Saver", "Deposit or withdraw", () =>
                open("Flexi Saver"),
              )}
              {row(
                "Currency accounts",
                "Exchange sterling, euros or US dollars",
                () => open("Currency accounts"),
              )}
              {row("Credit card", "Make a repayment", () =>
                open("Credit account"),
              )}
              {row(
                "Portfolio cash",
                [
                  "Move £50,000 from current account",
                  "Track transfer",
                  "Transfer receipt",
                ][phase],
                () => open("move"),
              )}
            </>
          )}
          {step === "payees" && (
            <>
              {payees.map((p) => (
                <div key={p.ending}>
                  <button
                    className="row"
                    onClick={() =>
                      confirmRemove(remove === p.ending ? "" : p.ending)
                    }
                    aria-expanded={remove === p.ending}
                  >
                    <span>
                      {p.name}
                      <small>Account · •• {p.ending}</small>
                    </span>
                    <b>{remove === p.ending ? "⌃" : "⌄"}</b>
                  </button>
                  {remove === p.ending && (
                    <div className="receipt">
                      <small>
                        Removing a payee keeps existing payments and standing
                        orders.
                      </small>
                      <div className="line">
                        <button onClick={() => begin(p)}>Pay now</button>
                        <button
                          className="accent"
                          onClick={() => {
                            if (
                              !save(
                                "payees",
                                payees.filter((other) => other !== p),
                                payees,
                              )
                            )
                              return say("Couldn’t remove payee.");
                            confirmRemove("");
                            say("Payee removed.");
                          }}
                        >
                          Remove payee
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              <button
                className="secondary"
                onClick={() => {
                  enter("");
                  write("");
                  when("Now");
                  go("add");
                }}
              >
                Add a payee
              </button>
            </>
          )}
          {step === "add" && (
            <form
              className="pay"
              onSubmit={(e) => {
                e.preventDefault();
                add();
              }}
            >
              <p>
                Use a fictional name. Alder Kai will assign a demo account
                number.
              </p>
              <label>
                Payee name
                <input
                  maxLength={36}
                  value={newName}
                  onChange={(e) => rename(e.target.value)}
                  placeholder="e.g. Rowan Studio"
                />
              </label>
              <button className="primary">Save payee</button>
            </form>
          )}
          {step === "form" && (
            <form
              className="pay"
              onSubmit={(e) => {
                e.preventDefault();
                review();
              }}
            >
              <small>
                From current account · {gbp(plan.opening)} available
              </small>
              {payees.length > 0 && (
                <label>
                  Saved payee
                  <select value={ending} onChange={(e) => pick(e.target.value)}>
                    {payees.map((p) => (
                      <option key={p.ending} value={p.ending}>
                        {p.name} · •• {p.ending}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <button
                className="accent"
                type="button"
                onClick={() => go("add")}
              >
                + Add a payee
              </button>
              <label>
                Amount in whole pounds
                <input
                  inputMode="numeric"
                  value={amount}
                  placeholder="£0"
                  onChange={(e) =>
                    enter(e.target.value.replace(/[£,]/g, "").trim())
                  }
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
              <label>
                When
                <select
                  value={timing}
                  onChange={(e) => {
                    when(e.target.value);
                    times(3);
                  }}
                >
                  <option value="Now">Now · 15 Dec 2026</option>
                  <option value="Once">On a future date</option>
                  <option value="Weekly">Weekly standing order</option>
                  <option value="Monthly">Monthly standing order</option>
                </select>
              </label>
              {!now && (
                <label>
                  {repeat ? "First payment" : "Payment date"}
                  <input
                    type="date"
                    value={date}
                    min="2026-12-16"
                    max="2027-03-15"
                    onChange={(e) => setDate(e.target.value)}
                  />
                </label>
              )}
              {repeat && (
                <label>
                  Number of payments
                  <select
                    value={count}
                    onChange={(e) => times(Number(e.target.value))}
                  >
                    {Array.from(
                      { length: timing === "Weekly" ? 11 : 2 },
                      (_, i) => (
                        <option key={i}>{i + 2}</option>
                      ),
                    )}
                  </select>
                </label>
              )}
              <small>No money will be sent</small>
              <button className="primary">Review payment</button>
              <button
                className="row"
                type="button"
                onClick={() => open("International")}
              >
                International payments <b>↗</b>
              </button>
            </form>
          )}
          {(projected || step === "scheduled") && (
            <>
              <div className="big">{gbp(value)}</div>
              <small>
                {repeat ? timing + " · " + count + " payments" : "One payment"}{" "}
                · Current account
              </small>
              <div className="statement">
                <div className="line">
                  {recipient?.name}
                  <span>•• {ending}</span>
                </div>
                {reference && <p>{reference}</p>}
                {days.map((day) => (
                  <div key={day} className="line">
                    {dateLabel(day)}
                    <span className="money">{gbp(-value)}</span>
                  </div>
                ))}
                {repeat && (
                  <div className="line">
                    Total<span className="money">{gbp(value * count)}</span>
                  </div>
                )}
              </div>
              {projected ? (
                <>
                  <p>
                    {now
                      ? "You’ll have " + gbp(projected.opening) + " left today."
                      : "Today’s balance stays the same. Funds must be available on each payment date. Expected proceeds may arrive later."}{" "}
                    With the capital call on 4 February, your lowest projected
                    balance is {gbp(projected.low.balance)} on{" "}
                    {projected.low.date}.
                  </p>
                  {projected.low.balance < 0 && (
                    <p className="transfer-note">
                      Your forecast shows a funding gap. You can adjust the
                      amount or timing.
                    </p>
                  )}
                  <small>Simulation only · No money will be sent</small>
                  <button className="primary" onClick={confirm}>
                    {now ? "Send in demo" : "Schedule in demo"}
                  </button>
                  <button className="link" onClick={() => go("form")}>
                    Edit payment
                  </button>
                </>
              ) : (
                <>
                  <p>
                    Included in your 90-day forecast. Today’s balance is
                    unchanged.
                  </p>
                  <button className="primary" onClick={() => open("Upcoming")}>
                    View upcoming payments
                  </button>
                  <button className="link" onClick={() => open("ahead")}>
                    See the 90-day forecast ›
                  </button>
                </>
              )}
            </>
          )}
          {step === "history" && (
            <>
              <small>From current account · November and December 2026</small>
              <button className="row" onClick={() => open("International")}>
                Track international payments <b>›</b>
              </button>
              {posted.map((r) => (
                <button
                  key={r.id}
                  className="row"
                  onClick={() => {
                    select(r.id);
                    animate(false);
                    go("receipt");
                  }}
                >
                  <span>
                    {r.name}
                    <small>
                      {r.date} · {r.status}
                    </small>
                  </span>
                  <span className="money">
                    {gbp(r.amount)} <b>›</b>
                  </span>
                </button>
              ))}
            </>
          )}
          {step === "receipt" && receipt && (
            <>
              <div className="big">{gbp(-receipt.amount)}</div>
              <small>
                To {receipt.name} · {receipt.date} 2026
              </small>
              {fresh && <PaymentLight {...{ theme, paused }} />}
              <div className="statement">
                <div className="line">
                  From<span>Current · •• 1234</span>
                </div>
                <div className="line">
                  Reference<span>{receipt.reference}</span>
                </div>
                <div className="line">
                  Receipt<span>{receipt.id}</span>
                </div>
                <div className="line">
                  Balance after payment
                  <span className="money">{gbp(receipt.balance)}</span>
                </div>
              </div>
              <small>{receipt.status} · Simulation only</small>
              <button className="primary" onClick={() => open("overview")}>
                Done
              </button>
              <Contacts ask={ask} subject={() => activitySubject(receipt)} />
            </>
          )}
          <p role="status">{notice}</p>
        </>
      )}
    </section>
  );
}
