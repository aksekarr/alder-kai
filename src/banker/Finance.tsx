import { clientLink } from "./guide";
import { Timing, callNote } from "./Timing";
import { Terms, offerTopic } from "./Offer";
import { progress, stepFor, formatDay } from "./case";
import { useState } from "react";
import { useCase } from "./useCase";
import {
  cushion,
  settlementNote,
  seed,
  stages,
  owners,
  current,
  increase,
  proposed,
} from "./case";
import { gbp, lombardLimit, lombardDebt } from "../model";
import { lendingValue } from "../investments";
const decision =
  "Credit has approved a conditional increase to £1,100,000. Activation requires signed facility documents and a fresh collateral check. Before drawdown, Lending must verify repayment and confirm how the client would fund an early capital call on 21 Jan.";
const details =
  "I plan to repay from the sale of my existing property in April.";
const summary =
  "Please assess a £100,000 limit increase for a £350,000 property draw. Check collateral cover and confirm funding for an early capital call.";
const promise =
  "I’ve referred your request to Lending. I’ll update you by Thursday 17 December, even if the review is still underway.";
export function ClientCase({ open }: { open: (topic: string) => void }) {
  const { c, next, commit, error } = useCase();
  const [settlement, setSettlement] = useState("");
  const [message, write] = useState(seed.message),
    [reply, respond] = useState(details),
    [date, setDate] = useState("2027-01-22");
  const s = c.stage;
  const [expanded, toggle] = useState(
    globalThis.location?.search.includes("client") || [0, 2].includes(s),
  );
  if (s >= 6)
    return (
      <button className="row offerEntry" onClick={() => open(offerTopic)}>
        <span>
          {s === 6 ? "Your lending offer is ready" : "Offer accepted"}
          <small>
            Property finance ·{" "}
            {s === 6 ? "Review terms" : "Awaiting documentation"}
          </small>
        </span>
        <b>›</b>
      </button>
    );
  if (c.awaitingDate && s === 3)
    return (
      <div className="property">
        <small>Eleanor Shaw · Property finance</small>
        <h2>Repayment timing</h2>
        <p>
          When do you expect the funds for repayment to clear? An estimate is
          fine.
        </p>
        <label data-guide-context="date">
          Expected date of proceeds
          <input
            type="date"
            min="2027-01-01"
            max="2027-12-31"
            value={settlement}
            onChange={(e) => setSettlement(e.target.value)}
          />
        </label>
        <button
          className="primary"
          data-cue="date"
          disabled={
            !settlement ||
            settlement < "2027-01-01" ||
            settlement > "2027-12-31"
          }
          onClick={() => commit({ ...c, awaitingDate: false, settlement })}
        >
          Send estimated date
        </button>
        {error && <p role="alert">{error}</p>}
      </div>
    );
  if (!expanded)
    return (
      <button className="row" onClick={() => toggle(true)}>
        <span>
          Property finance
          <small>{s === 5 ? "With Lending" : stages[s]} · £350,000</small>
        </span>
        <b>›</b>
      </button>
    );
  return (
    <div className="property">
      <button className="link" onClick={() => toggle(false)}>
        ‹ Private Office
      </button>
      <small>Property finance · Simulated enquiry</small>
      <h2>
        {
          [
            "Ask Eleanor",
            "Enquiry sent",
            "Eleanor needs details",
            "Details sent",
            "With Lending",
            "With Lending",
            "Your conditional offer",
            "Offer accepted",
          ][s]
        }
      </h2>
      {s === 0 ? (
        <>
          <p>
            Seni prepared this draft using your £250,000 available limit.
            Borrowing another £350,000 would require a £100,000 increase.
          </p>
          <textarea
            aria-label="Enquiry"
            value={message}
            onChange={(e) => write(e.target.value)}
          />
          <button
            className="primary"
            disabled={!message.trim()}
            onClick={() => next({ message })}
          >
            Send to Eleanor
          </button>
        </>
      ) : (
        <>
          <p>{c.message}</p>
          {s === 1 && <small>Eleanor Shaw · Awaiting review</small>}
          {s >= 2 && (
            <>
              <small>Eleanor Shaw</small>
              <p>{c.question}</p>
            </>
          )}
          {s === 2 && (
            <>
              <label data-guide-context="reply">
                Expected completion · Sample purchase
                <input
                  type="date"
                  min="2027-01-01"
                  max="2027-02-28"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              <textarea
                value={reply}
                aria-label="Purchase details"
                onChange={(e) => respond(e.target.value)}
              />
              <small>Attachment · Property particulars (sample)</small>
              <button
                className="primary"
                data-cue="reply"
                disabled={
                  !reply.trim() ||
                  !date ||
                  date < "2027-01-01" ||
                  date > "2027-02-28"
                }
                onClick={() =>
                  next({
                    completion: date,
                    reply:
                      "Expected completion " +
                      formatDay(date) +
                      " 2027. " +
                      reply.trim(),
                  })
                }
              >
                Send details and attachment
              </button>
            </>
          )}
          {s >= 3 && (
            <details>
              <summary>Your reply · 1 attachment</summary>
              <p>{c.reply}</p>
              {c.settlement && (
                <p>Expected proceeds · {formatDay(c.settlement)} 2027</p>
              )}
              Property particulars · Sample
            </details>
          )}
          {s >= 4 && (
            <>
              <small>Eleanor Shaw</small>
              <p>{c.ack}</p>
              {c.update && <p>{c.update}</p>}
            </>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
export function Assessment({
  back,
  profile,
  reviewReferral,
}: {
  reviewReferral?: () => void;
  back: () => void;
  profile: () => void;
}) {
  const { c, next, commit, error } = useCase();
  const [q, Q] = useState(c.question),
    [edited, R] = useState<string>(),
    [ack, A] = useState(promise);
  const s = c.stage;
  const step = stepFor[s];
  const ref =
    edited ??
    [callNote("the current account"), summary, settlementNote(c)].join(" ");
  return (
    <div className="assessment">
      <button className="back" onClick={back}>
        ‹ Back
      </button>
      <div className="heading">
        <h1>Property finance</h1>
        <button className="link" onClick={profile}>
          Alexander Ashford ›
        </button>
      </div>
      <div className="stage">
        {progress.map((v, i) => (
          <span
            key={i}
            aria-current={step === i ? "step" : undefined}
            className={step === i ? "now" : step > i ? "past" : ""}
          >
            {v}
          </span>
        ))}
      </div>
      <div className="profile">
        <div>
          <label>Seni · Assessment at 15 Dec, 09:00</label>
          <h2>
            {s === 7
              ? "Accepted · Awaiting documentation"
              : s === 6
                ? "Offer sent to Alexander"
                : s === 5
                  ? "Conditional approval received"
                  : s === 4
                    ? "Under credit review"
                    : gbp(increase) + " above available credit"}
          </h2>
          <p>
            {s >= 5
              ? "The limit remains unchanged until activation."
              : "Alexander is seeking £350,000."}{" "}
            He can currently draw {gbp(current.available)}. The proposed draw
            would leave {gbp(lendingValue - proposed)} in collateral headroom.
          </p>
          <Timing c={c} />
          {reviewReferral && (
            <button className="new" data-cue="timing" onClick={reviewReferral}>
              Review referral →
            </button>
          )}
          <table>
            <thead>
              <tr>
                <th>Position</th>
                <th>Current</th>
                <th>Proposed</th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Drawn", lombardDebt, proposed],
                  ["Facility limit", lombardLimit, proposed],
                  ["Lending value", lendingValue, lendingValue],
                  ["Headroom", current.headroom, lendingValue - proposed],
                ] as const
              ).map(([title, a, b]) => (
                <tr key={title}>
                  <td>{title}</td>
                  <td>{gbp(a)}</td>
                  <td>{gbp(b)}</td>
                </tr>
              ))}
              <tr>
                <td>Utilisation of lending value</td>
                {[lombardDebt, proposed].map((n) => (
                  <td key={n}>
                    {((100 * n) / lendingValue).toFixed(1)}%
                    <meter min={0} max={lendingValue} value={n} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <p>
            After the proposed draw, a fall of about {cushion}% in collateral
            lending value would use up the remaining headroom, assuming
            borrowing stays unchanged.
          </p>
          <small>
            Facility · 15 Dec, 09:00 GMT &nbsp; / &nbsp; Collateral · 14 Dec
            close
          </small>
          <div className="fact">
            <small>8 Oct · Closed margin call</small>Additional collateral
            posted. No repayment.
          </div>
        </div>
        <div>
          <label>
            {c.awaitingDate ? "Settlement date requested" : stages[s]} · Next
            with{" "}
            {c.awaitingDate ? "Alexander" : s === 7 ? "Eleanor" : owners[s]}
          </label>
          <p>{c.message}</p>
          {s === 1 && (
            <>
              <label>
                Request missing information
                <textarea value={q} onChange={(e) => Q(e.target.value)} />
              </label>
              <button
                className="new"
                data-cue="ask"
                disabled={!q.trim()}
                onClick={() => next({ question: q })}
              >
                Ask Alexander
              </button>
            </>
          )}
          {s >= 2 && (
            <div className="fact">
              <small>Eleanor · Secure message</small>
              {c.question}
            </div>
          )}
          {s >= 3 && (
            <div className="fact">
              <small>Alexander · Client stated</small>
              {c.reply}
              <details>
                <summary>Property particulars · Sample</summary>Residential
                purchase in London. Completion subject to exchange. Independent
                verification outstanding.
              </details>
            </div>
          )}
          {s >= 3 && (
            <div className="fact repayment" data-guide-context="refer">
              <small>Seni · Repayment timing</small>
              {settlementNote(c)}
              {s === 3 && !c.settlement && !c.awaitingDate && (
                <button
                  className="link"
                  onClick={() => commit({ ...c, awaitingDate: true })}
                >
                  Ask Alexander for the date →
                </button>
              )}
            </div>
          )}
          {s === 3 && !c.awaitingDate && (
            <>
              <label>
                Private referral
                <textarea value={ref} onChange={(e) => R(e.target.value)} />
              </label>
              <label>
                Client update · Due 17 Dec
                <textarea value={ack} onChange={(e) => A(e.target.value)} />
              </label>
              <button
                className="new"
                data-cue="refer"
                disabled={!ref.trim() || !ack.trim()}
                onClick={() => next({ referral: ref, ack })}
              >
                Refer and acknowledge
              </button>
            </>
          )}
          {s >= 4 && (
            <>
              <details>
                <summary>Internal referral</summary>
                {c.referral}
              </details>
              <p>{c.ack}</p>
              {c.update && <p>{c.update}</p>}
            </>
          )}
          {s === 4 && (
            <>
              <button data-cue="credit" className="new" onClick={() => next()}>
                Simulate Credit response
              </button>
              {!c.update && (
                <button
                  className="link"
                  onClick={() =>
                    commit({
                      ...c,
                      update:
                        "Lending is still reviewing your enquiry. I’ll contact you when the decision arrives.",
                    })
                  }
                >
                  Send interim update
                </button>
              )}
            </>
          )}
          {s >= 5 && (
            <div className="fact">
              <small data-guide-context="release">
                Credit · Simulated response
              </small>
              {decision}
              <Terms c={c} />
            </div>
          )}
          {s === 5 && (
            <button data-cue="release" className="new" onClick={() => next()}>
              Release offer to Alexander
            </button>
          )}
          {([0, 2, 6].includes(s) || c.awaitingDate) && (
            <a
              className="new"
              data-cue={s === 6 ? "phone" : c.awaitingDate ? "sale" : "switch"}
              href={clientLink(s === 6)}
            >
              Continue as Alexander →
            </a>
          )}
          {s === 7 && (
            <p>
              Client accepted. Confirm funding for the early capital call and
              arrange documents for signature. No funds drawn.
            </p>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
      </div>
    </div>
  );
}
