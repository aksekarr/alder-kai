import { useLayoutEffect, useRef, useState } from "react";
import {
  annualRate,
  canMove,
  currentDelta,
  defaultSchedule,
  delivery,
  facilityLimit,
  foreign,
  ledger,
  money,
  movements,
  outlook,
  outstanding,
  sendingFee,
  type Movement,
  type Overseas,
  type Phase,
} from "./model";
import { save, stored } from "./storage";
import { drawTransfer } from "./art/transfer";

type Props = {
  phase: Phase;
  hidden: boolean;
  open: (s: string) => void;
  ask: (s: string) => void;
};
const gbp = (n: number) => money(n, false);
const daily = (n: number) => "£" + ((n * annualRate) / 365).toFixed(2);
function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="line">
      <span>{label}</span>
      <span className="money">{value}</span>
    </div>
  );
}
function useBook(phase: Phase, step: string) {
  const ref = useRef<HTMLElement>(null);
  const [error, say] = useState("");
  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
    say("");
  }, [step]);
  const log = movements();
  function commit(m: Movement, index = log.length) {
    const next = log.slice();
    next[index] = m;
    if (
      JSON.stringify(movements()) !== JSON.stringify(log) ||
      (index === log.length && !canMove(phase, log, m)) ||
      !save("movements", next)
    ) {
      say("Your balances may have changed. Please review and try again.");
      return false;
    }
    return true;
  }
  return { log, commit, error, ref, ...ledger(phase, log) };
}
function Amount({
  input,
  enter,
  limit,
}: {
  input: string;
  enter: (s: string) => void;
  limit: number;
}) {
  return (
    <label>
      Amount in whole pounds
      <input
        inputMode="numeric"
        placeholder="£0"
        value={input}
        onChange={(e) => enter(e.target.value.replace(/[£,]/g, "").trim())}
      />
      <button
        type="button"
        className="accent"
        disabled={!limit}
        onClick={() => enter(String(limit))}
      >
        Maximum {gbp(limit)}
      </button>
      {input && (!/^\d+$/.test(input) || +input < 1 || +input > limit) && (
        <small role="alert">
          Enter a whole amount within the available balance.
        </small>
      )}
    </label>
  );
}
function Forecast({ phase, move }: { phase: Phase; move: Movement }) {
  const low = outlook(
    phase,
    false,
    stored("schedule", defaultSchedule),
    -currentDelta(move),
  ).low;
  return (
    <p>
      Lowest projected sterling balance over 90 days is {gbp(low.balance)} on{" "}
      {low.date}. {low.balance < 0 && "This leaves a funding gap."}
    </p>
  );
}
export function Lending({ phase, hidden, open, ask }: Props) {
  const [step, set] = useState<"home" | "amount" | "review" | "done">("home");
  const [draw, choose] = useState(false);
  const [input, enter] = useState("");
  const { log, ref, error, cash, commit } = useBook(phase, step);
  const debt = outstanding(log),
    available = facilityLimit - debt;
  const limit = draw ? available : Math.min(cash, debt);
  const move: Movement = {
    kind: draw ? "Draw" : "Principal",
    amount: Number(input),
  };
  const valid = /^\d+$/.test(input) && canMove(phase, log, move);
  const after = debt + currentDelta(move);
  const used = (100 * debt) / facilityLimit;
  function start(d: boolean) {
    choose(d);
    enter("");
    set("amount");
  }
  const home = hidden || step === "home";
  return (
    <section ref={ref} className="product pay facility">
      <div className="art-slot" aria-hidden="true" />
      <button
        className="back"
        onClick={() =>
          home ? open("overview") : set(step === "review" ? "amount" : "home")
        }
      >
        ‹ &nbsp;
        {home
          ? "Banking"
          : step === "review"
            ? "Edit amount"
            : "Lending facility"}
      </button>
      <h1>
        {home
          ? "Lending facility"
          : step === "done"
            ? draw
              ? "Funds received"
              : "Repayment complete"
            : draw
              ? "Draw funds"
              : "Repay borrowing"}
      </h1>
      {hidden ? (
        <p>Show balances to view your facility.</p>
      ) : home ? (
        <>
          <div className="big">{gbp(debt)}</div>
          <small>Outstanding · Sterling revolving credit</small>
          <div
            className="facility-scale"
            style={{ "--used": used + "%" } as React.CSSProperties}
            role="img"
            aria-label={used + "% used"}
          />
          <Line
            label={Number(used.toFixed(2)) + "% used"}
            value={gbp(facilityLimit) + " limit"}
          />
          <Line label="Available to draw" value={gbp(available)} />
          <div className="dual">
            <button
              className="primary"
              disabled={!debt || !cash}
              onClick={() => start(false)}
            >
              Repay
            </button>
            <button
              className="secondary"
              disabled={!available}
              onClick={() => start(true)}
            >
              Draw funds
            </button>
          </div>
          <h2>Interest</h2>
          <Line
            label="Illustrative annual rate"
            value={annualRate * 100 + "%"}
          />
          <Line label="Estimated daily interest" value={daily(debt)} />
          <small>
            Based on the outstanding balance over 365 days. Interest is
            illustrative and isn’t posted to the demo account or forecast.
          </small>
          {log.some((m) => m.kind === "Principal" || m.kind === "Draw") && (
            <h2>Facility activity</h2>
          )}
          {log
            .map((m, i) =>
              m.kind === "Draw" || m.kind === "Principal" ? (
                <div key={i} className="row">
                  <span>
                    {m.kind === "Draw" ? "Drawdown" : "Repayment"}
                    <small>15 Dec · AK-B{i + 1}</small>
                  </span>
                  <span className="money">{gbp(currentDelta(m))}</span>
                </div>
              ) : null,
            )
            .reverse()}
          <button className="link" onClick={() => ask("Lending facility")}>
            Discuss with Eleanor ↗
          </button>
        </>
      ) : step === "done" ? (
        <>
          <div className="big">{gbp(+input)}</div>
          <small>15 Dec 2026 · AK-B{log.length} · Demo</small>
          <Line label="Outstanding" value={gbp(debt)} />
          <Line label="Available to draw" value={gbp(available)} />
          <Line label="Current account" value={gbp(cash)} />
          <button className="primary" onClick={() => set("home")}>
            View facility
          </button>
        </>
      ) : (
        <>
          <small>
            {draw
              ? "Lending facility → Current account"
              : "Current account → Lending facility"}
          </small>
          {step === "amount" ? (
            <Amount {...{ input, enter, limit }} />
          ) : (
            <div className="big">{gbp(+input)}</div>
          )}
          {valid && (
            <>
              <div className="statement">
                <small>After {draw ? "drawdown" : "repayment"}</small>
                <Line
                  label="Current account"
                  value={gbp(cash + currentDelta(move))}
                />
                <Line label="Outstanding" value={gbp(after)} />
                <Line
                  label="Available to draw"
                  value={gbp(facilityLimit - after)}
                />
                <Line
                  label="Daily interest"
                  value={daily(debt) + " → " + daily(after)}
                />
              </div>
              {step === "review" && <Forecast {...{ phase, move }} />}
            </>
          )}
          <small>Principal only · Total wealth stays the same.</small>
          <button
            className="primary"
            disabled={!valid}
            onClick={() => {
              if (step === "amount") set("review");
              else if (commit(move)) set("done");
            }}
          >
            {step === "review"
              ? "Confirm in demo"
              : draw
                ? "Review drawdown"
                : "Review repayment"}
          </button>
        </>
      )}
      {!hidden && <p role="status">{error}</p>}
    </section>
  );
}

