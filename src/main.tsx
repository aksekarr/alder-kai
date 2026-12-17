import { Recap } from "./banker/Recap";
import { guided, financeKey, clientLink, clientCue } from "./banker/guide";
import { Guide } from "./banker/Walkthrough";
import guideCss from "./banker/guide.css?inline";
import { offerTopic } from "./banker/Offer";
import { seed, type Case } from "./banker/case";
import { useLayout } from "./useLayout";
import { SeniContext, Portrait } from "./Contacts";
import { SeniChat } from "./SeniChat";
import { actions, meetingNote, originalBooking } from "./OfficeWork";
import { Documents } from "./Documents";
import { BankingRoute } from "./BankingRoute";
import { StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { stored, useStored } from "./storage";
import { ledger, money, type Phase } from "./model";
import { mountArt } from "./art/particles";
import { Wealth } from "./Wealth";
import { Office, meeting, general } from "./Office";
import { Welcome, Wordmark } from "./Brand";
import "./style.css";
import "./eclipse.css";
import { Showcase, type Example } from "./Showcase";
import { lombardSubject } from "./Lombard";

import { Drawer } from "./Drawer";
import { themes, notifications, type Link } from "./quick";
import {
  tabs,
  owner,
  decodeRoute,
  encodeRoute,
  type Tab,
  type Lens,
} from "./routes";
function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={d} />
    </svg>
  );
}
function App() {
  const [initial] = useState(() => decodeRoute(location.hash));
  const [welcome, setWelcome] = useState(!initial);
  const [tab, setTab] = useState<Tab>(initial?.tab ?? "Home");
  const [lens, setLens] = useState<Lens>(initial?.lens ?? "Holdings");
  const page = tabs.indexOf(tab);
  const banking = tab === "Banking",
    office = tab === "Private Office",
    finance = banking || tab === "Wealth";
  const [view, setView] = useState(initial?.view ?? "overview");
  const documents = office && view.startsWith("documents");
  const paperId = view.split(":")[1] || "";
  const [phase, setTransferPhase] = useStored<Phase>("phase", 0);
  const [hidden, setHidden] = useStored("hide", false);
  const [drawer, setDrawerOpen] = useState(false);
  const [shortcut, setShortcut] = useState<Link>();
  const [name, rename] = useStored("greeting", "Alexander");
  const [read, setRead] = useStored<string[]>("read", []);
  const [muted, setMuted] = useStored<string[]>("muted", []);
  const notices = tab === "Home" && !welcome ? notifications(phase, muted) : [];
  const enquiry = stored<Case>(financeKey, seed);
  const financeStage = enquiry.stage;
  const ready = !hidden && financeStage >= 6;
  const unread = !hidden && notices.some((n) => !read.includes(n.id));
  function visit(item: Link) {
    setDrawerOpen(false);
    setLens("Holdings");
    setShortcut(item);
    setTab(item.view.startsWith("documents") ? "Private Office" : item.group);
    setView(item.view);
    setTopic(item.topic ?? "");
    if (item.view === "International") setInternationalFrom("overview");
  }
  const [theme, setTheme] = useStored<number>("theme", 1);
  const [seni, setSeni] = useState("");
  const [sample, setSample] = useState(false);
  function openSeni(subject: string) {
    setSample(false);
    setSeni(subject);
  }
  function explore(example: Example) {
    openSeni("");
    if (welcome && stored("privateStart", false)) setHidden(true);
    setWelcome(false);
    go("Wealth");
    if (example === "Family Atlas") setLens(example);
    else if (example === "Seni") {
      setView("Lombard lending");
      setSample(true);
      setSeni(lombardSubject);
    } else setView(example);
  }
  const [handoff, setHandoff] = useState("");
  const [topic, setTopic] = useState("");
  const [paused, pause] = useStored(
    "pause",
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  // URLs identify public screens only. Keep personal topics, payees and drafts out of the URL.
  const trail = useRef(
    new Map<
      string,
      {
        topic: string;
        seni: string;
        sample: boolean;
        shortcut?: Link;
        view: string;
        lens: Lens;
        internationalFrom: string;
      }
    >(),
  );
  const restoring = useRef(false);
  const previousRoute = useRef<string>();
  const position = useRef(0);
  const [session] = useState(() => String(Date.now()));
  const [restored, recordRestore] = useState(0);
  useLayout(() => {
    function restore() {
      const route = decodeRoute(location.hash);
      const saved = trail.current.get(history.state?.ak);
      restoring.current = true;
      recordRestore((n) => n + 1);
      setWelcome(!route);
      setTab(route?.tab ?? "Home");
      setView(saved?.view ?? route?.view ?? "overview");
      setLens(saved?.lens ?? route?.lens ?? "Holdings");
      setTopic(saved?.topic ?? "");
      setShortcut(saved?.shortcut);
      setInternationalFrom(saved?.internationalFrom ?? "Currency accounts");
      setDrawerOpen(false);
      setSeni(saved?.seni ?? "");
      setSample(saved?.sample ?? false);
      setHandoff("");
    }
    window.addEventListener("popstate", restore);
    if (initial && stored("privateStart", false)) setHidden(true);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  useLayout(() => {
    const hash = welcome ? "" : encodeRoute(tab, view, lens);
    const routeKey = JSON.stringify([
      hash,
      topic,
      shortcut,
      view,
      lens,
      seni,
      sample,
    ]);
    if (restoring.current) {
      previousRoute.current = routeKey;
      restoring.current = false;
      return;
    }
    if (previousRoute.current === routeKey) return;
    previousRoute.current = routeKey;
    const id = session + "-" + ++position.current;
    trail.current.set(id, {
      topic,
      shortcut,
      view,
      lens,
      internationalFrom,
      seni,
      sample,
    });
    if (trail.current.size > 128)
      trail.current.delete(trail.current.keys().next().value!);
    const url = location.href.split("#")[0] + hash;
    if (position.current === 1) history.replaceState({ ak: id }, "", url);
    else history.pushState({ ak: id }, "", url);
  }, [tab, view, lens, topic, welcome, shortcut, restored, seni, sample]);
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
    setShortcut(undefined);
    setView("overview");
    setLens("Holdings");
    setTopic("");
    setTab(destination);
  }
  const [internationalFrom, setInternationalFrom] =
    useState("Currency accounts");
  function open(next: string) {
    setShortcut(undefined);
    if (next === "International") setInternationalFrom(view);
    setTab(owner(next, tab));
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
  useLayout(() => {
    document.body.style.setProperty(
      "--a",
      ["#9cdaff", "#ffd198", "#e5baff"][theme],
    );
    document.body.style.setProperty(
      "--t",
      ["#11284a", "#362034", "#331948"][theme],
    );
    art.current?.select(theme);
  }, [theme]);
  // Keep one WebGL canvas alive as the sculpture moves between the hero
  // and the scrolling detail header. React owns the slots, the engine owns the canvas.
  useLayout(() => {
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
  }, [sky, tab, view, topic, hidden, theme, shortcut, welcome]);
  useLayout(() => {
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
  useLayout(() => {
    art.current?.update(paused || !!seni || drawer, page);
  }, [paused, page, view, topic, hidden, seni, drawer]);
  return (
    <SeniContext.Provider value={{ start: openSeni, paused, theme }}>
      {guided && (
        <>
          <style>{guideCss}</style>
          <Guide
            phone
            paused={paused}
            cue={clientCue(enquiry, topic === offerTopic)}
            recovery={
              hidden ? "Use the eye to reveal the demo balances." : undefined
            }
            resume={
              hidden ||
              financeStage === 7 ||
              (!welcome &&
                (financeStage >= 6
                  ? page === 0 || (office && topic === offerTopic)
                  : office && !topic && !documents))
                ? undefined
                : () => (location.href = clientLink(financeStage >= 6))
            }
          />
        </>
      )}
      <main
        data-chat={seni ? "seni" : undefined}
        ref={root}
        className={
          (paused ? "still " : "") +
          (welcome
            ? "arrival"
            : page
              ? "inner" +
                (documents ||
                (office && topic) ||
                (finance && view !== "overview")
                  ? " detail"
                  : "")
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
              onClick={() => setDrawerOpen(true)}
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
            onClick={() => setHidden(!hidden)}
          >
            <Icon
              d={
                "M1 12Q12 -3 23 12Q12 27 1 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0" +
                (hidden ? "M2 2L22 22" : "")
              }
            />
          </button>
        </header>
        {!welcome && view === "overview" && (!office || !topic || hidden) && (
          <h1 className="visually-hidden">{tab}</h1>
        )}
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
            <button
              className="home-motion"
              aria-label={paused ? "Play motion" : "Pause motion"}
              onClick={() => pause(!paused)}
            >
              <Icon d={paused ? "M8 5L19 12L8 19Z" : "M9 6V18M15 6V18"} />
            </button>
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
              if (stored("privateStart", false)) setHidden(true);
              setWelcome(false);
            }}
          />
        )}
        <article hidden={finance || documents || (office && !!topic)}>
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
                openSeni(office && topic && topic !== actions ? topic : general)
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
            data-cue="offer"
            hidden={page !== 0}
            onClick={() => {
              go("Private Office");
              setTopic(ready ? offerTopic : meeting);
            }}
          >
            {hidden ? (
              "A private note from Eleanor"
            ) : ready ? (
              <span className="offerNotice">
                {financeStage === 7
                  ? "Lending offer accepted"
                  : "Your lending offer is ready"}{" "}
                <span>
                  {financeStage === 7
                    ? "Awaiting documents · View progress ›"
                    : "Review offer ›"}
                </span>
              </span>
            ) : (
              meetingNote(phase, stored("booking", originalBooking()))
            )}
          </button>
        </article>
        {banking || (tab === "Wealth" && view === "move") ? (
          <BankingRoute
            {...{
              phase,
              hidden,
              theme,
              paused,
              open,
              ask,
              view,
              shortcut,
              internationalFrom,
            }}
            change={setTransferPhase}
            back={tab}
          />
        ) : (
          tab === "Wealth" && (
            <Wealth
              lens={lens}
              setLens={setLens}
              initialHolding={shortcut?.holding}
              {...{ phase, hidden, view, open, paused, theme, ask }}
            />
          )
        )}
        {documents ? (
          <Documents
            key={paperId}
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
        {seni && (
          <SeniChat
            key={JSON.stringify([seni, sample])}
            topic={seni}
            example={sample}
            phase={phase}
            hidden={hidden}
            close={() => history.back()}
            card={(view) => {
              openSeni("");
              go("Banking");
              setView(view);
            }}
            forward={(text) => {
              openSeni("");
              setHandoff(text);
              ask(seni);
            }}
          />
        )}
      </main>
      <Showcase
        still={paused}
        theme={theme}
        explore={guided ? undefined : explore}
        active={
          welcome || tab !== "Wealth"
            ? ""
            : sample
              ? "Seni"
              : view === "overview"
                ? lens
                : view
        }
      />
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
            mark: setRead,
            muted,
            mute: setMuted,
            visit,
          }}
          close={() => setDrawerOpen(false)}
          choose={(i) => art.current?.select(i)}
        />
      )}
    </SeniContext.Provider>
  );
}
import { Desk } from "./banker/desk";
import deskCss from "./banker/desk.css?inline";
const mount = document.getElementById("root")!;
if (new URLSearchParams(location.search).has("recap")) {
  createRoot(mount).render(<Recap />);
} else if (new URLSearchParams(location.search).has("banker")) {
  document.body.classList.add("banker");
  document.title = "Alder Kai · Eleanor’s desk";
  const shadow = mount.attachShadow({ mode: "open" });
  createRoot(shadow).render(
    <>
      <style>{deskCss + guideCss}</style>
      <Desk />
    </>,
  );
} else
  createRoot(mount).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
