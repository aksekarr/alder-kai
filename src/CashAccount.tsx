import { Contacts } from "./Contacts";
import { Upcoming } from "./Payments";
import { useState } from "react";
import {
  cashActivity,
  activitySubject,
  findEntries,
  money,
  statement,
  type CashBook,
  type Phase,
} from "./model";
const gbp = (v: number) => money(v, false);
const signed = (v: number) => (v > 0 ? "+" : "") + gbp(v);
const details = [
  ["Account name", "Alexander Ashford"],
  ["Sort code", "00-00-00"],
  ["Account number", "00001234"],
  ["Currency", "GBP"],
];
function AccountDetails() {
  const [status, setStatus] = useState("");
  return (
    <>
      <h2>Account details</h2>
      <small>Fictional details · Do not use for payments</small>
      {details.map(([k, v]) => (
        <div className="row" key={k}>
          <span>{k}</span>
          <span className="money">{v}</span>
        </div>
      ))}
      <button
        className="secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(
              "Alder Kai · Demo only\n" +
                details.map((x) => x.join(" · ")).join("\n"),
            );
            setStatus("Copied account details");
          } catch {
            setStatus("Select the details above to copy them manually.");
          }
        }}
      >
        Copy details
      </button>
      <small role="status">{status}</small>
    </>
  );
}
function Statements({ book, phase }: { book: CashBook; phase: Phase }) {
  const [dec, choose] = useState(true);
  const data = statement(book, phase, dec);
  return (
    <>
      <h2>Statements</h2>
      <div className="options" role="group" aria-label="Statement month">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            aria-pressed={dec === v}
            onClick={() => choose(v)}
          >
            {v ? "December to date" : "November"}
          </button>
        ))}
      </div>
      <div className="statement">
        <small>{data.period}</small>
        {Object.entries({
          "Opening balance": data.start,
          "Money in": data.incoming,
          "Money out": Math.abs(data.outgoing),
          "Closing balance": data.end,
        }).map(([label, v]) => (
          <div className="line" key={label}>
            {label}
            <span className="money">{gbp(v)}</span>
          </div>
        ))}
      </div>
      <a
        className="link download"
        download={
          "Alder-Kai-" +
          book.replace(" ", "-") +
          "-2026-" +
          (dec ? "12" : "11") +
          ".csv"
        }
        href={
          "data:text/csv;charset=utf-8," +
          encodeURIComponent("\uFEFF" + data.csv)
        }
      >
        Download statement · CSV ↓
      </a>
      {data.rows.map((r) => (
        <div key={r.id} className="row">
          <span>
            {r.name}
            <small>
              {r.date} · {r.status}
            </small>
          </span>
          <span className="money">{signed(r.amount)}</span>
        </div>
      ))}
    </>
  );
}
type Props = {
  initialPage?: string;
  book: CashBook;
  phase: Phase;
  hidden: boolean;
  ask: (topic: string) => void;
  open: (name: string) => void;
};
export function CashAccount({
  book,
  phase,
  hidden,
  ask,
  open,
  initialPage = "Activity",
}: Props) {
  const [page, setPage] = useState(initialPage);
  const [filter, setFilter] = useState("All");
  const [query, search] = useState("");
  const [id, select] = useState("");
  const { posted, closing } = cashActivity(book, phase);
  const rows = findEntries(posted, query, filter);
  const current = book === "Current account";
  const tabs = current
    ? ["Activity", "Upcoming", "Details", "Statements"]
    : ["Activity", "Statements"];
  return (
    <div className="banking">
      <h1>{book}</h1>
      <div className="big">{money(closing, hidden)}</div>
      {hidden ? (
        <>
          {" "}
          <div className="bank-tabs" role="group" aria-label="Account tools">
            {tabs.map((t) => (
              <button
                key={t}
                aria-pressed={t === page}
                onClick={() => setPage(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <p>Use the eye to reveal private details.</p>
        </>
      ) : (
        <>
          <small>
            {current
              ? "Available · Sterling · •• 1234"
              : "Available to invest · Sterling"}
          </small>
          <button
            className="primary"
            onClick={() => open(current ? "Payments" : "move")}
          >
            {current
              ? "Pay & transfer"
              : ["Move money", "Track transfer", "Transfer receipt"][
                  phase
                ]}{" "}
            →
          </button>
          <div className="bank-tabs" role="group" aria-label="Account tools">
            {tabs.map((t) => (
              <button
                key={t}
                aria-pressed={t === page}
                onClick={() => setPage(t)}
              >
                {t}
              </button>
            ))}
          </div>
          {page === "Details" ? (
            <AccountDetails />
          ) : page === "Statements" ? (
            <Statements book={book} phase={phase} />
          ) : page === "Upcoming" ? (
            <Upcoming phase={phase} open={open} />
          ) : (
            <>
              <label className="finder">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="10" cy="10" r="7" />
                  <path d="M15 15l6 6" />
                </svg>
                <input
                  type="search"
                  aria-label="Search transactions"
                  placeholder="Search by name, amount or reference"
                  value={query}
                  onChange={(e) => {
                    search(e.target.value);
                    select("");
                  }}
                />
              </label>
              <div
                className="options"
                role="group"
                aria-label="Transaction direction"
              >
                {["All", "Money in", "Money out"].map((f) => (
                  <button
                    key={f}
                    aria-pressed={filter === f}
                    onClick={() => {
                      setFilter(f);
                      select("");
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <small aria-live="polite">
                {rows.length
                  ? "1 Nov – 15 Dec 2026 · " +
                    rows.length +
                    (rows.length === 1 ? " transaction" : " transactions")
                  : "No matching transactions"}
              </small>
              {!rows.length && (
                <button
                  className="link"
                  onClick={() => {
                    search("");
                    setFilter("All");
                  }}
                >
                  Clear search and filters
                </button>
              )}
              {rows.map((r) => (
                <div key={r.id}>
                  <button
                    className="row transaction"
                    aria-expanded={id === r.id}
                    onClick={() => select(id === r.id ? "" : r.id)}
                  >
                    <span>
                      {r.name}
                      <small>
                        {r.date} ·{" "}
                        {r.status === "In transit" ? r.status : r.reference}
                      </small>
                    </span>
                    <span className="money">
                      {signed(r.amount)}{" "}
                      <b aria-hidden="true">{id === r.id ? "⌃" : "⌄"}</b>
                    </span>
                  </button>
                  {id === r.id && (
                    <div className="receipt">
                      <small>
                        {r.reference} · {r.status}
                      </small>
                      <div className="line">
                        Reference<span>{r.id}</span>
                      </div>
                      <div className="line">
                        Balance after
                        <span className="money">{gbp(r.balance)}</span>
                      </div>
                      <Contacts ask={ask} subject={() => activitySubject(r)} />
                    </div>
                  )}
                </div>
              ))}
              {phase === 1 && !current && (
                <p className="transfer-note">
                  £50,000 is on its way. It will appear in activity when
                  received.
                </p>
              )}
            </>
          )}
          <Contacts ask={ask} subject={() => book} />
        </>
      )}
    </div>
  );
}
