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
      <button className="row" onClick={() => open("Current account")}>
        <span>
          Current account
          <small>{hidden ? "Sterling" : "Sterling · •• 1234"}</small>
        </span>
        <span className="money">
          {money(cash, hidden)} <b>›</b>
        </span>
      </button>
      <div className="bank-tools">
        {["Activity", "Details", "Statements"].map((t, i) => (
          <button key={t} onClick={() => open(i ? t : "Current account")}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path
                d={
                  [
                    "M3 12h4l3-8 4 16 3-8h4",
                    "M3 5h18v14H3zM6 10h4m4 0h4M6 14h12",
                    "M5 2h10l4 4v16H5zM14 2v5h5M8 11h8M8 15h8M8 19h5",
                  ][i]
                }
              />
            </svg>
            {t}
          </button>
        ))}
      </div>
      <button className="row" onClick={() => open("Flexi Saver")}>
        <span>
          Flexi Saver<small>Easy access · Sterling</small>
        </span>
        <span className="money">
          {money(savings, hidden)} <b>›</b>
        </span>
      </button>
      <button className="row" onClick={() => open("Credit card")}>
        <span className="card-row">
          <i className="metal" aria-hidden="true" />{" "}
          <span>
            Credit card
            <small>
              {hidden
                ? "Outstanding"
                : (stored("frozen", false) ? "Frozen" : "•• 4821") +
                  " · Outstanding"}
            </small>
          </span>
        </span>
        <span className="money">
          {money(-card, hidden)} <b>›</b>
        </span>
      </button>
      <h2>Payments</h2>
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
      <button className="row" onClick={() => open("move")}>
        <span>
          {["Move money", "Track transfer", "Transfer receipt"][phase]}
          <small>Current account → Portfolio cash</small>
        </span>
        <span className="money">
          {money(50000, hidden)} <b>›</b>
        </span>
      </button>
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
