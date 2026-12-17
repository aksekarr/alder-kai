import { useDemoStore } from "./storage";
import { useLayout } from "./useLayout";
import { useMemo, useRef, useState } from "react";
import { Portrait } from "./Contacts";
import { briefing, urgentIssue } from "./seni";
import type { Phase } from "./model";

type Props = {
  topic: string;
  example?: boolean;
  phase: Phase;
  hidden: boolean;
  close: () => void;
  forward: (s: string) => void;
  card: (view: "Debit card" | "Credit card") => void;
};
export function SeniChat({
  topic,
  phase,
  hidden,
  close,
  forward,
  card,
  example,
}: Props) {
  const revision = useDemoStore();
  const screen = useRef<HTMLElement>(null),
    log = useRef<HTMLDivElement>(null);
  const [connected, connect] = useState(false);
  const [input, type] = useState("");
  const { suggestions, answer } = useMemo(
    () => briefing(topic, phase),
    [topic, phase, revision],
  );
  const [turns, update] = useState<{ question: string; reply: string }[]>(
    () => {
      if (!example || hidden) return [];
      const question = "Should I borrow £350,000 against my portfolio?";
      return [{ question, reply: answer(question) }];
    },
  );
  const issue = urgentIssue(turns.at(-1)?.question ?? "");
  useLayout(() => {
    screen.current?.focus({ preventScroll: true });
  }, [topic, example]);
  useLayout(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [close]);
  useLayout(() => {
    if (log.current && (!example || turns.length > 1))
      log.current.scrollTop = log.current.scrollHeight;
  }, [turns, example, connected]);
  function send(question: string) {
    if (!question.trim() || hidden) return;
    connect(false);
    update([
      ...turns,
      { question: question.trim(), reply: answer(question.trim()) },
    ]);
    if (question === input) type("");
  }
  function handoff() {
    const history = turns.map(
      (t) => "Me: " + t.question + "\nSeni: " + t.reply,
    );
    forward([...history, input.trim()].filter(Boolean).join("\n\n"));
  }
  return (
    <section
      className="seni"
      aria-label="Speak to Seni"
      ref={screen}
      tabIndex={-1}
    >
      <div className="line">
        <button onClick={close}>‹ Back</button>
        <small>AI assistant · Scripted demo</small>
      </div>
      {hidden ? (
        <p>Close this chat and show balances to ask about your accounts.</p>
      ) : (
        <>
          <div className="seni-log" ref={log}>
            <div className="seni-intro">
              <Portrait large />
              <h1>Seni</h1>
              <small>
                {example ? "Sample conversation · " : ""}
                {topic}
              </small>
            </div>
            {!turns.length && <p>What would you like to know?</p>}
            <div role="log">
              {turns.map(({ question, reply }, i) => (
                <div key={i}>
                  <div className="bubble">{question}</div>
                  <p>{reply}</p>
                </div>
              ))}
            </div>
            {issue ? (
              <div className="urgent-help">
                {connected ? (
                  <div role="status">
                    <strong>
                      Priya · {issue === "card" ? "Card support" : "Fraud team"}{" "}
                      · Simulation
                    </strong>
                    <p>
                      This is a sample handoff. No real call has been placed.
                      For a real incident, contact your bank directly now. Don’t
                      enter personal details here.
                    </p>
                  </div>
                ) : (
                  <button className="primary" onClick={() => connect(true)}>
                    {issue === "card"
                      ? "Call card support"
                      : "Call the fraud team"}{" "}
                    · Demo
                  </button>
                )}
                <div className="prompts">
                  <button onClick={() => card("Debit card")}>
                    Debit card controls
                  </button>
                  <button onClick={() => card("Credit card")}>
                    Credit card controls
                  </button>
                </div>
              </div>
            ) : (
              <div className="prompts">
                {suggestions
                  .filter((q) => !turns.some((t) => t.question === q))
                  .map((q) => (
                    <button key={q} onClick={() => send(q)}>
                      {q}
                    </button>
                  ))}
              </div>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              aria-label="Ask Seni"
              placeholder="Ask Seni…"
              value={input}
              onChange={(e) => type(e.target.value)}
            />
            <button aria-label="Send to Seni" disabled={!input.trim()}>
              ↑
            </button>
          </form>
          {!issue && (
            <button className="link" onClick={handoff}>
              Continue with Eleanor ↗
            </button>
          )}
          <small>
            {issue
              ? "Demo only · No report has been filed."
              : turns.length || input.trim()
                ? "Review the conversation in a draft before sending."
                : "Closing this chat clears it."}
          </small>
        </>
      )}
    </section>
  );
}
