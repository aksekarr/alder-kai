import { useState, useRef, useLayoutEffect } from "react";
import {
  canMove,
  foreign,
  ledger,
  money,
  movements,
  outlook,
  defaultSchedule,
  type Currency,
  type Phase,
  type Exchange,
} from "./model";
import { save, stored } from "./storage";
const names = { EUR: "Euro", USD: "US dollar" };
const codes = ["EUR", "USD"] as const;
const gbp = (amount: number) => money(amount, false);
type Props = {
  phase: Phase;
  hidden: boolean;
  open: (s: string) => void;
  ask: (s: string) => void;
};
export function Currencies({ phase, hidden, open, ask }: Props) {
  const [code, choose] = useState<Currency>("EUR");
  const [buy, direction] = useState(true);
  const [input, enter] = useState("");
  const [step, set] = useState<"overview" | "quote" | "review" | "done">(
    "overview",
  );
  const [error, say] = useState("");
  const section = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (section.current) section.current.scrollTop = 0;
  }, [step]);
  const moves = movements();
  const { cash, currencies, foreignCash } = ledger(phase, moves);
  const amount = Number(input);
  const move: Exchange = { kind: "Exchange", amount, currency: code, buy };
  const valid = /^\d+$/.test(input) && canMove(phase, moves, move);
  const limit = buy ? cash : currencies[code];
  const debit = buy ? amount : -amount;
  const done = step === "done";
  const history = moves
    .flatMap((m, i) => (m.kind === "Exchange" ? [{ ...m, id: i + 1 }] : []))
    .reverse();
  const low = outlook(
    phase,
    false,
    stored("schedule", defaultSchedule),
    valid && !done ? debit : 0,
  ).low;
  function start(c: Currency) {
    choose(c);
    enter("");
    direction(cash > 0 || !currencies[c]);
    say("");
    set("quote");
  }
  function confirm() {
    if (
      !valid ||
      JSON.stringify(moves) !== JSON.stringify(movements()) ||
      !save("movements", [...moves, move])
    ) {
      say(
        "Couldn’t complete this exchange. Check your balances and try again.",
      );
      return;
    }
    say("");
    set("done");
  }
  const home = step === "overview" || hidden;
  return (
    <section ref={section} className="product fx">
      <div className="art-slot" aria-hidden="true" />
      <button
        className="back"
        onClick={() =>
          home
            ? open("overview")
            : set(step === "review" ? "quote" : "overview")
        }
      >
        ‹ &nbsp;{" "}
        {home
          ? "Banking"
          : step === "review"
            ? "Edit exchange"
            : "Currency accounts"}
      </button>
      <h1>
        {home
          ? "Currency accounts"
          : done
            ? "Exchange complete"
            : step === "review"
              ? "Review exchange"
              : "Exchange money"}
      </h1>
      {hidden ? (
        <p>Show balances to view your currency accounts.</p>
      ) : home ? (
        <>
          <div className="big">{gbp(foreignCash)}</div>
          <small>Sterling equivalent · 15 Dec 2026</small>
          <div className="fx-list">
            {codes.map((c) => (
              <button className="row" key={c} onClick={() => start(c)}>
                <span>
                  {names[c]}
                  <small>
                    {c} · £1 = {foreign(c, 1)}
                  </small>
                </span>
                <span className="money">
                  {foreign(c, currencies[c])} <b>›</b>
                  <small>{gbp(currencies[c])}</small>
                </span>
              </button>
            ))}
          </div>
          <small>Fixed demo rates · No exchange fee</small>
          <button
            className="primary"
            onClick={() => start(codes.find((c) => currencies[c] > 0) ?? "EUR")}
          >
            Exchange money
          </button>
          <button className="secondary" onClick={() => open("International")}>
            International payments
          </button>
          {history.length > 0 && (
            <>
              <h2>Exchange history</h2>
              {history.map((m) => (
                <div key={m.id} className="row">
                  <span>
                    {m.buy ? "GBP → " + m.currency : m.currency + " → GBP"}
                    <small>15 Dec · AK-B{m.id}</small>
                  </span>
                  <span className="money">
                    {m.buy ? "+" : "−"}
                    {foreign(m.currency, m.amount)}
                    <small>{gbp(m.buy ? -m.amount : m.amount)}</small>
                  </span>
                </div>
              ))}
            </>
          )}
          <button className="link" onClick={() => ask("Currency accounts")}>
            Discuss with Eleanor ↗
          </button>
        </>
      ) : (
        <>
          {step === "quote" && (
            <div className="options" role="group" aria-label="Currency">
              {codes.map((c) => (
                <button
                  key={c}
                  aria-pressed={code === c}
                  onClick={() => start(c)}
                >
                  {names[c]} · {c}
                </button>
              ))}
            </div>
          )}
          <div className="fx-pair">
            <span>{buy ? "GBP" : code}</span>
            <svg viewBox="0 0 150 50" aria-hidden="true">
              {Array.from({ length: 11 }, (_, i) => (
                <path
                  key={i}
                  d={`M1 25 C42 ${-32 + i * 11.4} 108 ${82 - i * 11.4} 149 25`}
                  strokeDasharray="0.3 3"
                  opacity={0.8 - Math.abs(i - 5) * 0.1}
                />
              ))}
            </svg>
            <span>{buy ? code : "GBP"}</span>
          </div>
          <div className="fx-caption">
            £1 = {foreign(code, 1)} · Fixed demo rate
          </div>
          {step === "quote" && (
            <>
              <button
                className="link"
                onClick={() => {
                  direction(!buy);
                  enter("");
                  say("");
                }}
              >
                ⇄ &nbsp; Reverse direction
              </button>
              <div className="pay">
                <label>
                  {buy ? "You send" : "You receive"} · Whole pounds
                  <input
                    inputMode="numeric"
                    placeholder="£0"
                    value={input}
                    onChange={(e) =>
                      enter(e.target.value.replace(/[£,]/g, "").trim())
                    }
                  />
                </label>
                <button
                  className="accent"
                  disabled={!limit}
                  onClick={() => enter(String(limit))}
                >
                  {buy ? "Current account" : "Currency account"} ·{" "}
                  {buy ? gbp(limit) : foreign(code, limit)} available
                </button>
                {!limit ? (
                  <p>There’s no balance to exchange in this direction.</p>
                ) : input && !valid ? (
                  <p role="alert">
                    Enter a whole amount from £1 to {gbp(limit)}.
                  </p>
                ) : null}
              </div>
            </>
          )}
          {(valid || done) && (
            <>
              <div className="statement">
                <div className="line">
                  You {done ? "sent" : "send"}
                  <span className="money">
                    {buy ? gbp(amount) : foreign(code, amount)}
                  </span>
                </div>
                <div className="line">
                  Exchange fee<span>£0</span>
                </div>
                <div className="line">
                  You {done ? "received" : "receive"}
                  <span className="money">
                    {buy ? foreign(code, amount) : gbp(amount)}
                  </span>
                </div>
              </div>
              <small>{done ? "Balances now" : "After exchange"}</small>
              <div className="line">
                Current account
                <span className="money">{gbp(done ? cash : cash - debit)}</span>
              </div>
              <div className="line">
                {names[code]} account
                <span className="money">
                  {foreign(code, currencies[code] + (done ? 0 : debit))}
                </span>
              </div>
              {step === "review" && (
                <p>
                  With this exchange, your lowest projected sterling balance
                  over 90 days is {gbp(low.balance)} on {low.date}.{" "}
                  {low.balance < 0 && "This leaves a funding gap."}
                </p>
              )}
            </>
          )}
          {done ? (
            <>
              <p>15 Dec 2026 · AK-B{moves.length} · Demo</p>
              <button className="primary" onClick={() => set("overview")}>
                View currency accounts
              </button>
            </>
          ) : (
            <>
              <button
                className="primary"
                disabled={!valid}
                onClick={() => (step === "quote" ? set("review") : confirm())}
              >
                {step === "quote" ? "Review exchange" : "Confirm demo exchange"}
              </button>
              <p role="status">{error}</p>
              <small>Simulation only · Total wealth stays the same.</small>
            </>
          )}
        </>
      )}
    </section>
  );
}
