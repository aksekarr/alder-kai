import { Credit } from "../Credit";
import { guided, clientLink, type Cue } from "./guide";
import { Guide, GuideStart } from "./Walkthrough";
import { useState, useRef, useEffect } from "react";
import { useCase } from "./useCase";
import { Assessment } from "./Finance";
import {
  reviewDays,
  reviewTime,
  flows,
  netFlows,
  timing,
  seed,
  stages,
} from "./case";
import { stored, save as persist } from "../storage";
import { ledger, type Phase } from "../model";

import { Wordmark } from "../Brand";
import { gbp } from "../model";
import { Sky } from "./sky";
import {
  type Entry,
  people,
  positions,
  total,
  modes,
  pages,
  glyphs,
  initial,
  evidence,
  gap,
} from "./book";

function Icon({ i }: { i: number }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      <path d={glyphs[i]} />
    </svg>
  );
}
function Avatar({ p }: { p: number }) {
  return (
    <span className={"avatar a" + p}>
      {people[p][0].split(" ").map((x) => x[0])}
    </span>
  );
}
const name = (p: number) => people[p][0];
const closed = (e: Entry) =>
  ["Done", "Sent", "Reviewed", "Closed", "Accepted", "Draft"].includes(e.state);
const actions = [
  "Private note",
  "Meeting",
  "Task",
  "Message",
  "",
  "Request",
  "Commitment",
  "",
  "",
  "Refer to Lending",
  "Ask for details",
  "Client update",
];
export function Desk({ studio = false }: { studio?: boolean }) {
  const { c, commit, error } = useCase();
  const tour = guided && !studio;
  const [review, show] = useState(tour && c.stage > 1);
  const [checked, setChecked] = useState(false);
  const [reset, confirm] = useState(false);
  const [work, choose] = useState(-1);
  const cashbook = ledger(stored<Phase>("phase", 0));
  const holdings = studio
    ? positions
    : [cashbook.accounts, ...positions.slice(1)];
  const net = (p: number) =>
    p === 0 && !studio ? gbp(cashbook.total) : total(p);
  const managed = holdings.map(
    (items, i) =>
      items.find(
        (x) =>
          x[0] === (i === 0 ? "Investment portfolio" : "Managed portfolio"),
      )![1],
  );
  const loans = holdings.map((items) =>
    items.reduce(
      (sum, [key, n]) =>
        sum +
        (["Lombard lending", "Lending facility", "Borrowing"].includes(key)
          ? -n
          : 0),
      0,
    ),
  );
  const [base, R] = useState<Entry[]>(() =>
    studio
      ? initial
      : stored("desk.entries.v2", initial).map((r) =>
          r.kind === 8 && r.p >= 4 && r.title === "Annual review"
            ? { ...r, date: reviewDays[r.p - 4] + " Feb" }
            : r,
        ),
  );
  useEffect(() => {
    if (!studio && base !== initial) {
      if (!persist("desk.entries.v2", base)) {
        N("Desk changes could not be saved.");
      }
    }
  }, [base, studio]);
  const rows = studio
    ? base
    : base.map((r) =>
        r.id === 0
          ? {
              ...r,
              state: c.awaitingDate ? "Awaiting client" : stages[c.stage],
              detail: c.message,
            }
          : r,
      );
  if (!studio && c.stage >= 4)
    rows.splice(1, 0, {
      id: -2,
      p: 0,
      kind: 6,
      title: "Update on property finance",
      date: "17 Dec",
      detail: c.ack,
      state: c.stage >= 6 || c.update ? "Done" : "Open",
    });
  if (!studio && c.stage >= 2)
    rows.push({
      id: -3,
      p: 0,
      kind: 3,
      title: "Property finance",
      date: "15 Dec",
      detail: c.reply || c.question,
      state: c.reply ? "Read" : "Sent",
    });

  const [mode, M] = useState(0),
    [pause, P] = useState(
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [hide, H] = useState(false);
  const [page, G] = useState(0),
    [client, C] = useState(-1),
    [tab, T] = useState(0),
    [query, Q] = useState(""),
    [filter, F] = useState(-1);
  const [day, Y] = useState(0),
    [due, U] = useState(0),
    [notice, N] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => N(""), 3600);
    return () => clearTimeout(timer);
  }, [notice]);
  const [sel, S] = useState(-1),
    [form, A] = useState(-1),
    [person, B] = useState(0),
    [draft, D] = useState(""),
    [title, L] = useState(""),
    [when, W] = useState(""),
    [ack, K] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const item = rows.find((r) => r.id === sel);
  const showing = !!item || form >= 0;
  useEffect(() => {
    const d = dialog.current!;
    if (showing) {
      d.showModal();
      d.scrollTo(0, 0);
    } else d.close();
  }, [showing]);
  function close() {
    S(-1);
    A(-1);
  }
  function go(i: number, p = -1) {
    close();
    show(false);
    choose(-1);
    G(i);
    C(p);
    T(0);
    Q("");
    F(-1);
    Y(i === 1 ? -1 : 0);
    window.scrollTo(0, 0);
  }
  function profile(p: number) {
    go(4, p);
  }
  function open(r: Entry) {
    if (!studio && r.id <= 0) {
      close();
      Q("");
      show(true);
      window.scrollTo(0, 0);
      return;
    }
    S(r.id);
    if (r.state === "Unread") update(r, "Read");
    dialog.current?.scrollTo(0, 0);
  }
  function update(r: Entry, state: string) {
    R((old) => old.map((x) => (x.id === r.id ? { ...x, state } : x)));
  }
  function edit(k: number, p = client < 0 ? 0 : client) {
    dialog.current?.scrollTo(0, 0);
    A(k);
    B(p);
    L(item?.title || "");
    W("");
    U(page === 1 && day > 0 ? day : 0);
    K(
      "I’ve passed your enquiry to our lending team. I’ll update you by Thursday 17 December, even if their review is still underway.",
    );
    D(
      k === 9
        ? "Please review an additional £350,000 for a property purchase. The existing facility has £250,000 available. Please confirm the information needed to assess a £100,000 increase. Timing and repayment source remain unconfirmed."
        : k === 10
          ? "Could you confirm the target purchase date, property details and how you plan to repay the borrowing?"
          : k === 11
            ? "Lending is still reviewing your enquiry. I’ll be in touch as soon as I hear back."
            : "",
    );
  }
  function save() {
    const added: Entry[] = [];
    function add(
      kind: number,
      t: string,
      detail: string,
      state: string,
      date = "09:00",
    ) {
      added.push({
        id: base.length + added.length,
        p: person,
        kind,
        title: t,
        date,
        detail,
        state,
      });
    }
    if (form === 9) {
      add(0, "Referral to Lending", draft, "Private");
      add(3, "Property finance", ack, "Sent");
      add(6, "Update on property finance", ack, "Open", "17 Dec");
      update(item!, "With Lending");
    } else if (form === 10) {
      add(3, "Property finance", draft, "Sent");
      update(item!, "Awaiting client");
    } else if (form === 11) {
      add(3, "Property finance", draft, "Sent");
      update(item!, "Done");
    } else
      add(
        form,
        title,
        draft,
        form === 6 && due === 0
          ? "Due today"
          : ["Private", "Scheduled", "Open", "Sent", "", "New", "Open"][form],
        when && due ? 15 + due + " Dec · " + when : when || "09:00",
      );
    N(
      form === 9
        ? "With Lending · Update due 17 Dec"
        : form === 3 || form > 9
          ? "Message sent to " + name(person)
          : actions[form] + " saved for " + name(person),
    );
    R((old) => [...added, ...old]);
    close();
    if (page === 1 && form === 1) Y(-1);
    if (client < 0 && page === 0 && form < 9)
      go(
        form === 0 ? 4 : !studio && [5, 6].includes(form) ? 2 : form,
        form === 0 ? person : -1,
      );
  }
  const list = (k: number) => rows.filter((x) => x.kind === k);
  const active = (k: number) => list(k).filter((x) => !closed(x));
  const kyc = active(8).find((r) => r.p === 1);
  const priority = rows.filter(
    (x) => ([2, 5, 6].includes(x.kind) || (!studio && x === kyc)) && !closed(x),
  );
  if (!studio && kyc) {
    priority.splice(priority.indexOf(kyc), 1);
    priority.splice(1, 0, kyc);
  }
  const openCase = () => open(rows.find((x) => x.id === 0)!);
  const sum = (values: number[]) => gbp(values.reduce((a, b) => a + b, 0));
  const byReview = (a: Entry, b: Entry) =>
    reviewTime(a.date) - reviewTime(b.date);
  const reviewList = active(8).sort(byReview);
  const borrowers = loans
    .map((amount, p) => ({ p, amount }))
    .filter((x) => x.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const info = timing(c);
  const metrics = (
    <div className="metrics">
      {[
        [
          "Assets under management",
          sum(managed),
          "Managed portfolios · 14 Dec close + live cash",
        ],
        ["Net new money", "+" + gbp(netFlows), "Year to date · External flows"],
        ["Lending drawn", sum(loans), borrowers.length + " borrowers · 09:00"],
        [
          "Reviews due",
          String(active(8).filter((x) => x.date.includes("Dec")).length),
          "By 31 December",
        ],
      ].map(([k, v, d], i) => (
        <button
          key={k}
          onClick={() => {
            go([4, 10, 9, 8][i]);
            if (i === 3) choose(8);
            if (i === 0) choose(4);
          }}
        >
          <small>{k}</small>
          <strong>{v}</strong>
          <small>{d}</small>
        </button>
      ))}
    </div>
  );

  const meetings = active(1)
    .filter((x) => /^\d\d:\d\d$/.test(x.date))
    .sort((a, b) => a.date.localeCompare(b.date));
  const nav = (i: number) => {
    const n =
      i === 3
        ? list(i).filter((x) => x.state === "Unread").length
        : i === 5
          ? active(i).length
          : 0;
    return (
      <button
        key={i}
        aria-current={page === i && !query && !review}
        onClick={() => go(i)}
      >
        <Icon i={i} />
        {titleFor(i)}
        {n > 0 && <b>{n}</b>}
      </button>
    );
  };
  function record(r: Entry, schedule = false) {
    return (
      <button
        key={r.id}
        className={"record " + (schedule ? "appointment" : "")}
        data-cue={
          r.id === 0 ? (client === 0 ? "profile" : "request") : undefined
        }
        onClick={() =>
          tour && r.id === 0 && c.stage === 1 && page === 0
            ? profile(0)
            : open(r)
        }
      >
        {schedule ? <time>{r.date}</time> : <Avatar p={r.p} />}
        <span className="subject">
          <strong>
            {r.id === 0 && !studio
              ? "Property finance · £350,000"
              : r === kyc && !studio
                ? "Proof of address outstanding"
                : r.title}
          </strong>
          <small>
            {name(r.p)}
            {schedule
              ? " · " + r.state
              : page === 0 && !query
                ? " · " + (actions[r.kind] || "Review")
                : ""}
          </small>
        </span>
        {!schedule && (
          <>
            <span
              className={
                "status " +
                (["New", "Due today", "Unread"].includes(r.state) ? "hot" : "")
              }
            >
              {r === kyc && !studio ? "Due Friday" : r.state}
            </span>
            <time>{r.date}</time>
          </>
        )}
        <span className="chev">›</span>
      </button>
    );
  }
  function personRow(p: number) {
    return (
      <button key={p} className="record" onClick={() => profile(p)}>
        <Avatar p={p} />
        <span className="subject">
          <strong>{name(p)}</strong>
          <small>{people[p][1]}</small>
        </span>
        {!studio && (
          <span className="value">
            {gbp(managed[p])}
            <small>Managed</small>
          </span>
        )}
        <span className="value">
          {net(p)}
          {!studio && <small>Net wealth</small>}
        </span>
        <span className="chev">›</span>
      </button>
    );
  }
  const section = (title: string, i: number) => (
    <div className="section">
      <h2>{title}</h2>
      <button onClick={() => go(i)}>
        View all <Icon i={12} />
      </button>
    </div>
  );
  const find = (s: string) =>
    s.toLowerCase().includes(query.trim().toLowerCase());
  const matches = rows.filter((x) =>
    find([x.title, x.detail, name(x.p), pages[x.kind]].join(" ")),
  );
  const clients = people
    .map((_, i) => i)
    .filter((p) => find(people[p].join(" ")));
  const selected = client >= 0 ? rows.filter((x) => x.p === client) : [];
  const upcoming = active(6).filter((x) => x.state === "Due today");
  const focus = active(5).filter((x) => x.state === "New");
  const titleFor = (i: number) =>
    studio
      ? pages[i]
      : (
          {
            2: "Work",
            4: "Client book",
            8: "Reviews & KYC",
            9: "Lending",
            10: "Net new money",
          } as Record<number, string>
        )[i] || pages[i];
  const cue: Cue = c.awaitingDate
    ? "sale"
    : c.stage === 1
      ? review
        ? "ask"
        : client === 0
          ? "profile"
          : "request"
      : c.stage === 2
        ? "switch"
        : c.stage === 3
          ? c.settlement
            ? "reviewedDate"
            : checked || !timing(c)
              ? "refer"
              : "timing"
          : c.stage === 4
            ? "credit"
            : c.stage === 5
              ? "release"
              : c.stage === 6
                ? "phone"
                : "done";
  const onPath =
    !query &&
    (review ||
      (c.stage === 1 &&
        ((page === 0 && [-1, 5].includes(filter)) ||
          (client === 0 && tab === 0))));
  const heading = client >= 0 ? name(client) : titleFor(page);
  const diaryDay = (x: Entry) =>
    x.date.includes("Dec") ? parseInt(x.date) - 15 : 0;
  const dateLabel = (d: number) =>
    ["Tue", "Wed", "Thu", "Fri"][d] + " " + (15 + d) + " Dec";
  const view =
    page === 1
      ? list(1)
          .filter((x) => day === -1 || diaryDay(x) === day)
          .sort(
            (a, b) => diaryDay(a) - diaryDay(b) || a.date.localeCompare(b.date),
          )
      : page === 2 && !studio
        ? rows.filter(
            (r) => [2, 5, 6].includes(r.kind) && (work < 0 || work === r.kind),
          )
        : page === 8
          ? work === 8
            ? reviewList.filter((x) => x.date.includes("Dec"))
            : list(8).sort(byReview)
          : list(page);
  const visible = view.filter((x) => filter < 0 || x.p === filter);
  return (
    <div
      data-paused={pause}
      className={
        "desk " + (studio ? "" : "live ") + "m" + mode + (hide ? " hidden" : "")
      }
    >
      <div className="studio">
        {!studio && <Credit />}
        {studio ? (
          <span>Banker studio</span>
        ) : (
          <>
            {!tour && <GuideStart />}
            <a href={clientLink(c.stage >= 6 && tour)}>Client experience</a>
            <b>Relationship Manager View</b>
          </>
        )}
        {studio &&
          modes.map((s, i) => (
            <button key={s} aria-pressed={i === mode} onClick={() => M(i)}>
              {s}
            </button>
          ))}
        <button onClick={() => P(!pause)}>
          {pause ? "Play" : "Pause"} motion
        </button>
      </div>
      {tour && (
        <Guide
          cue={cue}
          paused={pause}
          recovery={hide ? "Reveal the desk to continue." : undefined}
          resume={
            hide || onPath
              ? undefined
              : () => {
                  go(0);
                  if (c.stage > 1) show(true);
                }
          }
        />
      )}
      <div className="shell">
        <aside>
          <div className="logo">
            <Wordmark small />
            <small>Private banking</small>
          </div>
          <nav>
            <label>Workspace</label>
            {[0, 1, 2, 3].map(nav)}
            {studio ? (
              <>
                <label>Client book</label>
                {[4, 5, 6, 7, 8].map(nav)}
              </>
            ) : (
              <>
                <label>Relationships</label>
                {nav(4)}
                <button
                  aria-current={review || page === 9}
                  onClick={() => {
                    go(9);
                  }}
                >
                  <Icon i={5} />
                  Lending
                </button>
                <label>Governance</label>
                {nav(8)}
                {nav(7)}
              </>
            )}
          </nav>
          <div className="pinned">
            <label>Pinned clients</label>
            {[0, 1].map((p) => (
              <button key={p} onClick={() => profile(p)}>
                <Avatar p={p} />
                {name(p)}
              </button>
            ))}
          </div>
          {!studio && !tour && !hide && (
            <div className="restart">
              {reset ? (
                <>
                  <small>Clear this enquiry and start on the phone?</small>
                  <button
                    onClick={() => {
                      if (commit({ ...seed, stage: 0 }))
                        location.href = "?client#/private-office";
                    }}
                  >
                    Start again
                  </button>
                  <button onClick={() => confirm(false)}>Cancel</button>
                </>
              ) : (
                <button onClick={() => confirm(true)}>↺ Restart enquiry</button>
              )}
              {error}
            </div>
          )}
          <div className="user">
            <span className="avatar">ES</span>
            <span>
              Eleanor Shaw<small>Private banker</small>
            </span>
          </div>
        </aside>
        <main>
          <header>
            <div className="search">
              <Icon i={9} />
              <input
                type="search"
                placeholder="Search clients, requests and notes"
                aria-label="Search desk"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
            </div>
            <span className="date">
              Tue 15 Dec 2026 <em>·</em> 09:00 GMT
            </span>
            <button
              title={hide ? "Reveal desk" : "Privacy screen"}
              aria-label="Toggle privacy"
              onClick={() => H(!hide)}
            >
              <Icon i={10} />
            </button>
            <button className="new" disabled={hide} onClick={() => edit(0)}>
              <Icon i={11} />
              New
            </button>
          </header>
          {hide && (
            <button className="unlock" onClick={() => H(false)}>
              Reveal desk
            </button>
          )}
          <article hidden={hide} {...(hide ? { "aria-hidden": true } : {})}>
            {query ? (
              <>
                <h1>Search results</h1>
                {clients.map(personRow)}
                {matches.map((x) => record(x))}
                {!clients.length && !matches.length && (
                  <p>No matching records.</p>
                )}
              </>
            ) : review ? (
              <Assessment
                reviewReferral={
                  tour && cue === "timing" ? () => setChecked(true) : undefined
                }
                back={() => show(false)}
                profile={() => profile(0)}
              />
            ) : page === 9 ? (
              <>
                <div className="heading">
                  <h1>Lending</h1>
                  <h2>
                    {sum(loans)}
                    <small>Drawn · {borrowers.length} clients</small>
                  </h2>
                </div>
                <label>
                  Property finance ·{" "}
                  {c.awaitingDate ? "Awaiting client" : stages[c.stage]}
                </label>
                <button className="record" onClick={openCase}>
                  <Avatar p={0} />
                  <span className="subject">
                    Alexander Ashford
                    <small>Additional borrowing · £350,000</small>
                  </span>
                  <span className="link">View case ›</span>
                </button>
                <h3 className="subhead">Outstanding balances</h3>
                {borrowers.map(({ p, amount }) => (
                  <button
                    className="record"
                    key={p}
                    onClick={() => {
                      profile(p);
                      T(1);
                    }}
                  >
                    <Avatar p={p} />
                    <span className="subject">
                      {name(p)}
                      <small>
                        {holdings[p]
                          .filter(([k, n]) => n < 0 && k !== "Credit card")
                          .map(([k, n]) =>
                            p === 0
                              ? k + " " + gbp(-n)
                              : "Outstanding borrowing",
                          )
                          .join(" · ")}
                      </small>
                    </span>
                    {gbp(amount)} <span className="chev">›</span>
                  </button>
                ))}
              </>
            ) : page === 10 ? (
              <>
                <button className="back" onClick={() => go(0)}>
                  ‹ Today
                </button>
                <h1>Net new money</h1>
                <label>External flows · 1 Jan – 15 Dec 2026</label>
                {flows.map((f) => (
                  <div key={f.label} className="record">
                    <span className="subject">{f.label}</span>
                    {gbp(f.amount)}
                  </div>
                ))}
                <div className="heading">
                  <h3>Year to date</h3>
                  <h2>+{gbp(netFlows)}</h2>
                </div>
                <p>Excludes market movements and transfers within Alder Kai.</p>
              </>
            ) : page === 0 ? (
              <>
                <div className="hero">
                  <Sky mode={mode} paused={pause} />
                  <div className="intro">
                    <label>Tuesday, 15 December</label>
                    <h1>Good morning, Eleanor.</h1>
                    <div className="counts">
                      {[
                        [meetings.length, "meeting", 1],
                        [focus.length, "new request", 5],
                        [upcoming.length, "commitment", 6],
                      ].map(([n, s, i]) => (
                        <button
                          key={s}
                          onClick={() => {
                            if (!studio && i !== 1) {
                              go(2);
                              choose(Number(i));
                            } else go(Number(i));
                          }}
                        >
                          {n} {s}
                          {n === 1 ? "" : "s"}
                          {i === 6 ? " due today" : ""}
                        </button>
                      ))}
                    </div>
                  </div>
                  {(!studio || mode === 2) && (
                    <div className="hours">
                      {meetings.map((r) => {
                        const [hour, min] = r.date.split(":").map(Number);
                        return (
                          hour <= 19 && (
                            <button
                              className="marker"
                              key={r.id}
                              title={r.date + " · " + r.title}
                              aria-label={r.date + " · " + r.title}
                              onClick={() => open(r)}
                              style={{
                                left: ((hour + min / 60 - 8) / 12) * 100 + "%",
                              }}
                            />
                          )
                        );
                      })}
                      {Array.from({ length: 13 }, (_, i) => (
                        <span key={i}>{String(i + 8).padStart(2, "0")}</span>
                      ))}
                    </div>
                  )}
                </div>
                {!studio && (
                  <>
                    {metrics}
                    <div className="briefing">
                      <label>✦ &nbsp; Seni · Morning brief</label>
                      <button onClick={openCase}>
                        {
                          [
                            "Start Alexander’s enquiry in the client experience.",
                            "Alexander has £450,000 of collateral headroom but only £250,000 available under his limit. His request needs a £100,000 increase.",
                            "The gilt matures after the earliest possible capital call. Check completion timing when Alexander replies.",
                            c.awaitingDate
                              ? "Alexander has been asked when the proceeds will clear."
                              : c.settlement
                                ? "Alexander has supplied a date for the proceeds. Check it against repayment."
                                : "Check whether Alexander’s sale proceeds will clear before repayment falls due.",
                            "Lending is reviewing Alexander’s request.",
                            "Credit has responded. Review the conditions before releasing the offer.",
                            "Alexander’s offer is awaiting acceptance.",
                            "Alexander accepted. Arrange for the documents to be sent for signature.",
                          ][c.stage]
                        }{" "}
                        ›
                      </button>
                      {info && (
                        <button onClick={openCase}>{info.insight} ›</button>
                      )}
                    </div>
                  </>
                )}
                <div className="columns">
                  <div className="queue">
                    <div className="section">
                      <h2>{studio ? "Priority work" : "Needs attention"}</h2>
                      <small>
                        {
                          priority.filter(
                            (x) => filter < 0 || x.kind === filter,
                          ).length
                        }{" "}
                        open
                      </small>
                    </div>
                    <div className="filters">
                      {(studio
                        ? ["All", "Requests", "Tasks", "Commitments"]
                        : ["All", "Requests", "Tasks", "Commitments", "Reviews"]
                      ).map((s, i) => (
                        <button
                          key={s}
                          aria-pressed={filter === [-1, 5, 2, 6, 8][i]}
                          onClick={() => F([-1, 5, 2, 6, 8][i])}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    {priority
                      .filter((x) => filter < 0 || x.kind === filter)
                      .map((x) => record(x))}
                    {!priority.some((x) => filter < 0 || x.kind === filter) && (
                      <p>All clear.</p>
                    )}
                  </div>
                  <div className="diary">
                    {section("Today’s agenda", 1)}
                    {meetings.map((x) => record(x, true))}
                    <button className="add" onClick={() => edit(1)}>
                      <Icon i={11} />
                      Add meeting
                    </button>
                  </div>
                  <div className="inbox">
                    {section("Recent messages", 3)}
                    {list(3)
                      .slice(0, 3)
                      .map((x) => record(x))}
                  </div>
                  <div className="reviews">
                    {section(
                      kyc && !studio
                        ? "Other upcoming reviews"
                        : "Upcoming reviews",
                      8,
                    )}
                    {reviewList
                      .filter((r) => studio || r !== kyc)
                      .slice(0, 3)
                      .map((x) => record(x))}
                  </div>
                </div>
              </>
            ) : (
              <>
                {client >= 0 && (
                  <button className="back" onClick={() => go(4)}>
                    ‹ Relationships
                  </button>
                )}
                <div className="heading">
                  <h1>{heading}</h1>
                  {client >= 0 ? (
                    <h2>
                      {net(client)}
                      {!studio && <small>Net wealth</small>}
                    </h2>
                  ) : (
                    page !== 4 && (
                      <select
                        aria-label="Filter by client"
                        value={filter}
                        onChange={(e) => F(+e.target.value)}
                      >
                        <option value={-1}>All clients</option>
                        {people.map((x, i) => (
                          <option key={i} value={i}>
                            {x[0]}
                          </option>
                        ))}
                      </select>
                    )
                  )}
                </div>
                {client >= 0 ? (
                  <>
                    <p>{people[client][1]}</p>
                    {!studio && (
                      <div className="metrics">
                        {[
                          ["Managed portfolio", gbp(managed[client])],
                          ["Lending drawn", gbp(loans[client])],
                          [
                            "Risk profile",
                            ["Balanced", "Cautious", "Growth", "Balanced"][
                              client % 4
                            ],
                          ],
                          [
                            "Identity checks",
                            client === 1 && kyc
                              ? "Proof outstanding"
                              : "Current",
                          ],
                        ].map(([k, v]) => (
                          <div key={k}>
                            <small>{k}</small>
                            <strong>{v}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="filters">
                      {[
                        "Overview",
                        "Financial position",
                        "History",
                        "Documents",
                        "Open work",
                      ].map((s, i) => (
                        <button
                          key={i}
                          aria-pressed={tab === i}
                          onClick={() => T(i)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    {tab === 0 ? (
                      <div className="profile">
                        <div>
                          {!studio && (
                            <>
                              <small>Last conversation · 14 Dec</small>
                              <p>{people[client][5]}</p>
                            </>
                          )}
                          <label>Current priority</label>
                          <h2>{people[client][2]}</h2>
                          <p>{people[client][3]}</p>
                          <button
                            className="new"
                            onClick={() => edit(0, client)}
                          >
                            Log interaction
                          </button>
                        </div>
                        <div>
                          {selected
                            .filter(
                              (x) =>
                                [1, 5, 6, 8].includes(x.kind) && !closed(x),
                            )
                            .map((x) => record(x))}
                        </div>
                      </div>
                    ) : tab === 1 ? (
                      holdings[client].map(([s, n, d]) => (
                        <div className="record" key={s}>
                          <span className="subject">
                            {s}
                            <small>{d}</small>
                          </span>
                          {gbp(n)}
                        </div>
                      ))
                    ) : (
                      selected
                        .filter((x) =>
                          tab === 2
                            ? [0, 3, 5].includes(x.kind)
                            : tab === 3
                              ? x.kind === 7
                              : [1, 2, 5, 6, 8].includes(x.kind) && !closed(x),
                        )
                        .map((x) => record(x))
                    )}
                  </>
                ) : page === 4 ? (
                  <>
                    {!studio && metrics}
                    {people
                      .map((_, i) => i)
                      .sort((a, b) =>
                        work === 4 ? managed[b] - managed[a] : a - b,
                      )
                      .map(personRow)}
                  </>
                ) : (
                  <>
                    {page === 2 && !studio && (
                      <div className="filters">
                        {["All", "Requests", "Tasks", "Commitments"].map(
                          (s, i) => (
                            <button
                              key={s}
                              aria-pressed={work === [-1, 5, 2, 6][i]}
                              onClick={() => choose([-1, 5, 2, 6][i])}
                            >
                              {s}
                            </button>
                          ),
                        )}
                      </div>
                    )}
                    {page === 8 && !studio && (
                      <div className="filters">
                        <button
                          aria-pressed={work !== 8}
                          onClick={() => choose(-1)}
                        >
                          All reviews
                        </button>
                        <button
                          aria-pressed={work === 8}
                          onClick={() => choose(8)}
                        >
                          Due in December
                        </button>
                      </div>
                    )}
                    {page === 1 && (
                      <div className="filters">
                        {[-1, 0, 1, 2, 3].map((d) => (
                          <button
                            key={d}
                            aria-pressed={day === d}
                            onClick={() => Y(d)}
                          >
                            {d === -1 ? "This week" : dateLabel(d)}
                          </button>
                        ))}
                      </div>
                    )}
                    {page === 1 && !studio && day === -1 ? (
                      <div className="week">
                        {[0, 1, 2, 3].map((d) => (
                          <div key={d}>
                            <label>{dateLabel(d)}</label>
                            {visible
                              .filter((x) => diaryDay(x) === d)
                              .map((x) => (
                                <button key={x.id} onClick={() => open(x)}>
                                  <time>{x.date.slice(-5)}</time>
                                  <strong>{x.title}</strong>
                                  <small>
                                    {name(x.p)} · {x.state}
                                  </small>
                                </button>
                              ))}
                            {!visible.some((x) => diaryDay(x) === d) && (
                              <small>No meetings</small>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      visible.map((x) => record(x))
                    )}
                    {!visible.length && <p>No records for this client.</p>}
                    {actions[page] && (
                      <button
                        className="add"
                        onClick={() => edit(page, Math.max(0, filter))}
                      >
                        <Icon i={11} />
                        New {actions[page].toLowerCase()}
                      </button>
                    )}
                  </>
                )}
              </>
            )}
          </article>
        </main>
      </div>
      <div role="status" className="notice">
        {!hide && notice}
      </div>
      <dialog
        ref={dialog}
        onCancel={close}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <section>
          <div className="section">
            <label>
              {form >= 0
                ? actions[form]
                : item && ["Interaction", ...pages.slice(1)][item.kind]}
            </label>
            <button aria-label="Close" onClick={close}>
              ×
            </button>
          </div>
          {form >= 0 ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              {form < 9 ? (
                <>
                  <select
                    aria-label="Record type"
                    value={form}
                    onChange={(e) => A(+e.target.value)}
                  >
                    {[0, 1, 2, 3, 5, 6].map((i) => (
                      <option key={i} value={i}>
                        {actions[i]}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Client"
                    value={person}
                    onChange={(e) => B(+e.target.value)}
                  >
                    {people.map(([s], i) => (
                      <option key={i} value={i}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <label>
                    Subject
                    <input
                      required
                      value={title}
                      onChange={(e) => L(e.target.value)}
                    />
                  </label>
                  {[1, 2, 6].includes(form) && (
                    <>
                      <select
                        aria-label="Date"
                        value={due}
                        onChange={(e) => U(+e.target.value)}
                      >
                        {[0, 1, 2, 3].map((d) => (
                          <option key={d} value={d}>
                            {dateLabel(d)}
                          </option>
                        ))}
                      </select>
                      <label>
                        London time
                        <input
                          required
                          type="time"
                          min={due ? "00:00" : "09:00"}
                          value={when}
                          onChange={(e) => W(e.target.value)}
                        />
                      </label>
                    </>
                  )}
                </>
              ) : (
                <h2>{name(person)}</h2>
              )}
              <label>
                {form === 9
                  ? "Internal referral"
                  : form === 3 || form > 9
                    ? "Client message"
                    : "Details"}
                <textarea
                  required
                  value={draft}
                  onChange={(e) => D(e.target.value)}
                />
              </label>
              {form === 9 && (
                <label>
                  Client message · update due 17 Dec
                  <textarea
                    required
                    value={ack}
                    onChange={(e) => K(e.target.value)}
                  />
                </label>
              )}
              <small>
                Simulation only ·{" "}
                {studio
                  ? "Changes last until refresh"
                  : "Saved in this browser"}
              </small>
              <button
                className="new"
                disabled={
                  !draft.trim() ||
                  (form < 9 && !title.trim()) ||
                  (form === 9 && !ack.trim())
                }
              >
                {form === 9
                  ? "Refer and send acknowledgement"
                  : form === 3 || form > 9
                    ? "Send message"
                    : "Save"}
              </button>
              {item && (
                <button type="button" onClick={() => A(-1)}>
                  Back
                </button>
              )}
            </form>
          ) : (
            item && (
              <>
                <h2>{item.title}</h2>
                <button className="link" onClick={() => profile(item.p)}>
                  <Avatar p={item.p} />
                  {name(item.p)} <Icon i={12} />
                </button>
                <small>
                  {item.date} · {item.state}
                </small>
                <p>{item.detail}</p>
                {item.id === 0 ? (
                  <>
                    <label>Seni · File summary</label>
                    <h3>{gap} above current availability</h3>
                    {evidence.map(([s, v]) => (
                      <div key={s} className="fact">
                        <small>{s}</small>
                        {v}
                      </div>
                    ))}
                    {item.state !== "With Lending" && (
                      <div className="actions">
                        <button className="new" onClick={() => edit(9, 0)}>
                          Review referral
                        </button>
                        <button onClick={() => edit(10, 0)}>
                          Ask for details
                        </button>
                      </div>
                    )}
                    {rows
                      .filter((x) => x.p === 0 && x.id >= initial.length)
                      .map((x) => record(x))}
                  </>
                ) : (
                  <>
                    <label>Client context</label>
                    <p>{people[item.p][2]}</p>
                    <div className="actions">
                      {!closed(item) &&
                        (studio || item !== kyc) &&
                        [1, 2, 5, 6, 8].includes(item.kind) && (
                          <button
                            className="new"
                            onClick={() =>
                              item.p === 0 &&
                              item.kind === 6 &&
                              item.title === "Update on property finance"
                                ? edit(11, 0)
                                : update(
                                    item,
                                    item.kind === 5
                                      ? "Closed"
                                      : item.kind === 8
                                        ? "Reviewed"
                                        : "Done",
                                  )
                            }
                          >
                            {item.p === 0 &&
                            item.kind === 6 &&
                            item.title === "Update on property finance"
                              ? "Draft update"
                              : item.kind === 5
                                ? "Close request"
                                : item.kind === 8
                                  ? "Complete review"
                                  : "Mark done"}
                          </button>
                        )}
                      <button
                        onClick={() => edit(item.kind === 3 ? 3 : 0, item.p)}
                      >
                        {item.kind === 3 ? "Reply" : "Add note"}
                      </button>
                      <button onClick={() => edit(2, item.p)}>Add task</button>
                    </div>
                  </>
                )}
              </>
            )
          )}
        </section>
      </dialog>
    </div>
  );
}
