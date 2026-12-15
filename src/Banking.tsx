import { defaultSchedule, ledger, money, outlook, type Phase } from "./model";
import { stored } from "./storage";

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
  const { accounts, cash, savings, card } = ledger(phase);
  const debt = accounts.find((a) => a[0] === "Lending facility")!;
  const scheduled = outlook(
    phase,
    false,
    stored("schedule", defaultSchedule),
  ).events.filter((e) => e.status === "Scheduled");
  const next = scheduled[0];
  return (
    <section id="personal">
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
      <h2>Payments</h2>
      <button className="row" onClick={() => open("Payments")}>
        <span>
          Pay &amp; transfer
          <small>Pay someone or move money between accounts</small>
        </span>
        <b>›</b>
      </button>
      <button className="row" onClick={() => open("Upcoming")}>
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
      <h2>Borrowing</h2>
      <button className="row" onClick={() => open(debt[0])}>
        <span>
          {debt[0]}
          <small>Outstanding</small>
        </span>
        <span className="money">
          {money(debt[1], hidden)} <b>›</b>
        </span>
      </button>
      <button className="secondary" onClick={() => ask("Personal banking")}>
        Discuss with Eleanor ↗
      </button>
    </section>
  );
}
