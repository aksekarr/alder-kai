import { useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { useStored, stored } from "./storage";
import { ledger, money, quotes, type Phase } from "./model";
import { mountArt } from "./art/particles";
import { Wealth } from "./Wealth";
import { Office } from "./Office";
import { Welcome, Wordmark } from "./Brand";
import "./style.css";

const themes = ["Jellyfish", "Atom", "Lily"];
const tabs = ["Home", "Wealth", "Private Office"];
function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={d} />
    </svg>
  );
}
function App() {
  const [welcome, setWelcome] = useState(true);
  const [page, setPage] = useState(0);
  const [view, open] = useState("overview");
  const [phase, change] = useStored<Phase>("phase", 0);
  const [hidden, hide] = useStored("hide", false);
  const [theme, setTheme] = useStored<number>("theme", 1);
  const [topic, setTopic] = useStored("topic", "");
  const [paused, pause] = useStored(
    "pause",
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [draft, setDraft] = useState(() => stored<string>("draft", ""));
  const sky = useRef<HTMLCanvasElement>(null),
    portrait = useRef<HTMLCanvasElement>(null);
  const art = useRef<ReturnType<typeof mountArt> | null>(null);
  const hour = new Date().getHours();
  const greeting =
    "Good " +
    (hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening") +
    ", Alexander";
  function go(i: number) {
    open("overview");
    setPage(i);
  }
  function contact() {
    if (page === 2) document.getElementById("reply")?.focus();
    else go(2);
  }
  useLayoutEffect(() => {
    document.body.style.setProperty(
      "--a",
      ["#9cdaff", "#ffd198", "#e5baff"][theme],
    );
    document.body.style.setProperty(
      "--t",
      ["#11284a", "#362034", "#331948"][theme],
    );
  }, [theme]);
  useLayoutEffect(() => {
    const engine = mountArt(
      sky.current!,
      portrait.current!,
      theme,
      paused,
      page,
      setTheme,
    );
    art.current = engine;
    return () => engine.dispose();
  }, []);
  useLayoutEffect(() => {
    art.current?.update(paused, page);
  }, [paused, page, view]);
  return (
    <main
      className={
        (paused ? "still " : "") +
        (welcome
          ? "arrival"
          : page
            ? "inner" + (page === 1 && view !== "overview" ? " detail" : "")
            : "")
      }
    >
      <header>
        <button
          aria-label={paused ? "Play motion" : "Pause motion"}
          onClick={() => pause(!paused)}
        >
          <Icon d={paused ? "M8 5L19 12L8 19Z" : "M9 6V18M15 6V18"} />
        </button>
        <button
          className="brand-return"
          aria-label="Return to Alder Kai welcome"
          onClick={() => {
            go(0);
            setWelcome(true);
          }}
        >
          <Wordmark small />
        </button>
        <button
          aria-label={hidden ? "Show balances" : "Hide balances"}
          onClick={() => hide(!hidden)}
        >
          <Icon
            d={
              "M1 12Q12 -3 23 12Q12 27 1 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0" +
              (hidden ? "M2 2L22 22" : "")
            }
          />
        </button>
      </header>
      <div id="intro">
        <div id="hello">
          {[greeting, "Total wealth", "Private Office"][page]}
        </div>
        <button
          id="amount"
          hidden={page === 2}
          onClick={() => go(page ? 0 : 1)}
        >
          {money(ledger(phase).total, hidden)}
        </button>
        <button id="label" hidden={page !== 0} onClick={() => go(1)}>
          Total wealth ›
        </button>
        <small id="stamp" hidden={page === 2}>
          {phase === 1
            ? "Includes " +
              money(50000, hidden) +
              " in transit · Investments at 14 Dec close"
            : "Cash live · Investments valued 14 Dec"}
        </small>
      </div>
      <div id="art">
        <canvas
          ref={sky}
          id="sky"
          aria-label={themes[theme] + " particle sculpture. Drag to turn."}
        />
        <div id="choices" role="group" aria-label="Opening theme">
          {themes.map((name, i) => (
            <button
              key={name}
              aria-pressed={theme === i}
              className={theme === i ? "on" : ""}
              onClick={() => art.current?.select(i)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      {welcome && (
        <Welcome greeting={greeting} enter={() => setWelcome(false)} />
      )}
      <article hidden={page === 1}>
        <button id="banker" onClick={contact}>
          <canvas id="portrait" ref={portrait} width="90" height="90" />
          <span>
            <strong>Eleanor Shaw</strong>
            <small>Private banker</small>
          </span>
          <Icon d="M6 19L3 21l1-5A10 9 0 1 1 8 20Z" />
        </button>
        <button id="quote" hidden={page !== 0} onClick={contact}>
          {quotes[phase]}
        </button>
      </article>
      {page === 1 && (
        <Wealth
          {...{ phase, change, hidden, view, open, paused, theme }}
          ask={(s) => {
            setTopic(s);
            go(2);
          }}
        />
      )}
      {page === 2 && (
        <Office {...{ phase, hidden, topic, setTopic, draft, setDraft }} />
      )}
      <nav>
        {tabs.map((tab, i) => (
          <button
            key={tab}
            className={page === i ? "on" : ""}
            aria-current={page === i ? "page" : undefined}
            onClick={() => go(i)}
          >
            {tab}
          </button>
        ))}
      </nav>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
