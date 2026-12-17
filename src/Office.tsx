import { financeKey } from "./banker/guide";
import { Offer, offerTopic } from "./banker/Offer";
import { seed } from "./banker/case";
import { ClientCase } from "./banker/Finance";
import { useLayout } from "./useLayout";
import {
  Actions,
  actions,
  proposals,
  pending,
  BookingPanel,
  originalBooking,
  meetingNote,
  ProposalPanel,
  type Decisions,
  type Booking,
} from "./OfficeWork";
import { DocumentNote } from "./Documents";
import { LombardNote } from "./Lombard";
import { activityContext } from "./model";
import { ScenarioNote } from "./Ahead";
import { useState, useRef } from "react";
import { money, ledger, type Phase, type Message } from "./model";
import { useStored, stored, save } from "./storage";

export const meeting = "Tomorrow’s meeting",
  general = "General enquiries";
type Props = {
  handoff?: string;
  consumed?: () => void;
  phase: Phase;
  hidden: boolean;
  topic: string;
  setTopic: (topic: string) => void;
  documents: (id?: string) => void;
};
function Brief({ phase, booking }: { phase: Phase; booking: Booking }) {
  const { cash, transit, holdings } = ledger(phase);
  const [move, setMove] = useState(false);
  const difference = phase === 0 && move && cash >= 50000 ? 50000 : 0;
  return (
    <div className="brief">
      <small>15 December · {["16:10", "16:18", "16:25"][phase]}</small>
      <p>{meetingNote(phase, booking)}</p>
      {phase === 0 ? (
        <>
          <div
            className="options"
            role="group"
            aria-label="Compare the options"
          >
            {["Keep in account", "Move to portfolio"].map((name, i) => (
              <button
                key={name}
                disabled={i === 1 && cash < 50000}
                aria-pressed={move === !!i}
                onClick={() => setMove(!!i)}
              >
                {name}
              </button>
            ))}
          </div>
          <small>Illustration only · No money moves</small>
        </>
      ) : null}
      <div className="figures" aria-live="polite">
        {[
          ["Current account", cash - difference],
          ...(transit ? [["In transit", transit]] : []),
          [
            "Portfolio cash",
            holdings.find((h) => h[0] === "Portfolio cash")![1] + difference,
          ],
        ].map(([name, value]) => (
          <div className="line" key={name}>
            <span>{name}</span>
            <span className="money">{money(Number(value), false)}</span>
          </div>
        ))}
      </div>
      <small>
        {phase === 1
          ? "£50,000 is on its way. It’s still included in your total wealth."
          : phase === 2
            ? "The £50,000 is held as cash. No investments have been bought."
            : cash < 50000
              ? "The current account needs more cash before a £50,000 transfer."
              : move
                ? "After the transfer, the £50,000 would still be cash. We’d decide separately whether to invest it."
                : "Keeping £50,000 here leaves it available for everyday payments."}
      </small>
    </div>
  );
}
export function Office({
  handoff,
  consumed,
  phase,
  hidden,
  topic,
  setTopic,
  documents,
}: Props) {
  const [messages, update] = useStored<Message[]>("messages", []);
  const [subjects, register] = useStored<string[]>("subjects", []);
  const [agenda, setAgenda] = useStored<string[]>("agenda", []);
  const booking = stored("booking", originalBooking());
  const decisions = stored<Decisions>("officeDecisions", {});
  const proposal = proposals.find((p) => p.title === topic);
  const cancelled = booking.status === "Cancelled";
  const count =
    pending(decisions).length + Number(booking.status === "Proposed");
  const [failure, fail] = useState("");

  const legacy = stored("topic", "") || general;
  const key = "draft." + topic;
  const [draft, write] = useState(() =>
    stored(key, topic === legacy ? stored("draft", "") : ""),
  );
  const [status, statusTo] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const thread = messages.filter((m) => (m.topic || general) === topic);
  const topics = [
    ...new Set([
      ...agenda,
      ...subjects,
      ...messages.map((m) => m.topic || general),
      ...(stored("draft", "") ? [legacy] : []),
      general,
    ]),
  ].filter((t) => t !== meeting);
  function remember() {
    if (!subjects.includes(topic)) register([topic, ...subjects]);
  }
  function edit(value: string) {
    write(value);
    remember();
    const ok = save(key, value);
    if (ok && topic === legacy) save("draft", "");
    statusTo(ok ? (value ? "Draft saved" : "") : "Storage unavailable");
  }
  useLayout(() => {
    if (!handoff || hidden) return;
    if (!draft.endsWith(handoff))
      edit([draft, handoff].filter(Boolean).join("\n\n"));
    consumed?.();
    area.current?.scrollIntoView({ block: "center" });
  }, [handoff, hidden]);
  function send() {
    if (!draft.trim() || hidden) return;
    const next = [...messages, { topic, body: draft.trim() }];
    if (!save("messages", next)) {
      statusTo("Couldn’t save message");
      return;
    }
    edit("");
    area.current?.focus();
  }
  if (hidden)
    return (
      <section id="office">
        {topic && (
          <button className="back" onClick={() => setTopic("")}>
            ‹ Private Office
          </button>
        )}
        <button className="row" onClick={() => documents()}>
          Document Centre <b>›</b>
        </button>
        <p>Conversations and meeting notes are hidden.</p>
        <small>Use the eye above to view them.</small>
      </section>
    );
  if (topic === offerTopic && stored(financeKey, seed).stage >= 6)
    return <Offer open={setTopic} />;
  const activity = activityContext(topic, phase);
  const isBrief = topic === meeting;
  const date = cancelled ? "Book a meeting" : "16 December · " + booking.time;
  if (topic === actions)
    return (
      <section id="office">
        <div className="art-slot" aria-hidden="true" />
        <button className="back" onClick={() => setTopic("")}>
          ‹ &nbsp;Private Office
        </button>
        <h1>{actions}</h1>
        <Actions {...{ decisions, booking, meeting }} open={setTopic} />
      </section>
    );
  return (
    <section id="office">
      {topic && <div className="art-slot" aria-hidden="true" />}
      {!topic ? (
        <>
          <ClientCase open={setTopic} />
          <button className="invitation" onClick={() => setTopic(meeting)}>
            <span className="kicker">
              {cancelled
                ? "Meeting cancelled"
                : booking.status + " · " + booking.format}
            </span>
            <span className="date">
              {date} <span>›</span>
            </span>
            <span>{meetingNote(phase, booking)}</span>
            <small>
              View brief
              {agenda.length ? " · " + agenda.length + " added to agenda" : ""}
            </small>
          </button>
          <button
            className="row document-open"
            onClick={() => setTopic(actions)}
          >
            <span>
              {actions}
              <small>
                {count
                  ? count + " awaiting your response"
                  : "No decisions outstanding"}
              </small>
            </span>
            <b>›</b>
          </button>
          <button className="row document-open" onClick={() => documents()}>
            <span>
              Document Centre<small>Statements, reports, tax and letters</small>
            </span>
            <b>›</b>
          </button>
          <h2>Conversations</h2>
          {topics.map((name) => {
            const last = messages
              .filter((m) => (m.topic || general) === name)
              .at(-1);
            const saved = stored(
              "draft." + name,
              name === legacy ? stored("draft", "") : "",
            );
            return (
              <button
                key={name}
                className="row subject"
                onClick={() => setTopic(name)}
              >
                <span>
                  {name}
                  <small>
                    {saved
                      ? "Draft · " + saved
                      : last
                        ? "You · " + last.body
                        : agenda.includes(name)
                          ? "On the meeting agenda"
                          : "Write to Eleanor"}
                  </small>
                </span>
                <b>›</b>
              </button>
            );
          })}
        </>
      ) : (
        <>
          <button
            className="back"
            onClick={() => setTopic(proposal ? actions : "")}
          >
            ‹ &nbsp; {proposal ? actions : "Private Office"}
          </button>
          <h1>{cancelled && isBrief ? "Meeting brief" : topic}</h1>
          {proposal && (
            <ProposalPanel
              proposal={proposal}
              phase={phase}
              decision={decisions[proposal.id]}
              documents={documents}
              decide={(d) => {
                const next = { ...decisions, [proposal.id]: d };
                if (!save("officeDecisions", next))
                  return fail("Couldn’t save your decision. Try again.");
                fail("");
                remember();
              }}
            />
          )}
          {failure && <p role="alert">{failure}</p>}
          <ScenarioNote topic={topic} />
          <LombardNote topic={topic} />
          <DocumentNote {...{ topic, phase }} />
          {activity && (
            <div className="transfer-note">
              <small>
                {activity.book} · {activity.row.date} · {activity.row.status}
              </small>
              <div className="line">
                <span>{activity.row.reference}</span>
                <span className="money">
                  {money(activity.row.amount, false)}
                </span>
              </div>
            </div>
          )}
          {isBrief ? (
            <>
              <BookingPanel
                booking={booking}
                saveBooking={(b) => {
                  if (!save("booking", b))
                    return fail("Couldn’t save this booking. Try again.");
                  fail("");
                }}
              />
              <Brief phase={phase} booking={booking} />
              {agenda.length > 0 && (
                <>
                  <h2>Also on the agenda</h2>
                  {agenda.map((t) => (
                    <button key={t} className="row" onClick={() => setTopic(t)}>
                      {t}
                      <b>›</b>
                    </button>
                  ))}
                </>
              )}
            </>
          ) : (
            <button
              className="agenda"
              aria-pressed={agenda.includes(topic)}
              onClick={() => {
                remember();
                setAgenda(
                  agenda.includes(topic)
                    ? agenda.filter((t) => t !== topic)
                    : [...agenda, topic],
                );
              }}
            >
              {agenda.includes(topic)
                ? "✓ On the meeting agenda · Remove"
                : "+ Add to the meeting agenda"}
            </button>
          )}
          <div id="thread" aria-live="polite">
            {thread.map((m, i) => (
              <div className="bubble" key={i}>
                {m.body}
              </div>
            ))}
          </div>
          <div id="compose">
            <textarea
              ref={area}
              rows={draft.length > 120 ? 7 : 3}
              id="reply"
              placeholder="Write to Eleanor…"
              aria-label="Write to Eleanor"
              value={draft}
              onChange={(e) => edit(e.target.value)}
            />
            <div className="line">
              <small>Messages stay on this device</small>
              <small role="status">{status}</small>
            </div>
            <button className="primary" disabled={!draft.trim()} onClick={send}>
              Send in demo
            </button>
            {thread.length > 0 && (
              <button
                className="link"
                id="clear"
                onClick={() =>
                  update(messages.filter((m) => (m.topic || general) !== topic))
                }
              >
                Clear conversation
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
