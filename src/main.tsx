import { SeniContext, Portrait } from "./Contacts";
import { SeniChat } from "./SeniChat";
import { actions, meetingNote, originalBooking } from "./OfficeWork";
import { Documents } from "./Documents";
import { Payments } from "./Payments";
import { Lending, International } from "./Facilities";
import { Currencies } from "./Currencies";
import { Products } from "./Products";
import { Banking, paymentRoutes } from "./Banking";
import { useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { stored, useStored } from "./storage";
import { ledger, money, type Phase } from "./model";
import { mountArt } from "./art/particles";
import { Wealth } from "./Wealth";
import { Office, meeting, general } from "./Office";
import { Welcome, Wordmark } from "./Brand";
import "./style.css";

import { Drawer } from "./Drawer";
import { themes, notifications, type Link } from "./quick";
const tabs = ["Home", "Banking", "Wealth", "Private Office"] as const;
type Tab = (typeof tabs)[number];
function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={d} />
    </svg>
  );
}
function App() {
  const [welcome, setWelcome] = useState(true);
  const [tab, setTab] = useState<Tab>("Home");
  const page = tabs.indexOf(tab);
  const banking = tab === "Banking",
    office = tab === "Private Office",
    finance = banking || tab === "Wealth";
  const [view, setView] = useState("overview");
  const documents = office && view.startsWith("documents");
  const paperId = view.split(":")[1] || "";
  const paymentView = Object.hasOwn(paymentRoutes, view)
    ? paymentRoutes[view as keyof typeof paymentRoutes]
    : undefined;
  const [phase, change] = useStored<Phase>("phase", 0);
  const [hidden, hide] = useStored("hide", false);
  const [drawer, toggle] = useState(false);
  const [shortcut, jump] = useState<Link>();
  const [name, rename] = useStored("greeting", "Alexander");
  const [read, mark] = useStored<string[]>("read", []);
  const [muted, mute] = useStored<string[]>("muted", []);
  const notices = tab === "Home" && !welcome ? notifications(phase, muted) : [];
  const unread = !hidden && notices.some((n) => !read.includes(n.id));
  function visit(item: Link) {
    toggle(false);
    jump(item);
    setTab(item.view.startsWith("documents") ? "Private Office" : item.group);
    setView(item.view);
    setTopic(item.topic ?? "");
    if (item.view === "International") returnTo("overview");
  }
  const [theme, setTheme] = useStored<number>("theme", 1);
  const [seni, start] = useState("");
  const [handoff, setHandoff] = useState("");
  const [topic, setTopic] = useState("");
  const [paused, pause] = useStored(
    "pause",
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const [sky] = useState(() => {
    const canvas = document.createElement("canvas");
    canvas.id = "sky";
    return canvas;
  });
  const root = useRef<HTMLElement>(null),
    portrait = useRef<HTMLCanvasElement>(null);
  const art = useRef<ReturnType<typeof mountArt> | null>(null);
  const hour = new Date().getHours();
  const greeting =
    "Good " +
    (hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening") +
    ", " +
    name;
  function go(destination: Tab) {
    jump(undefined);
    setView("overview");
    if (destination === "Private Office") setTopic("");
    setTab(destination);
  }
  const [internationalFrom, returnTo] = useState("Currency accounts");
  function open(next: string) {
    jump(undefined);
    if (next === "International") returnTo(view);
    if (
      [
        "Current account",
        "Flexi Saver",
        "Currency accounts",
        "Credit card",
        "Debit card",
        "Credit account",
        "Lending facility",
        "International",
        "move",
        "Upcoming",
        "Payments",
        "Schedule",
        "Details",
        "Statements",
      ].includes(next)
    )
      setTab("Banking");
    if (["Investment portfolio", "ahead"].includes(next)) setTab("Wealth");
    setView(next);
  }
  function ask(s: string) {
    go("Private Office");
    setTopic(s);
  }
  function contact() {
    go("Private Office");
    setTopic(general);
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
  // Keep one WebGL canvas alive as the sculpture moves between the hero
  // and the scrolling detail header. React owns the slots, the engine owns the canvas.
  useLayoutEffect(() => {
    const main = root.current!;
    const slot = main.querySelector(".art-slot");
    const host = slot ?? main.querySelector("#art")!;
    if (sky.parentElement !== host) host.prepend(sky);
    if (slot) sky.removeAttribute("aria-label");
    else
      sky.setAttribute(
        "aria-label",
        themes[theme] + " particle sculpture." + (page ? "" : " Drag to turn."),
      );
  });
  useLayoutEffect(() => {
    const engine = mountArt(
      sky,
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
    art.current?.update(paused || !!seni || drawer, page);
  }, [paused, page, view, topic, hidden, seni, drawer]);
  return (
    <SeniContext.Provider value={{ start, paused, theme }}>
      <main
        ref={root}
        className={
          (paused ? "still " : "") +
          (welcome
            ? "arrival"
            : page
              ? "inner" +
                (documents || (finance && view !== "overview") ? " detail" : "")
              : "")
        }
      >
        <header>
          {!welcome && page === 0 ? (
            <button
              className="quick-trigger"
              aria-label="Quick access"
              aria-haspopup="dialog"
              aria-expanded={drawer}
              onClick={() => toggle(true)}
            >
              <Icon d="M3 6h18M3 12h13M3 18h18" />
              {unread && (
                <i className="unread-dot" aria-label="Unread notifications" />
              )}
            </button>
          ) : (
            <button
              aria-label={paused ? "Play motion" : "Pause motion"}
              onClick={() => pause(!paused)}
            >
              <Icon d={paused ? "M8 5L19 12L8 19Z" : "M9 6V18M15 6V18"} />
            </button>
          )}
          <button
            className="brand-return"
            aria-label="Return to Alder Kai welcome"
            onClick={() => {
              go("Home");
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
            {
              [greeting, "Available cash", "Total wealth", "Private Office"][
                page
              ]
            }
          </div>
          <button
            id="amount"
            hidden={office}
            onClick={() =>
              banking ? open("Current account") : go(page ? "Home" : "Wealth")
            }
          >
            {money(banking ? ledger(phase).cash : ledger(phase).total, hidden)}
          </button>
          <button id="label" hidden={page !== 0} onClick={() => go("Wealth")}>
            Total wealth ›
          </button>
          <small id="stamp" hidden={office}>
            {banking
              ? "Sterling · Current account · Live"
              : phase === 1
                ? "Includes " +
                  money(50000, hidden) +
                  " in transit · Investments at 14 Dec close"
                : "Cash live · Investments valued 14 Dec"}
          </small>
        </div>
        <div id="art">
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
          <Welcome
            greeting={greeting}
            enter={() => {
              if (stored("privateStart", false)) hide(true);
              setWelcome(false);
            }}
          />
        )}
        <article hidden={finance || documents}>
          <div className="office-pair">
            <button aria-label="Speak to Eleanor" id="banker" onClick={contact}>
              <canvas id="portrait" ref={portrait} width="90" height="90" />
              <span>
                <strong>Eleanor Shaw</strong>
                <small>Private banker</small>
              </span>
            </button>
            <button
              aria-label="Speak to Seni"
              onClick={() =>
                start(office && topic && topic !== actions ? topic : general)
              }
            >
              <Portrait />
              <span>
                <strong>Seni</strong>
                <small>AI assistant</small>
              </span>
            </button>
          </div>
          <button
            id="quote"
            hidden={page !== 0}
            onClick={() => {
              go("Private Office");
              setTopic(meeting);
            }}
          >
            {hidden
              ? "A private note from Eleanor"
              : meetingNote(phase, stored("booking", originalBooking()))}
          </button>
        </article>
        {banking && view === "Lending facility" ? (
          <Lending {...{ phase, hidden, open, ask }} />
        ) : banking && view === "International" ? (
          <International
            {...{ phase, hidden, open, ask, theme, paused, internationalFrom }}
          />
        ) : banking && view === "Currency accounts" ? (
          <Currencies {...{ phase, hidden, open, ask }} />
        ) : banking && paymentView ? (
          <Payments
            key={view}
            {...{ phase, hidden, theme, paused, open, ask }}
            initial={paymentView}
            initialEnding={shortcut?.ending}
            initialReceipt={shortcut?.receipt}
          />
        ) : banking &&
          [
            "Flexi Saver",
            "Credit card",
            "Debit card",
            "Credit account",
          ].includes(view) ? (
          <Products
            key={view}
            {...{ view, phase, hidden, ask, open, theme, paused }}
          />
        ) : banking && view === "overview" ? (
          <Banking {...{ phase, hidden, open, ask }} />
        ) : (
          finance && (
            <Wealth
              initialHolding={shortcut?.holding}
              key={tab}
              {...{
                phase,
                change,
                hidden,
                view,
                open,
                paused,
                theme,
                ask,
                banking,
              }}
            />
          )
        )}
        {documents ? (
          <Documents
            {...{ phase, hidden, ask }}
            initial={paperId}
            fromInbox={!!shortcut}
            back={() => setView("overview")}
          />
        ) : (
          office && (
            <Office
              key={topic}
              handoff={handoff}
              consumed={() => setHandoff("")}
              documents={(id) => open(id ? "documents:" + id : "documents")}
              {...{ phase, hidden, topic, setTopic }}
            />
          )
        )}
        <nav>
          {tabs.map((tab, i) => (
            <button
              key={tab}
              className={page === i ? "on" : ""}
              aria-current={page === i ? "page" : undefined}
              onClick={() => go(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      </main>
      {drawer && (
        <Drawer
          {...{
            name,
            rename,
            hidden,
            theme,
            paused,
            pause,
            notices,
            read,
            mark,
            muted,
            mute,
            visit,
          }}
          close={() => toggle(false)}
          choose={(i) => art.current?.select(i)}
        />
      )}
      {seni && (
        <SeniChat
          topic={seni}
          phase={phase}
          hidden={hidden}
          close={() => start("")}
          forward={(text) => {
            start("");
            setHandoff(text);
            ask(seni);
          }}
        />
      )}
    </SeniContext.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
