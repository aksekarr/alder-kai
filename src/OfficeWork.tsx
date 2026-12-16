import { Relay, requestStage, stages } from "./Relay";
import { useState } from "react";
import { stored } from "./storage";
import { quotes, type Phase } from "./model";

export const actions = "Actions & proposals";
export const proposals = [
  {
    title: "Capital call review",
    id: "AK-01",
    due: "16 Dec",
    body: "I can prepare a comparison of your cash position if the £185,000 call arrives on 21 January or 4 February, either side of your gilt maturity.",
    scope: "Prepare a cash comparison only. No money moves.",
    next: "Prepare cash comparison",
    by: "17 Dec",
    paper: "AK-ES-1215",
    label: "Your December review",
  },
  {
    title: "Portfolio income report",
    id: "AK-02",
    due: "18 Dec",
    body: "I can bring together dividends and bond coupons for the next six months, with confirmed payments separated from estimates.",
    scope:
      "Prepare a private report only. No investments change and nobody else receives a copy.",
    next: "Prepare income report",
    by: "22 Dec",
    paper: "AK-PV-1214",
    label: "Portfolio valuation",
  },
];
export type Decision = "Approved" | "Changes requested" | "Declined";
export type Decisions = Record<string, Decision>;
type Proposal = (typeof proposals)[number];
const formats = ["Video", "Phone", "In person"];
const times = ["10:30", "13:00", "15:30"];
export type Booking = {
  time: string;
  format: string;
  status: "Proposed" | "Confirmed" | "Cancelled";
};
export function originalBooking(): Booking {
  return {
    time: times[0],
    format: formats[0],
    status: stored("meetingConfirmed", false) ? "Confirmed" : "Proposed",
  };
}
export function meetingNote(phase: Phase, booking: Booking) {
  return booking.status === "Cancelled"
    ? "Your meeting brief is ready whenever you’d like to rebook."
    : quotes[phase];
}
export function BookingPanel({
  booking,
  saveBooking,
}: {
  booking: Booking;
  saveBooking: (b: Booking) => void;
}) {
  const [mode, set] = useState<"view" | "choose" | "cancel">("view");
  const [draft, edit] = useState(booking);
  const booked = booking.status === "Confirmed";
  const cancelled = booking.status === "Cancelled";
  return (
    <div className="booking">
      {mode === "choose" ? (
        <>
          <h2>16 December 2026</h2>
          <small>30 minutes with Eleanor · London time</small>
          <div className="options" role="group" aria-label="Time">
            {times.map((time) => (
              <button
                key={time}
                aria-pressed={draft.time === time}
                onClick={() => edit({ ...draft, time })}
              >
                {time}
              </button>
            ))}
          </div>
          <div className="options" role="group" aria-label="Meeting format">
            {formats.map((format) => (
              <button
                key={format}
                aria-pressed={draft.format === format}
                onClick={() => edit({ ...draft, format })}
              >
                {format}
              </button>
            ))}
          </div>
          <small>
            {draft.format === "In person"
              ? "Alder Kai · Mayfair office"
              : draft.format === "Phone"
                ? "Eleanor will call your registered number."
                : "Private video meeting with Eleanor."}{" "}
            Demo only.
          </small>
          <button
            className="primary"
            onClick={() => {
              saveBooking({ ...draft, status: "Confirmed" });
              set("view");
            }}
          >
            {booked ? "Update booking" : "Confirm booking"} · {draft.time}
          </button>
          <button className="link" onClick={() => set("view")}>
            Go back
          </button>
        </>
      ) : mode === "cancel" ? (
        <>
          <p>
            Cancel the {booking.time} meeting? Your agenda, notes and messages
            will stay here.
          </p>
          <button
            className="secondary"
            onClick={() => {
              saveBooking({ ...booking, status: "Cancelled" });
              set("view");
            }}
          >
            Confirm cancellation
          </button>
          <button className="link" onClick={() => set("view")}>
            Keep meeting
          </button>
        </>
      ) : (
        <>
          <div className="line">
            <span>
              {cancelled
                ? "Meeting cancelled"
                : "16 Dec · " + booking.time + " GMT"}
            </span>
            <span className="accent">{cancelled ? "" : booking.status}</span>
          </div>
          <small>
            {cancelled
              ? "Your agenda is saved."
              : booking.format +
                " · 30 minutes · " +
                (booking.format === "In person"
                  ? "Mayfair office"
                  : "Eleanor Shaw")}
          </small>
          <div className="line">
            <button
              className="accent"
              onClick={() => {
                edit(booking);
                set("choose");
              }}
            >
              {cancelled
                ? "Book a meeting"
                : booked
                  ? "Reschedule"
                  : "Choose time & format"}
            </button>
            {booked && (
              <button onClick={() => set("cancel")}>Cancel meeting</button>
            )}
          </div>
          {!booked && !cancelled && (
            <button
              className="primary"
              onClick={() => saveBooking({ ...booking, status: "Confirmed" })}
            >
              Confirm in demo
            </button>
          )}
          <small>No invitations sent</small>
        </>
      )}
    </div>
  );
}
export function pending(decisions: Decisions) {
  return proposals.filter((p) => !decisions[p.id]);
}
export function Actions({
  decisions,
  booking,
  meeting,
  open,
}: {
  decisions: Decisions;
  booking: Booking;
  meeting: string;
  open: (t: string) => void;
}) {
  const waiting = pending(decisions);
  const team = proposals.filter((p) =>
    ["Approved", "Changes requested"].includes(decisions[p.id]),
  );
  const ready = team.filter((p) => requestStage(p.id) === 2);
  const active = team.filter((p) => requestStage(p.id) !== 2);
  const declined = proposals.filter((p) => decisions[p.id] === "Declined");
  const item = (p: Proposal) => {
    const d = decisions[p.id];
    const stage = requestStage(p.id);
    return (
      <button className="row" key={p.id} onClick={() => open(p.title)}>
        <span>
          {d === "Approved" && stage !== 2 ? p.next : p.title}
          <small>
            {d === "Declined"
              ? "Declined · 15 Dec"
              : d
                ? stage === 2
                  ? d === "Approved"
                    ? "Ready"
                    : "Revision ready"
                  : "Eleanor · " +
                    (d === "Approved" ? "Due " : "Revision due ") +
                    p.by +
                    " · " +
                    stages[stage]
                : "You · Respond by " + p.due}
          </small>
        </span>
        <b>›</b>
      </button>
    );
  };
  return (
    <div className="office-actions">
      <small>15 December 2026 · Private Office</small>
      <h2>With you</h2>
      {booking.status === "Proposed" && (
        <button className="row" onClick={() => open(meeting)}>
          <span>
            Confirm meeting<small>16 Dec · {booking.time} GMT</small>
          </span>
          <b>›</b>
        </button>
      )}
      {waiting.map(item)}
      {!waiting.length && booking.status !== "Proposed" && (
        <p>No decisions outstanding.</p>
      )}
      {active.length > 0 && (
        <>
          <h2>With Eleanor</h2>
          {active.map(item)}
        </>
      )}
      {ready.length > 0 && (
        <>
          <h2>Ready</h2>
          {ready.map(item)}
        </>
      )}
      {declined.length > 0 && (
        <>
          <h2>Closed</h2>
          {declined.map(item)}
        </>
      )}
    </div>
  );
}
export function ProposalPanel({
  proposal: p,
  phase,
  decision,
  decide,
  documents,
}: {
  proposal: Proposal;
  phase: Phase;
  decision?: Decision;
  decide: (d: Decision) => void;
  documents: (id: string) => void;
}) {
  const [choice, review] = useState<Decision | null>(null);
  return (
    <div className="proposal">
      <small>{p.id} · Eleanor Shaw · 15 Dec 2026</small>
      {decision && decision !== "Declined" ? (
        <Relay
          key={p.id}
          id={p.id}
          by={p.by}
          decision={decision}
          phase={phase}
        />
      ) : (
        <p className="reading">{p.body}</p>
      )}
      <button className="row" onClick={() => documents(p.paper)}>
        <span>
          {p.label}
          <small>Related document · {p.paper}</small>
        </span>
        <b>›</b>
      </button>
      {decision === "Declined" ? (
        <div className="transfer-note" role="status">
          <strong>Declined · 15 Dec</strong>
          <p>Closed. No further action.</p>
          <small>Saved on this device</small>
        </div>
      ) : decision ? null : choice ? (
        <div className="booking">
          <h2>
            {choice === "Approved"
              ? "Approve preparation?"
              : choice === "Declined"
                ? "Decline proposal?"
                : "Request a revision?"}
          </h2>
          <p>
            {choice === "Approved"
              ? p.scope
              : choice === "Declined"
                ? "This closes the proposal."
                : "Eleanor will review this proposal. Add your comments in the conversation below."}
          </p>
          <small>No instruction will be sent</small>
          <button className="primary" onClick={() => decide(choice)}>
            {choice === "Approved"
              ? "Confirm approval"
              : choice === "Declined"
                ? "Confirm decline"
                : "Confirm revision request"}
          </button>
          <button className="link" onClick={() => review(null)}>
            Go back
          </button>
        </div>
      ) : (
        <>
          <p>{p.scope}</p>
          <small>Respond by {p.due}</small>
          <button className="primary" onClick={() => review("Approved")}>
            Review approval
          </button>
          <div className="line">
            <button
              className="accent"
              onClick={() => review("Changes requested")}
            >
              Request changes
            </button>
            <button onClick={() => review("Declined")}>Decline</button>
          </div>
        </>
      )}
    </div>
  );
}
