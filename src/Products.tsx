import { MetalCard } from "./MetalCard";
import { useState } from "react";
import {
  balances,
  canMove,
  cardLimit,
  cardPurchases,
  currentDelta,
  money,
  movements,
  saverRate,
  type Movement,
  type Phase,
} from "./model";
import { save, useStored } from "./storage";
const gbp = (v: number) => money(v, false);
type Props = {
  theme?: number;
  paused?: boolean;
  view: string;
  phase: Phase;
  hidden: boolean;
  ask: (s: string) => void;
  open: (s: string) => void;
};
export function Products({
  view,
  phase,
  hidden,
  ask,
  open,
  theme,
  paused,
}: Props) {
  const debit = view === "Debit card",
    summary = view === "Credit account";
  const [frozen, freeze] = useStored(debit ? "debitFrozen" : "frozen", false);
  const [online, allow] = useStored(debit ? "debitOnline" : "onlineCard", true);
  const [contactless, tap] = useStored(
    debit ? "debitContactless" : "contactless",
    true,
  );
  const [kind, choose] = useState<"Save" | "Withdraw" | "Repay" | null>(null);
  const [input, enter] = useState("");
  const [review, check] = useState(false);
  const [notice, say] = useState("");
  const history = movements(),
    b = balances(phase, history),
    credit = view === "Credit card" || summary;
  const amount = Number(input);
  const action: Movement = { kind: kind || "Save", amount };
  const valid = /^\d+$/.test(input) && canMove(phase, history, action);
  const after = valid ? balances(phase, [...history, action]) : b;
  const maximum =
    kind === "Withdraw"
      ? b.savings
      : credit
        ? Math.min(b.cash, b.card)
        : b.cash;
  function start(k: typeof kind) {
    choose(k);
    enter(k === "Repay" ? String(maximum) : "");
    check(false);
    say("");
  }
  function confirm() {
    if (!valid) return;
    if (!save("movements", [...history, action]))
      return say("Couldn’t save the demo. No balances changed.");
    start(null);
    say(
      gbp(amount) +
        (credit
          ? " paid off the card."
          : kind === "Save"
            ? " added to Flexi Saver."
            : " moved to your current account."),
    );
  }
  return (
    <section className="product">
      <div className="art-slot" aria-hidden="true" />
      <button className="back" onClick={() => open("overview")}>
        ‹ &nbsp; Banking
      </button>
      <h1>{view}</h1>
      {hidden ? (
        <p>Show balances to view details and controls.</p>
      ) : kind ? (
        <div className="pay">
          <p className="reading">
            {kind === "Withdraw"
              ? "Flexi Saver → Current account"
              : "Current account → " + view}
          </p>
          {review ? (
            <div className="big">{gbp(amount)}</div>
          ) : (
            <>
              <label>
                Amount in whole pounds
                <input
                  autoFocus
                  inputMode="numeric"
                  placeholder="£0"
                  value={input}
                  onChange={(e) =>
                    enter(e.target.value.replace(/[£,]/g, "").trim())
                  }
                />
              </label>
              <button className="accent" onClick={() => enter(String(maximum))}>
                {credit ? "Pay" : "Move"} up to {gbp(maximum)}
              </button>
              {input && !valid && (
                <small role="alert">
                  Enter a whole amount between £1 and {gbp(maximum)}.
                </small>
              )}
            </>
          )}
          {valid && (
            <div className="statement">
              <small>After this {credit ? "repayment" : "transfer"}</small>
              <div className="line">
                Current account<span className="money">{gbp(after.cash)}</span>
              </div>
              <div className="line">
                {credit ? "Card outstanding" : "Flexi Saver"}
                <span className="money">
                  {gbp(credit ? after.card : after.savings)}
                </span>
              </div>
            </div>
          )}
          <p>Demo only · Total wealth stays the same.</p>
          <button
            className="primary"
            disabled={!valid}
            onClick={() => (review ? confirm() : check(true))}
          >
            {review
              ? "Confirm in demo"
              : credit
                ? "Review repayment"
                : "Review transfer"}
          </button>
          {review && (
            <button className="link" onClick={() => check(false)}>
              Edit amount
            </button>
          )}
          <button className="link" onClick={() => start(null)}>
            Cancel
          </button>
          <p role="status">{notice}</p>
        </div>
      ) : (
        <>
          {credit || debit ? (
            <>
              {!summary && (
                <MetalCard
                  ending={debit ? "7163" : "4821"}
                  {...{ theme, paused, online, contactless, frozen }}
                />
              )}
              {debit ? (
                <div className="row">
                  <span>
                    Current account<small>Available · •• 1234</small>
                  </span>
                  <span className="money">{gbp(b.cash)}</span>
                </div>
              ) : (
                <>
                  <div className="line bookends">
                    <div>
                      <small>Outstanding</small>
                      <span className="money">{gbp(b.card)}</span>
                    </div>
                    <div>
                      <small>Available credit</small>
                      <span className="money">{gbp(b.availableCredit)}</span>
                    </div>
                  </div>
                  <div className="share-track">
                    <span style={{ width: (b.card / cardLimit) * 100 + "%" }} />
                  </div>
                  <small>
                    {gbp(cardLimit)} limit ·{" "}
                    {b.card ? "Statement due 29 Dec" : "Statement paid in full"}
                  </small>
                </>
              )}
              <div className="dual">
                {!debit && (
                  <button
                    className="primary"
                    disabled={!b.card || !b.cash}
                    onClick={() => start("Repay")}
                  >
                    Pay card
                  </button>
                )}
                {summary ? (
                  <button
                    className="secondary"
                    onClick={() => open("Credit card")}
                  >
                    View card
                  </button>
                ) : (
                  <button
                    className="secondary"
                    aria-pressed={frozen}
                    onClick={() => freeze(!frozen)}
                  >
                    {frozen ? "Unfreeze card" : "Freeze card"}
                  </button>
                )}
              </div>
              {frozen && (
                <p className="transfer-note">
                  Frozen in demo · New purchases are paused.
                  {credit && " You can still pay the balance."}
                </p>
              )}
              {!summary && (
                <details>
                  <summary>Card controls</summary>
                  {(
                    [
                      ["Online purchases", online, allow],
                      ["Contactless payments", contactless, tap],
                    ] as const
                  ).map(([name, value, set]) => (
                    <button
                      key={name}
                      className="row"
                      role="switch"
                      aria-checked={value && !frozen}
                      disabled={frozen}
                      onClick={() => set(!value)}
                    >
                      {name}
                      <span className="accent">
                        {frozen ? "Frozen" : value ? "On" : "Off"}
                      </span>
                    </button>
                  ))}
                  <small>These settings apply only to the prototype.</small>
                </details>
              )}
            </>
          ) : (
            <>
              <div className="big">{gbp(b.savings)}</div>
              <small>Available to withdraw · Easy access</small>
              <div className="dual">
                <button
                  className="primary"
                  disabled={!b.cash}
                  onClick={() => start("Save")}
                >
                  Add money
                </button>
                <button
                  className="secondary"
                  disabled={!b.savings}
                  onClick={() => start("Withdraw")}
                >
                  Withdraw
                </button>
              </div>
              <div className="saver-yield">
                <div className="line">
                  <span>Variable rate</span>
                  <span>{saverRate}% AER</span>
                </div>
                <div className="line">
                  <span>Estimated annual interest</span>
                  <span className="money">
                    {((b.savings * saverRate) / 100).toLocaleString("en-GB", {
                      style: "currency",
                      currency: "GBP",
                    })}
                  </span>
                </div>
                <small>
                  Illustration before tax if your balance and rate stay the same
                  for a year. Interest is excluded from today’s balance.
                </small>
              </div>
              <p>
                Move money to your current account whenever you need it. Your
                savings count towards Security.
              </p>
            </>
          )}
          <small role="status">{notice}</small>
          {debit ? (
            <button className="row" onClick={() => open("Current account")}>
              Current account activity <b>›</b>
            </button>
          ) : (
            <>
              <h2>Recent activity</h2>
              {history
                .map((m, i) => ({ m, i }))
                .reverse()
                .filter(
                  ({ m }) =>
                    (m.kind === "Save" ||
                      m.kind === "Withdraw" ||
                      m.kind === "Repay") &&
                    credit === (m.kind === "Repay"),
                )
                .map(({ m, i }) => (
                  <div className="row" key={i}>
                    <span>
                      {credit
                        ? "Payment received"
                        : m.kind === "Save"
                          ? "From current account"
                          : "To current account"}
                      <small>15 Dec · AK-B{i + 1}</small>
                    </span>
                    <span className="money">
                      {m.kind === "Withdraw" ? "" : "+"}
                      {gbp(-currentDelta(m))}
                    </span>
                  </div>
                ))}
              {credit ? (
                cardPurchases.map(([date, name, value]) => (
                  <div className="row" key={name}>
                    <span>
                      {name}
                      <small>{date}</small>
                    </span>
                    <span className="money">{gbp(-value)}</span>
                  </div>
                ))
              ) : (
                <div className="row">
                  <span>
                    Opening balance<small>1 Dec</small>
                  </span>
                  <span className="money">£25,000</span>
                </div>
              )}
            </>
          )}
          <button
            className="secondary"
            onClick={() => ask(summary ? "Credit card" : view)}
          >
            Discuss with Eleanor ↗
          </button>
        </>
      )}
    </section>
  );
}
