import { Contacts } from "./Contacts";
import { useLayoutEffect, useRef, useState } from "react";
import { cashBooks, ledger, money, statement, type Phase } from "./model";
import { instruments } from "./investments";

const gbp = (n: number) => money(n, false);
type Paper = {
  title: string;
  category: string;
  period: string;
  ref: string;
  lines: [string, number][];
  summary: string;
  body?: string[];
  csv?: string;
};
export function papers(phase: Phase): Paper[] {
  const statements = [true, false].flatMap((dec) =>
    cashBooks.map((book): Paper => {
      const data = statement(book, phase, dec);
      return {
        category: "Statements",
        title: book,
        period: data.period,
        ref:
          "AK-" +
          (book === "Current account" ? "CA" : "PC") +
          (dec ? "-2612" : "-2611"),
        summary: dec
          ? "Interim statement · Includes recent activity"
          : "Monthly statement · Final",
        lines: [
          ["Opening balance", data.start],
          ...data.rows.map((r): [string, number] => [
            r.date + " · " + r.name + " · " + r.status,
            r.amount,
          ]),
          ["Closing balance", data.end],
        ],
        csv: data.csv,
      };
    }),
  );
  const close = ledger(0, []);
  return [
    {
      title: "Your December review",
      period: "15 Dec 2026",
      category: "Letters",
      ref: "AK-ES-1215",
      lines: [],
      summary: "Eleanor Shaw · Private banker",
      body: [
        "Dear Alexander,",
        "For tomorrow’s meeting, I’ve set out the timing of the January gilt maturity and the February capital call. We can also look at how the timing changes if the call arrives in January.",
        "I’ve included the latest portfolio valuation in your Document Centre. It reflects the close on 14 December, so any cash received today will appear separately in your portfolio cash statement.",
        "I look forward to speaking with you.",
        "Eleanor Shaw",
      ],
    },
    ...statements.slice(0, 2),
    {
      title: "Portfolio valuation",
      category: "Reports",
      ref: "AK-PV-1214",
      period: "14 Dec 2026 · Close",
      summary: "Sterling valuation · Includes portfolio cash at close",
      lines: [
        ...instruments.map((i): [string, number] => [
          i.name,
          i.units * i.price,
        ]),
        ["Portfolio cash", close.holdings.at(-1)![1]],
        ["Portfolio value", close.portfolio],
      ],
    },
    ...statements.slice(2),
    {
      title: "Consolidated tax certificate",
      category: "Tax",
      ref: "AK-TC-2526",
      period: "6 Apr 2025 – 5 Apr 2026",
      summary: "Illustrative income summary · Not for filing",
      lines: [
        ["Interest", 12450],
        ["UK dividends", 18600],
        ["Overseas dividends", 21900],
        ["Gross income", 52950],
      ],
    },
  ];
}
export const subject = (p: Paper) => p.title + " · " + p.ref;
export function DocumentNote({
  topic,
  phase,
}: {
  topic: string;
  phase: Phase;
}) {
  if (!topic.includes(" · AK-")) return null;
  const paper = papers(phase).find((p) => subject(p) === topic);
  return paper ? (
    <div className="transfer-note">
      <small>Document Centre · {paper.period}</small>
      <p>{paper.summary}</p>
    </div>
  ) : null;
}
type Props = {
  phase: Phase;
  hidden: boolean;
  initial?: string;
  fromInbox?: boolean;
  back: () => void;
  ask: (topic: string) => void;
};
export function Documents({
  phase,
  hidden,
  back,
  ask,
  fromInbox,
  initial = "",
}: Props) {
  const [filter, choose] = useState("All");
  const [active, select] = useState(initial);
  const section = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (section.current) section.current.scrollTop = 0;
  }, [active, filter, hidden]);
  const list = hidden ? [] : papers(phase);
  const paper = list.find((p) => p.ref === active);
  return (
    <section id="documents" ref={section}>
      <div className="art-slot" aria-hidden="true" />
      <button
        className="back"
        onClick={() => (paper && (!initial || fromInbox) ? select("") : back())}
      >
        ‹ &nbsp;
        {initial && !fromInbox
          ? "Proposal"
          : paper
            ? "Document Centre"
            : "Private Office"}
      </button>
      {paper ? (
        <>
          <div className="paper">
            <div className="kicker">Alder Kai · {paper.category}</div>
            <h1>{paper.title}</h1>
            <small>{paper.period}</small>
            <div className="document-meta">
              <span>Alexander Ashford</span>
              <span>{paper.ref}</span>
            </div>
            <small>{paper.summary}</small>
            {paper.body?.map((line) => (
              <p key={line}>{line}</p>
            ))}
            {paper.lines.map(([label, value], i) => (
              <div key={i} className="line">
                <span>{label}</span>
                <span className="money">{gbp(value)}</span>
              </div>
            ))}
            <small className="demo-stamp">
              Alder Kai · Fictional document for demonstration only
            </small>
          </div>
          <button className="primary" onClick={() => window.print()}>
            Print or save as PDF
          </button>
          {paper.csv && (
            <a
              className="link download"
              download={paper.ref + ".csv"}
              href={
                "data:text/csv;charset=utf-8," +
                encodeURIComponent("\uFEFF" + paper.csv)
              }
            >
              Download statement · CSV ↓
            </a>
          )}
          <Contacts ask={ask} subject={() => subject(paper)} />
        </>
      ) : (
        <>
          <h1>Document Centre</h1>
          {hidden ? (
            <>
              <div className="lenses" role="group" aria-label="Document type">
                {["All", "Statements", "Reports", "Tax", "Letters"].map((c) => (
                  <button
                    key={c}
                    aria-pressed={filter === c}
                    onClick={() => choose(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <p>Use the eye to reveal private details.</p>
            </>
          ) : (
            <>
              <small>Alexander Ashford · {list.length} documents</small>
              <div className="lenses" role="group" aria-label="Document type">
                {["All", "Statements", "Reports", "Tax", "Letters"].map((c) => (
                  <button
                    key={c}
                    aria-pressed={filter === c}
                    onClick={() => choose(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {list
                .filter((p) => filter === "All" || p.category === filter)
                .map((p) => (
                  <button
                    key={p.ref}
                    className="row"
                    onClick={() => select(p.ref)}
                  >
                    <svg viewBox="0 0 32 40" aria-hidden="true">
                      <path d="M3 2H21L29 10V38H3Z M21 2V10H29" />
                      <path
                        d={
                          p.category === "Reports"
                            ? "M8 28L13 21L17 25L24 16"
                            : p.category === "Letters"
                              ? "M8 18H24V29H8Z M8 18L16 24L24 18"
                              : "M9 17H23M9 22H23M9 27H18"
                        }
                      />
                    </svg>
                    <span>
                      {p.title}
                      <small>{p.period}</small>
                    </span>
                    <b>›</b>
                  </button>
                ))}
            </>
          )}
        </>
      )}
    </section>
  );
}
