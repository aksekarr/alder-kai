import { useLayoutEffect, useRef } from "react";
import { ledger, money, type Phase, type Position } from "./model";
import { drawTransfer } from "./art/transfer";
type Props = {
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
    change(p);
  }
  return (
    <>
      <div className="kicker">Money in motion · Demo</div>
      <h1 aria-live="polite">
        {["Review transfer", "In transit", "Cash received"][phase]}
      </h1>
      <div className="big">{cashText(50000)}</div>
      <small>Current account → Portfolio cash</small>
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
            "Your current account will have " +
              cashText(100000) +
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
          <button className="link" onClick={() => next(0)}>
            Reset transfer demo
          </button>
        </>
      ) : (
        <button className="primary" onClick={() => next(phase ? 2 : 1)}>
          {phase ? "Simulate receipt" : "Confirm demo transfer"}
        </button>
      )}
    </>
  );
}
export function Wealth(props: Props) {
  const { phase, open, ask, view, hidden } = props;
  const { accounts, holdings } = ledger(phase);
  const position = [...accounts, ...holdings].find((a) => a[0] === view);
  const holding = position && holdings.includes(position);
  const move = (
    <button className="primary" onClick={() => open("move")}>
      {["Move money", "Track transfer", "Transfer receipt"][phase]} →
    </button>
  );
  const row = ([name, value, date]: Position) => (
    <button
      className="row"
      key={name}
      onClick={() => open(name === "In transit" ? "move" : name)}
    >
      <span>
        {name}
        <small>{date}</small>
      </span>
      <span className="money">
        {money(value, hidden)} <b>›</b>
      </span>
    </button>
  );
  const back = holding ? "Investment portfolio" : "Wealth";
  const topic =
    view === "move"
      ? "Transfer to portfolio cash"
      : position?.[0] || "Total wealth";
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
  }, [view, phase]);
  return (
    <section ref={ref} id="wealth">
      {view !== "overview" && (
        <button
          className="back"
          onClick={() => open(holding ? back : "overview")}
        >
          ‹ &nbsp; {back}
        </button>
      )}
      {view === "overview" ? (
        <>
          {move}
          {accounts.map(row)}
          <details>
            <summary>How we calculate your wealth</summary>
            <small>
              15 December 2026 · Illustrative GBP values. We add your cash,
              portfolio, attributed trust and company interests, and any
              transfer in transit. We subtract outstanding borrowing. Investment
              prices reflect the 14 December close. Cash and borrowing reflect
              the latest demo balances.
            </small>
          </details>
        </>
      ) : view === "move" ? (
        <Transfer {...props} />
      ) : (
        position && (
          <>
            <div className="kicker">{holding ? "Holding" : "Wealth"}</div>
            <h1>{view}</h1>
            <div className="big">{money(position[1], hidden)}</div>
            <small>{position[2]}</small>
            <p>
              {hidden
                ? position[3].replace("the £50,000 transfer", "the transfer")
                : position[3]}
            </p>
            {view === "Investment portfolio" && holdings.map(row)}
            {[
              "Current account",
              "Investment portfolio",
              "Portfolio cash",
            ].includes(view) && move}
          </>
        )
      )}
      <button className="secondary" onClick={() => ask(topic)}>
        Discuss with Eleanor ↗
      </button>
    </section>
  );
}