const recipients = [
  { recipient: "Atelier Marais", country: "France", currency: "EUR" },
  { recipient: "Casa Bellini", country: "Italy", currency: "EUR" },
  { recipient: "Hudson Studio", country: "United States", currency: "USD" },
] as const;
function Journey({
  stage,
  theme,
  paused,
}: {
  stage: Phase;
  theme: number;
  paused: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const origin = useRef({ start: null as number | null, held: 0 });
  useLayoutEffect(
    () =>
      drawTransfer(
        canvas.current,
        stage,
        theme,
        paused,
        performance.now(),
        origin,
      ),
    [stage, theme, paused],
  );
  return (
    <>
      <canvas ref={canvas} id="stream" aria-hidden="true" />
      <div className="endpoints">
        {delivery.map((s, i) => (
          <div
            key={s}
            className={i <= stage ? "accent" : ""}
            aria-current={stage === i ? "step" : undefined}
          >
            {s}
          </div>
        ))}
      </div>
    </>
  );
}
export function International({
  phase,
  hidden,
  open,
  ask,
  theme,
  paused,
  internationalFrom,
}: Props & { theme: number; paused: boolean; internationalFrom: string }) {
  const [step, set] = useState<"home" | "form" | "review" | "track">("home");
  const [index, select] = useState(0);
  const [local, source] = useState(false);
  const [input, enter] = useState("");
  const [id, track] = useState(-1);
  const [, sayUpdated] = useState(0);
  const { log, ref, cash, currencies, commit, error } = useBook(phase, step);
  const current = log[id];
  const move: Overseas =
    step === "track" && current?.kind === "Overseas"
      ? current
      : {
          ...recipients[index],
          kind: "Overseas",
          local,
          amount: Number(input),
          stage: 0,
        };
  const { currency, amount, recipient, country, stage } = move;
  const limit = move.local
    ? currencies[currency]
    : Math.max(0, cash - sendingFee(move));
  const valid = /^\d+$/.test(input) && canMove(phase, log, move);
  const home = hidden || step === "home",
    tracking = step === "track";
  function show(i: number) {
    track(i);
    set("track");
  }
  const title = home
    ? "International payments"
    : tracking
      ? "Track payment"
      : step === "review"
        ? "Review payment"
        : "Send abroad";
  return (
    <section ref={ref} className="product pay facility">
      <div className="art-slot" aria-hidden="true" />
      <button
        className="back"
        onClick={() =>
          home
            ? open(internationalFrom)
            : set(step === "review" ? "form" : "home")
        }
      >
        ‹ &nbsp;
        {home
          ? internationalFrom
          : step === "review"
            ? "Edit payment"
            : "International payments"}
      </button>
      <h1>{title}</h1>
      {hidden ? (
        <p>Show balances to view international payments.</p>
      ) : home ? (
        <>
          <small>Euro and US dollar payments · Demo</small>
          <button
            className="primary"
            onClick={() => {
              source(false);
              enter("");
              set("form");
            }}
          >
            Send abroad
          </button>
          {log.some((m) => m.kind === "Overseas") ? (
            <h2>Payment tracking</h2>
          ) : (
            <p>Your overseas receipts and delivery updates will appear here.</p>
          )}
          {log
            .map((m, i) =>
              m.kind === "Overseas" ? (
                <button key={i} className="row" onClick={() => show(i)}>
                  <span>
                    {m.recipient}
                    <small>
                      {delivery[m.stage]} · AK-B{i + 1}
                    </small>
                  </span>
                  <span className="money">
                    {foreign(m.currency, m.amount)} <b>›</b>
                  </span>
                </button>
              ) : null,
            )
            .reverse()}
          <button
            className="link"
            onClick={() => ask("International payments")}
          >
            Discuss with Eleanor ↗
          </button>
        </>
      ) : (
        <>
          {step === "form" ? (
            <>
              <label>
                Overseas beneficiary
                <select
                  value={index}
                  onChange={(e) => {
                    select(+e.target.value);
                    source(false);
                    enter("");
                  }}
                >
                  {recipients.map((r, i) => (
                    <option key={i} value={i}>
                      {r.recipient} · {r.country}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Pay from
                <select
                  value={local ? "local" : "sterling"}
                  onChange={(e) => {
                    source(e.target.value === "local");
                    enter("");
                  }}
                >
                  <option value="sterling">
                    Current account · {gbp(cash)}
                  </option>
                  <option value="local">
                    {currency} account ·{" "}
                    {foreign(currency, currencies[currency])}
                  </option>
                </select>
              </label>
              {local && !limit ? (
                <button
                  className="link"
                  onClick={() => open("Currency accounts")}
                >
                  Exchange money to fund this account ›
                </button>
              ) : (
                <Amount {...{ input, enter, limit }} />
              )}
              <small>
                {local
                  ? "Enter the sterling equivalent. Funds come directly from your " +
                    currency +
                    " account."
                  : "Fixed demo rate · £1 = " +
                    foreign(currency, 1) +
                    " · £5 fee"}
              </small>
            </>
          ) : (
            <>
              <div className="big">{foreign(currency, amount)}</div>
              <small>
                {recipient} · {country}
                {tracking ? " · AK-B" + (id + 1) : ""}
              </small>
            </>
          )}
          {tracking && <Journey {...{ stage, theme, paused }} />}
          {(valid || tracking) && (
            <>
              <div className="statement">
                <Line
                  label="From"
                  value={move.local ? currency + " account" : "Current account"}
                />
                {!move.local && (
                  <Line
                    label="Fixed rate"
                    value={"£1 = " + foreign(currency, 1)}
                  />
                )}
                <Line label="Transfer fee" value={gbp(sendingFee(move))} />
                <Line
                  label="Total debit"
                  value={
                    move.local
                      ? foreign(currency, amount)
                      : gbp(-currentDelta(move))
                  }
                />
                <Line
                  label="Recipient gets"
                  value={foreign(currency, amount)}
                />
              </div>
              <small>
                {tracking && stage === 2
                  ? "Delivered · Simulated receipt"
                  : "Estimated arrival · " +
                    (currency === "EUR" ? "16" : "17") +
                    " Dec 2026"}
              </small>
            </>
          )}
          {tracking ? (
            <>
              {stage < 2 && (
                <button
                  className="primary"
                  onClick={() => {
                    if (commit({ ...move, stage: stage === 0 ? 1 : 2 }, id))
                      sayUpdated((n) => n + 1);
                  }}
                >
                  {stage === 0
                    ? "Simulate bank acceptance"
                    : "Simulate delivery"}
                </button>
              )}
              <button
                className="link"
                onClick={() =>
                  ask("Overseas payment · " + recipient + " · AK-B" + (id + 1))
                }
              >
                Discuss with Eleanor ↗
              </button>
            </>
          ) : (
            <>
              {step === "review" && (
                <>
                  <Forecast {...{ phase, move }} />
                  <small>Simulation only · No money will be sent.</small>
                </>
              )}
              <button
                className="primary"
                disabled={!valid}
                onClick={() => {
                  if (step === "form") set("review");
                  else if (commit(move)) show(log.length);
                }}
              >
                {step === "form" ? "Review payment" : "Send in demo"}
              </button>
            </>
          )}
        </>
      )}
      {!hidden && <p role="status">{error}</p>}
    </section>
  );
}
