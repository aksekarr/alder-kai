import { Payments } from "./Payments";
import { Lending, International } from "./Facilities";
import { Currencies } from "./Currencies";
import { Products } from "./Products";
import { Banking } from "./Banking";

import { useRef, useState } from "react";
import { useLayout } from "./useLayout";
import { CashAccount } from "./CashAccount";
import { Contacts } from "./Contacts";
import { products, paymentRoutes } from "./routes";
import type { Link } from "./quick";
import { ledger, money, movements, transferPhase, type Phase } from "./model";
import { drawTransfer } from "./art/transfer";
import { save } from "./storage";

type Props = {
  phase: Phase;
  change: (n: Phase) => boolean;
  theme: number;
  paused: boolean;
  hidden: boolean;
  view: string;
  open: (s: string) => void;
  ask: (s: string) => void;
  shortcut?: Link;
  internationalFrom: string;
  back: string;
};

export function BankingRoute(props: Props) {
  const {
    view,
    phase,
    hidden,
    open,
    ask,
    shortcut,
    theme,
    paused,
    internationalFrom,
    back,
  } = props;
  const common = { phase, hidden, open, ask };
  const section = useRef<HTMLElement>(null);
  useLayout(() => {
    if (section.current) section.current.scrollTop = 0;
  }, [view, phase]);
  const paymentView = Object.hasOwn(paymentRoutes, view)
    ? paymentRoutes[view as keyof typeof paymentRoutes]
    : undefined;

  if (view === "overview") return <Banking {...common} />;
  if (view === "Lending facility") return <Lending {...common} />;
  if (view === "International")
    return (
      <International {...common} {...{ theme, paused, internationalFrom }} />
    );
  if (view === "Currency accounts") return <Currencies {...common} />;
  if (paymentView)
    return (
      <Payments
        key={JSON.stringify([view, shortcut?.ending, shortcut?.receipt])}
        {...common}
        {...{ theme, paused }}
        initial={paymentView}
        initialEnding={shortcut?.ending}
        initialReceipt={shortcut?.receipt}
      />
    );
  if (products.includes(view))
    return <Products key={view} {...common} {...{ theme, paused, view }} />;
  return (
    <section id="bank-detail" ref={section}>
      <div className="art-slot" aria-hidden="true" />
      <button className="back" onClick={() => open("overview")}>
        ‹ &nbsp; {back}
      </button>
      {view === "move" ? (
        <>
          <Transfer {...props} />
          <Contacts ask={ask} subject={() => "Transfer to portfolio cash"} />
        </>
      ) : (
        <CashAccount
          key={view}
          book="Current account"
          initialPage={view === "Current account" ? "Activity" : view}
          {...common}
        />
      )}
    </section>
  );
}
function Transfer({ phase, change, paused, theme, hidden, open }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const origin = useRef({ start: null as number | null, held: 0 });
  const start = useRef<number | null>(null);
  useLayout(() => {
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
  const [failed, setFailed] = useState(false);
  function next(p: Phase) {
    start.current = paused || !p ? null : performance.now();
    setFailed(
      (p === transferPhase.inTransit &&
        !save("transferIndex", movements().length)) ||
        !change(p),
    );
  }
  return (
    <>
      <div className="kicker">Money in motion</div>
      {failed && (
        <p role="alert">Couldn’t save this transfer. No balances changed.</p>
      )}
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
