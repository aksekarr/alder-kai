import { useEffect, useRef, useState } from "react";
import { Essay } from "./Essay";
import { Flourish } from "./Flourish";
import "./showcase.css";

const email = "avi.sekarr@outlook.com";
const profiles = [
  ["LinkedIn", "https://www.linkedin.com/in/avi-ravisekara-99123784/"],
  ["GitHub", "https://github.com/aksekarr"],
];

const examples = [
  ["changes", "What actually changed?", "Cash flows and investment returns"],
  [
    "Lombard lending",
    "How much can I borrow?",
    "Collateral and available credit",
  ],
  ["Family Atlas", "Who can see what?", "Family access and privacy"],
  ["Seni", "Where should AI stop?", "When to involve a human"],
] as const;
export type Example = (typeof examples)[number][0];

export function Showcase({
  still,
  theme,
  active,
  explore,
}: {
  still: boolean;
  theme: number;
  active: string;
  explore?: (example: Example) => void;
}) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const twin = useRef<HTMLCanvasElement>(null);
  const address = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(""), 3200);
    return () => window.clearTimeout(timer);
  }, [feedback]);
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback("Email copied");
    } catch {
      if (address.current)
        window.getSelection()?.selectAllChildren(address.current);
      setFeedback("Select the address and copy manually");
    }
  }
  return (
    <div className="showcase">
      <aside className="credit" aria-label="Creator">
        <Flourish {...{ still, theme, twin }} />
        <small>Created by</small>
        <div className="creator-name">Avi Ravisekara</div>
        <div className="creator-role">Product Owner · Wealth Management</div>
        <button
          type="button"
          className="copy-address"
          onClick={copyAddress}
          aria-label={"Copy email address " + email}
        >
          <span ref={address}>{email}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {feedback === "Email copied" ? (
              <path d="m4 12 5 5L20 6" />
            ) : (
              <>
                <rect x="8" y="8" width="12" height="13" rx="2" />
                <path d="M5 16H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h10a1 1 0 0 1 1 1v1" />
              </>
            )}
          </svg>
        </button>
        <div className="profiles">
          {profiles.map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {label}
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 13 13 3M4 3h9v9" />
              </svg>
            </a>
          ))}
        </div>
        <div role="status">{feedback}</div>
        {explore && (
          <div
            className="examples"
            role="group"
            aria-label="Explore the thinking"
          >
            <small>Explore the thinking</small>
            {examples.map(([id, question, detail], index) => (
              <button
                key={id}
                type="button"
                aria-current={active === id ? "location" : undefined}
                onClick={() => explore(id)}
              >
                <span aria-hidden="true">0{index + 1}</span>
                <span>
                  {question}
                  <span className="example-detail">{detail}</span>
                </span>
                <span aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        )}
      </aside>
      <aside className="project-notes" aria-label="Explore Alder Kai">
        <span className="flourish" aria-hidden="true">
          <canvas ref={twin} />
        </span>
        <a className="desk-switch" href="?banker">
          <span>
            Relationship Manager View
            <small>Includes a 2-minute guided demo</small>
          </span>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 13 13 3M4 3h9v9" />
          </svg>
        </a>
        <details
          ref={panel}
          onToggle={(event) => setOpen(event.currentTarget.open)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && panel.current?.open) {
              panel.current.open = false;
              panel.current.querySelector("summary")?.focus();
            }
          }}
        >
          <summary>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15" />
            </svg>
            Read Me <span aria-hidden="true" />
          </summary>
          {open && <Essay still={still} />}
        </details>
      </aside>
    </div>
  );
}
