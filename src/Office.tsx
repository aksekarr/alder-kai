import { DocumentNote } from "./Documents";
import { LombardNote } from "./Lombard";
import { activityContext } from "./model";
import { ScenarioNote } from "./Ahead";
import { useState, useRef } from "react";
import { money, quotes, ledger, type Phase, type Message } from "./model";
import { useStored, stored, save } from "./storage";

export const meeting = "Tomorrow’s meeting",
  general = "General enquiries";
type Props = {
  phase: Phase;
  hidden: boolean;
  topic: string;
  setTopic: (topic: string) => void;
  documents: () => void;
};
function Brief({ phase }: { phase: Phase }) {
  const { cash, transit, holdings } = ledger(phase);
  const [move, setMove] = useState(false);
  const difference = phase === 0 && move && cash >= 50000 ? 50000 : 0;
  return (
    <div className="brief">
      <small>15 December · {["16:10", "16:18", "16:25"][phase]}</small>
      <p>{quotes[phase]}</p>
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
export function Office({ phase, hidden, topic, setTopic, documents }: Props) {
  const [messages, update] = useStored<Message[]>("messages", []);
  const [subjects, register] = useStored<string[]>("subjects", []);
  const [agenda, setAgenda] = useStored<string[]>("agenda", []);
  const [confirmed, confirm] = useStored("meetingConfirmed", false);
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
  function send() {
    if (!draft.trim() || hidden) return;
    const next = [...messages, { topic, body: draft.trim() }];
    if (!save("messages", next)) {
      statusTo("Couldn’t save message");
      return;
    }
    update(next);
    edit("");
    area.current?.focus();
  }
  if (hidden)
    return (
      <section id="office">
        <p>Conversations and meeting notes are hidden.</p>
        <small>Use the eye above to view them.</small>
      </section>
    );
  const activity = activityContext(topic, phase);
  const isBrief = topic === meeting;
  const date = "16 December · 10:30";
  return (
    <section id="office">
      {topic && <div className="art-slot" aria-hidden="true" />}
      {!topic ? (
        <>
          <button className="invitation" onClick={() => setTopic(meeting)}>
            <span className="kicker">
              {confirmed ? "Confirmed in demo" : "Proposed meeting"}
            </span>
            <span className="date">
              {date} <span>›</span>
            </span>
            <span>{quotes[phase]}</span>
            <small>
              View brief
              {agenda.length ? " · " + agenda.length + " added to agenda" : ""}
            </small>
          </button>
          <button className="row document-open" onClick={documents}>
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
                          ? "On tomorrow’s agenda"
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
          <button className="back" onClick={() => setTopic("")}>
            ‹ &nbsp; Private Office
          </button>
          <h1>{topic}</h1>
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
              <div className="line appointment">
                <span>{date}</span>
                <button
                  className="accent"
                  aria-pressed={confirmed}
                  onClick={() => confirm(!confirmed)}
                >
                  {confirmed ? "Confirmed ✓" : "Confirm in demo"}
                </button>
              </div>
              <Brief phase={phase} />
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
                ? "✓ On tomorrow’s agenda · Remove"
                : "+ Add to tomorrow’s agenda"}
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
              rows={3}
              id="reply"
              placeholder="Write to Eleanor…"
              aria-label="Write to Eleanor"
              value={draft}
              onChange={(e) => edit(e.target.value)}
            />
            <div className="line">
              <small>Demo only · Stays on this device</small>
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
