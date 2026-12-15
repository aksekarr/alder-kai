import { defaultSchedule, ledger, money, outlook, type Phase } from "./model";
import { stored } from "./storage";

export const paymentRoutes = {
  "Pay someone": "form",
  Transfer: "between",
  Payees: "payees",
  History: "history",
  Payments: "home",
  Schedule: "schedule",
} as const;

const shortcuts = [
  ["Pay someone", "M5 18 19 4M7 4h12v12M4 21h16"],
  ["Transfer", "M3 8h18l-5-5M21 16H3l5 5"],
  [
    "Payees",
    "M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20a8 7 0 0 1 16 0M17 5a3.5 3.5 0 0 1 0 6.5M19 14q3 1.5 3 5",
  ],
  ["History", "M3 10a9 9 0 1 1 1 7M3 5v5h5M12 7v5l3.5 2.5"],
] as const satisfies ReadonlyArray<[keyof typeof paymentRoutes, string]>;

export function Banking({
  phase,
  hidden,
  open,
  ask,
}: {
  phase: Phase;
  hidden: boolean;
  open: (s: string) => void;
  ask: (s: string) => void;
}) {
  const { accounts, cash, foreignCash, savings, card } = ledger(phase);
  const debt = accounts.find((a) => a[0] === "Lending facility")!;
  const scheduled = outlook(
    phase,
    false,
    stored("schedule", defaultSchedule),
  ).events.filter((e) => e.status === "Scheduled");
  const next = scheduled[0];
  return (
    <section id="personal">
      <div
        className="bank-actions"
        role="group"
        aria-label="Pay &amp; transfer"
      >
        {shortcuts.map(([name, path]) => (
          <button key={name} onClick={() => open(name)}>
            <span>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d={path} />
              </svg>
            </span>
            {name}
          </button>
        ))}
      </div>
      <div className="account-line">
        <button className="row" onClick={() => open("Current account")}>
          <span>
            Current account
            <small>
              {hidden
                ? "Sterling"
                : stored("debitFrozen", false)
                  ? "Debit card frozen"
                  : "Sterling · •• 1234"}
            </small>
          </span>
          <span className="money">
            {money(cash, hidden)} <b>›</b>
          </span>
        </button>
        <button
          className="card-link"
          aria-label="Card for current account"
          onClick={() => open("Debit card")}
        >
          <span>Card</span>
        </button>
      </div>
      <button className="row" onClick={() => open("Flexi Saver")}>
        <span>
          Flexi Saver<small>Easy access · Sterling</small>
        </span>
        <span className="money">
          {money(savings, hidden)} <b>›</b>
        </span>
      </button>
      <div className="account-line">
        <button className="row" onClick={() => open("Credit account")}>
          <span>
            Credit card
            <small>
              {hidden
                ? "Outstanding"
                : stored("frozen", false)
                  ? "Frozen · •• 4821"
                  : "•• 4821 · Outstanding"}
            </small>
          </span>
          <span className="money">
            {money(-card, hidden)} <b>›</b>
          </span>
        </button>
        <button
          className="card-link"
          aria-label="Card for credit account"
          onClick={() => open("Credit card")}
        >
          <span>Card</span>
        </button>
      </div>
      <button className="row" onClick={() => open("Currency accounts")}>
        <span>
          Currency accounts<small>EUR · USD</small>
        </span>
        <span className="money">
          {foreignCash || hidden ? (
            money(foreignCash, hidden)
          ) : (
            <em className="fx-link">Exchange</em>
          )}{" "}
          <b>›</b>
        </span>
      </button>
      <button className="row" onClick={() => open(debt[0])}>
        <span>
          {debt[0]}
          <small>Borrowing · Outstanding</small>
        </span>
        <span className="money">
          {money(debt[1], hidden)} <b>›</b>
        </span>
      </button>
      <button className="row next-payment" onClick={() => open("Upcoming")}>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M8 3v4m8-4v4M3 10h18M8 15h3" />
        </svg>
        <span>
          Upcoming payments
          <small>
            {hidden
              ? "Schedule and manage payments"
              : next
                ? next.date + " · " + next.name
                : "No payments scheduled"}
          </small>
        </span>
        <span className="money">
          {!hidden && next ? money(next.amount, false) : ""} <b>›</b>
        </span>
      </button>
      {phase !== 0 && (
        <button className="row" onClick={() => open("move")}>
          <span>
            {["Move money", "Track transfer", "Transfer receipt"][phase]}
            <small>Current account → Portfolio cash</small>
          </span>
          <span className="money">
            {money(50000, hidden)} <b>›</b>
          </span>
        </button>
      )}

      <button className="secondary" onClick={() => ask("Personal banking")}>
        Discuss with Eleanor ↗
      </button>
    </section>
  );
}
