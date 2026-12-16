import { useState, type CSSProperties, type ReactNode } from "react";
import { Wordmark } from "../src/Brand";
import "./studio.css";
const themes = ["#ffd198", "#9cdaff", "#e5baff"];
export function Board({
  names,
  children,
}: {
  names: string[];
  children: (props: {
    study: number;
    accent: string;
    still: boolean;
    hidden: boolean;
  }) => ReactNode;
}) {
  const [mode, focus] = useState(-1),
    [theme, paint] = useState(0),
    [hidden, hide] = useState(false),
    [still, pause] = useState(
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  const accent = themes[theme];
  const swap = (n: number) => {
    focus(n);
    window.scrollTo(0, 0);
  };
  return (
    <main style={{ "--a": accent } as CSSProperties}>
      <header>
        <div className="title">
          <Wordmark small /> <span>Design studies</span>
        </div>
        <nav>
          {["Compare", ...names].map((n, i) => (
            <button
              key={n}
              aria-pressed={mode === i - 1}
              onClick={() => swap(i - 1)}
            >
              {n}
            </button>
          ))}
        </nav>
        <aside>
          {["Atom", "Jellyfish", "Lily"].map((name, i) => (
            <button
              key={i}
              aria-label={name}
              title={name}
              aria-pressed={i === theme}
              style={{ color: themes[i] }}
              onClick={() => paint(i)}
            >
              <i />
            </button>
          ))}
        </aside>
      </header>
      <div className={"stage " + (mode < 0 ? "" : "single")}>
        {names.map((name, i) =>
          mode >= 0 && mode !== i ? null : (
            <article key={i}>
              <button
                className="name"
                onClick={() => swap(mode === i ? -1 : i)}
              >
                <em>0{i + 1}</em>
                {name}
                <span>{mode === i ? "↙" : "↗"}</span>
              </button>
              <section>
                <div className="top">
                  <button
                    aria-label={still ? "Play motion" : "Pause motion"}
                    onClick={() => pause(!still)}
                  >
                    <svg viewBox="0 0 24 24">
                      <path
                        d={still ? "M8 5L19 12L8 19Z" : "M9 6V18M15 6V18"}
                      />
                    </svg>
                  </button>
                  <Wordmark small />
                  <button
                    aria-label={hidden ? "Reveal balances" : "Hide balances"}
                    onClick={() => hide(!hidden)}
                  >
                    <svg viewBox="0 0 24 24">
                      <path d="M2 12Q12 -1 22 12Q12 25 2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                      {hidden && <path d="M3 3L21 21" />}
                    </svg>
                  </button>
                </div>
                {children({ study: i, accent, still, hidden })}
              </section>
            </article>
          ),
        )}
      </div>
      <div className="note">
        Fictional data ·{" "}
        {mode < 0
          ? "Select a study to view it alone. Controls update all three."
          : "Select Compare to return to all three studies."}
      </div>
    </main>
  );
}
