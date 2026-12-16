import { collateral, pledged } from "./investments";
import { Contacts } from "./Contacts";
import { Lombard } from "./Lombard";
import { Portfolio, Positions, type PortfolioTab } from "./Portfolio";
import { CashAccount } from "./CashAccount";
import { Atlas } from "./Atlas";
import { Ahead, scenarioSubject } from "./Ahead";
import { outlook, movements, transferPhase } from "./model";
import { useLayoutEffect, useRef, useState } from "react";
import { ledger, purposes, money, type Phase, type Position } from "./model";
import { Changes } from "./Changes";
import { PurposeMap } from "./PurposeMap";
import { save, useStored } from "./storage";
import { drawTransfer } from "./art/transfer";
import type { Lens } from "./routes";
type Props = {
  lens?: Lens;
  setLens?: (lens: Lens) => void;
  banking?: boolean;
  initialHolding?: string;
  phase: Phase;
  change: (n: Phase) => void;
  theme: number;
  paused: boolean;
  hidden: boolean;
  view: string;
  open: (s: string) => void;
  ask: (s: string) => void;
};
function Transfer({ phase, change, paused, theme, hidden, open }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const origin = useRef({ start: null as number | null, held: 0 });
  const start = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (paused) start.current = null;
    return drawTransfer(
      canvas.current,
      phase,
      theme,
      paused,
      start.current,
      origin,
    );
  }, [phase, theme, paused]);
  const { cash, transit, portfolio, total } = ledger(phase);
  const cashText = (v: number) => money(v, hidden);
  function next(p: Phase) {
    start.current = paused || !p ? null : performance.now();
    if (p === transferPhase.inTransit) {
      save("transferIndex", movements().length);
    }
    change(p);
  }
  return (
    <>
      <div className="kicker">Money in motion</div>
      <h1 aria-live="polite">
        {["Review transfer", "In transit", "Cash received"][phase]}
      </h1>
      <div className="big">{cashText(50000)}</div>
      <small>Current account → Portfolio cash</small>
      {phase === 0 && <small>Fixed amount for this simulation</small>}
      <canvas id="stream" ref={canvas} aria-label="Transfer progress" />
      <div className="endpoints">
        {[cash, transit, portfolio].map((n, i) => (
          <div key={i}>
            {["Current", "In transit", "Portfolio"][i]}
            <strong className="money">{cashText(n)}</strong>
          </div>
        ))}
      </div>
      <div className="line total">
        Total wealth<strong className="money">{cashText(total)}</strong>
      </div>
      <div className="info">
        {
          [
            cash < 50000
              ? "There isn’t enough in this account. Transfer money from Flexi Saver first."
              : "Your current account will have " +
                cashText(cash - 50000) +
                " left. The transfer adds cash to your investment portfolio. It won’t place a trade.",
            "The money has left your current account. We’re counting it once, in transit, until your portfolio confirms receipt.",
            "Your portfolio has received " +
              cashText(50000) +
              " in cash. Investment prices still reflect the 14 December close. No securities were purchased.",
          ][phase]
        }
      </div>
      {phase === 2 ? (
        <>
          <button
            className="primary"
            onClick={() => open("Investment portfolio")}
          >
            View portfolio
          </button>
          <button className="link" onClick={() => next(transferPhase.idle)}>
            Reset transfer demo
          </button>
        </>
      ) : (
        <button
          className="primary"
          disabled={!phase && cash < 50000}
          onClick={() =>
            next(phase ? transferPhase.received : transferPhase.inTransit)
          }
        >
          {phase ? "Simulate receipt" : "Confirm demo transfer"}
        </button>
      )}
    </>
  );
}
export function Wealth(props: Props) {
  const { phase, open, ask, view, hidden } = props;
  const { accounts, holdings, portfolio, cash, foreignCash, savings, card } =
    ledger(phase);

  const [portfolioTab, selectPortfolio] = useState<PortfolioTab>("Holdings");
  const groups = purposes(phase);
  const [localLens, changeLens] = useState<Lens>("Holdings");
  const lens = props.lens ?? localLens,
    setLens = props.setLens ?? changeLens;
  const [early, setEarly] = useState(false);
  const [period, setPeriod] = useState(0);
  const [from, setFrom] = useState("");
  const [list, setList] = useStored("purposeList", false);
  const gross = groups.reduce((sum, g) => sum + g.value, 0);
  const selected = groups.find((g) => g.name === view);
  const origin = groups.find((g) => g.name === from);
  const debt = accounts.find((a) => a[0] === "Lending facility")!;
  const bondsPledged = collateral
    .filter((p) => p.group === "Fixed income")
    .reduce((sum, p) => sum + p.market, 0);
  const bankingGroups = [
    {
      label: "Everyday cash",
      amount: cash + foreignCash + savings,
      entries: ["Current account", "Flexi Saver", "Currency accounts"],
    },
    {
      label: "Everyday borrowing",
      amount: debt[1] - card,
      entries: ["Credit card", "Lending facility"],
    },
  ];
  const position = [...accounts, ...holdings].find((a) => a[0] === view);
  const holding = position && holdings.includes(position);
  const move = (
    <button
      className="primary"
      onClick={() => {
        setFrom("");
        open("move");
      }}
    >
      {["Move money", "Track transfer", "Transfer receipt"][phase]} →
    </button>
  );
  const row = ([name, value, date]: Position) => (
    <button
      className="row"
      key={name}
      onClick={() => {
        setFrom(selected?.name ?? "");
        open(name === "In transit" ? "move" : name);
      }}
    >
      <span>
        {name}
        <small>
          {name === "Lombard lending" && !hidden
            ? "Within limits · 15 Dec check"
            : date}
        </small>
      </span>
      <span className="money">
        {money(value, hidden)} <b>›</b>
      </span>
    </button>
  );
  const back = props.banking
    ? "Banking"
    : (origin?.name ??
      (holding
        ? "Investment portfolio"
        : lens === "Purpose"
          ? "Purpose"
          : "Wealth"));

  const shortcut = ["Details", "Statements", "Upcoming"].includes(view);
  const cashBook =
    shortcut || view === "Current account" || view === "Portfolio cash";
  const atlas = lens === "Family Atlas";
  const byPurpose = lens === "Purpose";
  const overviewTopic = byPurpose ? "Wealth by purpose" : "Total wealth";
  const topic =
    view === "Investment portfolio" && portfolioTab !== "Holdings"
      ? "Portfolio · " + portfolioTab
      : view === "ahead"
        ? outlook(phase, early).topic
        : view === "changes"
          ? period
            ? "Wealth since 11 Dec"
            : "Wealth since 30 Nov"
          : view === "move"
            ? "Transfer to portfolio cash"
            : selected?.name || position?.[0] || overviewTopic;
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = 0;
      if (props.initialHolding && !hidden)
        ref.current
          .querySelector(".positions [aria-expanded=true]")
          ?.parentElement?.scrollIntoView({ block: "nearest" });
    }
  }, [view, phase]);
  return (
    <section ref={ref} id="wealth">
      {view !== "overview" && <div className="art-slot" aria-hidden="true" />}
      {view !== "overview" && (
        <button
          className="back"
          onClick={() => {
            setFrom("");
            open(origin || holding ? back : "overview");
          }}
        >
          ‹ &nbsp; {back}
        </button>
      )}
      {view === "overview" ? (
        <>
          <div className="lenses" role="group" aria-label="Group wealth by">
            {(["Holdings", "Purpose", "Family Atlas"] as const).map((l) => (
              <button
                key={l}
                aria-pressed={lens === l}
                onClick={() => {
                  setFrom("");
                  setLens(l);
                }}
              >
                {l}
              </button>
            ))}
          </div>
          {atlas ? (
            <Atlas {...props} />
          ) : (
            <>
              <div className="wealth-links">
                <button
                  className="change-link"
                  onClick={() => {
                    setFrom("");
                    open("changes");
                  }}
                >
                  What changed? <span>›</span>
                </button>
                <button
                  className="change-link"
                  onClick={() => {
                    setFrom("");
                    open("ahead");
                  }}
                >
                  Looking ahead <span>›</span>
                </button>
              </div>
              <div className="lens-content" key={lens}>
                {byPurpose ? (
                  <>
                    <div className="allocation-head">
                      <div>
                        <small>Gross assets</small>
                        <span className="money">{money(gross, hidden)}</span>
                      </div>
                      <button
                        className="view-switch"
                        onClick={() => setList(!list)}
                      >
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                          {list ? (
                            <>
                              <circle cx="15" cy="8" r="6" />
                              <circle cx="6" cy="16" r="4" />
                              <circle cx="17" cy="19" r="2" />
                            </>
                          ) : (
                            <path d="M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13" />
                          )}
                        </svg>
                        {list ? "Map" : "List"}
                      </button>
                    </div>
                    {list ? (
                      groups.map((g) => (
                        <button
                          key={g.name}
                          className="row purpose-row"
                          onClick={() => {
                            setFrom("");
                            open(g.name);
                          }}
                        >
                          <span>
                            {g.name}
                            <small>{g.caption}</small>
                          </span>
                          <span className="money">
                            {money(g.value, hidden)} <b>›</b>
                          </span>
                        </button>
                      ))
                    ) : (
                      <>
                        <PurposeMap
                          phase={phase}
                          hidden={hidden}
                          paused={props.paused}
                          theme={props.theme}
                          open={(name) => {
                            setFrom("");
                            open(name);
                          }}
                        />
                        <small className="allocation-note">
                          {hidden
                            ? "Sizes and amounts hidden."
                            : "Each circle’s area shows its share before borrowing."}
                        </small>
                      </>
                    )}
                    {!hidden && (
                      <details className="pledge-note">
                        <summary>
                          {money(pledged, false)} pledged to Lombard lending
                        </summary>
                        <p>
                          {money(pledged - bondsPledged, false)} in Growth and{" "}
                          {money(bondsPledged, false)} in the bond fund shared
                          by Security and Lifestyle. These holdings remain in
                          your wealth and are restricted while pledged.
                        </p>
                      </details>
                    )}
                    {row(accounts.find((a) => a[0] === "Credit card")!)}
                    {row(debt)}
                    {row(accounts.find((a) => a[0] === "Lombard lending")!)}
                  </>
                ) : (
                  <>
                    {accounts
                      .filter(
                        (a) =>
                          ![
                            "Current account",
                            "Flexi Saver",
                            "Currency accounts",
                            "Credit card",
                            "Lending facility",
                          ].includes(a[0]),
                      )
                      .map(row)}
                    {bankingGroups.map((group) => (
                      <details key={group.label} className="bank-net">
                        <summary>
                          <span>{group.label}</span>
                          <span className="money">
                            {money(group.amount, hidden)} <b>⌄</b>
                          </span>
                        </summary>
                        {accounts
                          .filter((a) => group.entries.includes(a[0]))
                          .map(row)}
                      </details>
                    ))}
                  </>
                )}
              </div>
              <details>
                <summary>How we calculate your wealth</summary>
                <small>
                  15 December 2026 · Illustrative GBP values. We add your cash,
                  portfolio, attributed trust and company interests, and any
                  transfer in transit. We deduct Lombard borrowing and everyday
                  debts once. Pledged investments remain in your portfolio.
                  Investment prices reflect the 14 December close. Cash and
                  borrowing reflect the latest balances.
                </small>
              </details>
            </>
          )}
        </>
      ) : view === "Lombard lending" ? (
        <Lombard hidden={hidden} ask={ask} />
      ) : cashBook ? (
        <CashAccount
          key={view}
          book={view === "Portfolio cash" ? view : "Current account"}
          initialPage={shortcut ? view : "Activity"}
          {...{ phase, hidden, ask }}
          open={(s) => {
            setFrom("");
            open(s);
          }}
        />
      ) : view === "ahead" ? (
        <Ahead {...{ phase, early, setEarly, hidden }} />
      ) : view === "changes" ? (
        <Changes {...{ period, setPeriod, hidden, phase }} />
      ) : selected ? (
        <>
          <div className="kicker">Purpose</div>
          <h1>{selected.name}</h1>
          <div className="big">{money(selected.value, hidden)}</div>
          {!hidden && (
            <>
              <small className="purpose-caption">
                {((100 * selected.value) / gross).toFixed(1)}% of gross assets
              </small>
              <div className="share-track" aria-hidden="true">
                <span style={{ width: (100 * selected.value) / gross + "%" }} />
              </div>
            </>
          )}
          <p>{selected.description}</p>
          {!hidden && selected.name !== "Legacy" && (
            <div className="transfer-note">
              {selected.name === "Growth"
                ? money(pledged - bondsPledged, false) +
                  " of these investments secure your Lombard loan."
                : "Security and Lifestyle share a bond fund with " +
                  money(bondsPledged, false) +
                  " pledged across both purposes. No separate split is recorded."}
              <small>
                Pledged investments are included here but restricted.
              </small>
              <button
                className="link"
                onClick={() => {
                  setFrom(selected.name);
                  open("Lombard lending");
                }}
              >
                View Lombard lending ›
              </button>
            </div>
          )}
          {selected.parts.map(row)}
          {selected.name === "Security" && phase > 0 && (
            <p className="info">
              {phase === 1
                ? "The transfer is included once while in transit."
                : "The transfer is now in portfolio cash."}{" "}
              Your Security total is unchanged.
            </p>
          )}
        </>
      ) : view === "move" ? (
        <Transfer
          {...props}
          open={(s) => {
            setFrom("");
            open(s);
          }}
        />
      ) : (
        position && (
          <>
            <h1>{view}</h1>
            <div className="big">{money(position[1], hidden)}</div>
            <small>{position[2]}</small>
            {view !== "Investment portfolio" && (
              <p>
                {hidden
                  ? position[3].replace("the £50,000 transfer", "the transfer")
                  : position[3]}
              </p>
            )}
            {holding && !hidden && (
              <Positions
                key={view}
                group={view}
                initialHolding={props.initialHolding}
                total={portfolio}
                ask={ask}
                open={open}
              />
            )}
            {view === "Fixed income" && (
              <>
                <h2>How this is allocated</h2>
                {groups
                  .filter((g) => g.parts.some((p) => p[0] === view))
                  .map((g) => (
                    <button
                      className="row"
                      key={g.name}
                      onClick={() => {
                        setFrom("");
                        setLens("Purpose");
                        open(g.name);
                      }}
                    >
                      <span>{g.name}</span>
                      <span className="money">
                        {money(g.parts.find((p) => p[0] === view)![1], hidden)}{" "}
                        <b>›</b>
                      </span>
                    </button>
                  ))}
              </>
            )}
            {view === "Investment portfolio" &&
              (hidden ? (
                <p>Use the eye to reveal private details.</p>
              ) : (
                <Portfolio
                  tab={portfolioTab}
                  select={selectPortfolio}
                  phase={phase}
                  ask={ask}
                >
                  {holdings.map(row)}
                  {move}
                </Portfolio>
              ))}
          </>
        )
      )}
      {!atlas && !cashBook && view !== "Lombard lending" && (
        <Contacts
          ask={ask}
          subject={() =>
            view === "ahead" ? scenarioSubject(phase, early) : topic
          }
        />
      )}
    </section>
  );
}
