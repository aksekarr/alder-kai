import { useLayoutEffect, useRef, useState } from "react";
import { money, quotes, type Phase, type Message } from "./model";
import { useStored, save } from "./storage";
type Props = {
  phase: Phase;
  hidden: boolean;
  topic: string;
  setTopic: (topic: string) => void;
  draft: string;
  setDraft: (d: string) => void;
};
export function Office({
  phase,
  hidden,
  topic,
  setTopic,
  draft,
  setDraft,
}: Props) {
  const [messages, update] = useStored<Message[]>("messages", []);
  const [status, setStatus] = useState("Save draft");
  const section = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = section.current;
    if (el && (topic || messages.length)) el.scrollTop = el.scrollHeight;
  }, [topic, messages.length]);
  function send() {
    if (!draft.trim() || hidden) return;
    update([...messages, { topic, body: draft.trim() }]);
    setDraft("");
    setTopic("");
    save("draft", "");
    setStatus("Save draft");
  }
  return (
    <section id="office" ref={section}>
      <div id="note">
        <small>15 December · {["16:10", "16:18", "16:25"][phase]}</small>
        <p>
          {quotes[phase]}
          {phase === 0 &&
            " We can compare keeping " +
              (hidden ? "the funds" : money(50000, false)) +
              " in cash with adding " +
              (hidden ? "them" : "it") +
              " to your portfolio."}
        </p>
        <p>Would 10.30 still suit you?</p>
      </div>
      <div id="thread" aria-live="polite">
        {messages.map((m, i) => (
          <div className="bubble" key={i}>
            {m.topic && <small>{m.topic}</small>}
            {hidden ? "Message hidden" : m.body}
          </div>
        ))}
        {topic && (
          <div id="context">
            <div className="line">
              <span>
                <small>Discussing</small>
                {topic}
              </span>
              <button className="accent" onClick={() => setTopic("")}>
                Remove
              </button>
            </div>
          </div>
        )}
      </div>
      {hidden ? (
        <small>Show balances to view your messages and reply.</small>
      ) : (
        <div id="compose">
          <textarea
            rows={3}
            id="reply"
            placeholder="Write to Eleanor…"
            aria-label="Write to Eleanor"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setStatus("Save draft");
            }}
          />
          <div className="line">
            <small>Demo only · Stays on this device</small>
            <button
              className="accent"
              onClick={() =>
                setStatus(save("draft", draft) ? "Saved ✓" : "Unavailable")
              }
            >
              {status}
            </button>
          </div>
          <button className="primary" disabled={!draft.trim()} onClick={send}>
            Send in demo
          </button>
          {messages.length > 0 && (
            <button className="link" id="clear" onClick={() => update([])}>
              Clear conversation
            </button>
          )}
        </div>
      )}
    </section>
  );
}
