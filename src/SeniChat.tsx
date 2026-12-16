import { useDemoStore } from "./storage";
import { useLayout } from "./useLayout";
import { useMemo, useRef, useState } from "react";
import { Portrait } from "./Contacts";
import { briefing } from "./seni";
import type { Phase } from "./model";

type Props = {
  topic: string;
  phase: Phase;
  hidden: boolean;
  close: () => void;
  forward: (s: string) => void;
};
export function SeniChat({ topic, phase, hidden, close, forward }: Props) {
  const revision = useDemoStore();
  const modal = useRef<HTMLDialogElement>(null),
    log = useRef<HTMLDivElement>(null);
  const [input, type] = useState("");
  const [turns, update] = useState<{ question: string; reply: string }[]>([]);
  useLayout(() => {
    const el = modal.current!;
    // Focus the conversation on entry. Back is the first Tab stop.
    el.autofocus = true;
    el.showModal();
    return () => el.close();
  }, []);
  useLayout(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns]);
  const { suggestions, answer } = useMemo(
    () => briefing(topic, phase),
    [topic, phase, revision],
  );
  function send(question: string) {
    if (!question.trim() || hidden) return;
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
    <dialog
      className="seni"
      aria-label="Speak to Seni"
      ref={modal}
      onCancel={close}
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
              <small>{topic}</small>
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
            <div className="prompts">
              {suggestions
                .filter((q) => !turns.some((t) => t.question === q))
                .map((q) => (
                  <button key={q} onClick={() => send(q)}>
                    {q}
                  </button>
                ))}
            </div>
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
          <button className="link" onClick={handoff}>
            Continue with Eleanor ↗
          </button>
          <small>
            {turns.length || input.trim()
              ? "Review the conversation in a draft before sending."
              : "Closing this chat clears it."}
          </small>
        </>
      )}
    </dialog>
  );
}
