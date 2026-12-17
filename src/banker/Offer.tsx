import { callNote } from "./Timing";
import { useContext, useState, useRef, useEffect } from "react";
import { SeniContext } from "../Contacts";
import { Tide } from "../Lombard";
import { gbp, lombardDebt, lombardLimit } from "../model";
import { lendingValue } from "../investments";
import {
  illustration,
  type Case,
  amount,
  increase,
  interest,
  proposed,
  terms,
} from "./case";
import { useCase } from "./useCase";

export const offerTopic = "Review property offer";
export const discussion = "Property finance · Offer terms";
export function Terms({ c }: { c: Case }) {
  const example = illustration(c);
  return (
    <dl className="offerTerms">
      {[
        ["Additional draw requested", gbp(amount)],
        ["Increase in limit", gbp(increase)],
        ["Fixed annual rate", terms.rate.toFixed(2) + "%"],
        ["Term on additional draw", terms.days + " days"],
        ["Example draw date", example.start],
        ["Example repayment", example.end],
        [
          "Interest on £350,000",
          interest.toLocaleString("en-GB", {
            style: "currency",
            currency: "GBP",
          }),
        ],
      ].map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
function Seal() {
  const { paused } = useContext(SeniContext);
  return (
    <svg
      className={"seal" + (paused ? " quiet" : "")}
      viewBox="0 0 180 130"
      aria-hidden
    >
      {Array.from({ length: 240 }, (_, i) => {
        const a = i * 2.4,
          r = 42 + 10 * Math.sin(i * 0.32);
        return (
          <circle
            key={i}
            cx={90 + r * Math.cos(a)}
            cy={65 + r * Math.sin(a)}
            r={i % 4 ? 0.85 : 1.5}
            opacity={0.25 + (i % 8) * 0.1}
            style={{ animationDelay: (i % 31) * 12 + "ms" }}
          />
        );
      })}
      <path
        d="M74 65l11 11 22-24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}
export function Offer({ open }: { open: (s: string) => void }) {
  const { c, next, error } = useCase();
  const [after, compare] = useState(true),
    [read, mark] = useState(false);
  const accepted = c.stage === 7;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest("section")?.scrollTo(0, 0);
  }, [accepted]);
  const drawn = after ? proposed : lombardDebt;
  return (
    <section id="office" className="offer">
      <button className="back" onClick={() => open("")}>
        ‹ Private Office
      </button>
      <small>Property finance · Illustrative offer</small>
      {accepted && <Seal />}
      <h1 tabIndex={-1} ref={heading}>
        {accepted ? "Offer accepted" : "Your conditional offer"}
      </h1>
      <p>
        {accepted
          ? "Thank you, Alexander. I’ll arrange for the documents to be sent for signature and confirm when the facility is available."
          : "Alexander, Credit has agreed to increase your facility. I’ve set out the terms and what the additional borrowing would mean for your collateral."}
      </p>
      <small>Eleanor Shaw · Private banker</small>
      {accepted && (
        <ol className="offerProgress">
          <li>Offer received</li>
          <li>Accepted</li>
          <li aria-current="step">Documents awaiting issue for signature</li>
          <li>Activation after final checks</li>
        </ol>
      )}
      <div className="limit">
        <small>
          {accepted
            ? "Accepted limit · Awaiting documentation"
            : "Proposed facility limit"}
        </small>
        <strong>{gbp(proposed)}</strong>
        <small>
          Current limit {gbp(lombardLimit)} · No funds drawn under this offer
        </small>
      </div>
      <div
        className="lenses"
        role="group"
        aria-label="Compare collateral usage"
      >
        {["Current", "After £350k draw"].map((v, i) => (
          <button
            key={v}
            aria-pressed={after === !!i}
            onClick={() => compare(!!i)}
          >
            {v}
          </button>
        ))}
      </div>
      <Tide ratio={drawn / lendingValue} />
      <div className="line">
        <span>{after ? "Illustrative borrowing" : "Current borrowing"}</span>
        {gbp(drawn)}
      </div>
      <div className="line">
        <span>Collateral headroom</span>
        {gbp(lendingValue - drawn)}
      </div>
      <small>Based on lending value at 14 Dec close.</small>
      <p className="risk">
        A full draw would leave £100,000 of headroom. If the lending value falls
        below your borrowing, you may need to add collateral or repay at short
        notice. Pledged investments could be sold.
      </p>
      <h2>Before you draw the funds</h2>
      <p>
        {callNote("your current account")} Your £140,000 gilt pays out on 28
        Jan. Before we release the loan, let’s confirm how you’d cover the
        earlier payment.
      </p>
      <small>
        Eleanor Shaw · Current account forecast only. Excludes savings,
        portfolio cash and the property transaction.
      </small>
      <button
        className="secondary"
        onClick={() => open("Property finance · Early capital call")}
      >
        Discuss the capital call with Eleanor
      </button>
      <h2>Borrowing terms</h2>
      <Terms c={c} />
      <small>
        Example only. Simple interest on the additional draw, using actual days
        over 365. Principal and interest fall due 90 days after drawdown.
        Existing borrowing is unchanged.
      </small>
      <details>
        <summary>Facility letter · AK–350</summary>
        <p>Alexander Ashford · 15 December 2026</p>
        <p>
          The £1,100,000 limit is secured against eligible investments. Before
          activation, Lending must receive signed facility documents and confirm
          sufficient collateral at a fresh valuation. Lending must also verify
          how repayment and any early capital call will be funded on time.
          Acceptance alone does not release funds.
        </p>
        <p>
          The additional advance is repayable in full with accrued interest at
          maturity, even if the planned property sale is delayed. No arrangement
          fee applies in this illustration.
        </p>
      </details>
      <details>
        <summary>Enquiry and correspondence</summary>
        <p>{c.message}</p>
        <p>{c.question}</p>
        <p>{c.reply}</p>
        {c.settlement && <p>Expected proceeds · {c.settlement}</p>}
        <p>{c.ack}</p>
        {c.update && <p>{c.update}</p>}
      </details>
      <button className="secondary" onClick={() => open(discussion)}>
        Discuss with Eleanor
      </button>
      {!accepted && (
        <>
          <label className="consent" data-cue="terms">
            <input
              type="checkbox"
              checked={read}
              onChange={(e) => mark(e.target.checked)}
            />{" "}
            I’ve reviewed the terms, conditions and collateral risks.
          </label>
          <button className="primary" disabled={!read} onClick={() => next()}>
            Accept demo offer
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
