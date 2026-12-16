import { Contacts } from "./Contacts";
import { useState } from "react";
import { cashActivity, money, activitySubject, type Phase } from "./model";
import { collateral, instruments, series, windows } from "./investments";
const gbp = (n: number) => money(n, false);
const signed = (n: number) => (n > 0 ? "+" : "") + gbp(n);
const label = (s: string) =>
  new Date(s).toLocaleDateString("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
type Ask = { ask: (s: string) => void };
export function Positions({
  group,
  initialHolding,
  total,
  ask,
  open,
}: {
  initialHolding?: string;
  group: string;
  total: number;
  open: (s: string) => void;
} & Ask) {
  const [active, toggle] = useState(initialHolding ?? "");
  return (
    <div className="positions">
      <h2>Investments</h2>
      {instruments
        .filter((i) => i.group === group)
        .map((i) => {
          const lot = collateral.find((p) => p.name === i.name);
          const value = i.units * i.price,
            expanded = active === i.name;
          return (
            <div key={i.name}>
              <button
                className="row"
                aria-expanded={expanded}
                onClick={() => toggle(expanded ? "" : i.name)}
              >
                <span>
                  {i.name}
                  <small>
                    {((100 * value) / total).toFixed(1)}% of portfolio
                  </small>
                </span>
                <span className="money">
                  {gbp(value)} <b>{expanded ? "⌃" : "⌄"}</b>
                </span>
              </button>
              {expanded && (
                <div className="statement">
                  <small>{i.detail}</small>
                  {lot && (
                    <div className="line">
                      Pledged to Lombard
                      <span>{lot.units.toLocaleString("en-GB")} units</span>
                    </div>
                  )}
                  <div className="line">
                    Units<span>{i.units.toLocaleString("en-GB")}</span>
                  </div>
                  <div className="line">
                    Price · 14 Dec close<span>{gbp(i.price)}</span>
                  </div>
                  <div className="line">
                    Cost<span>{gbp(i.cost)}</span>
                  </div>
                  <div className="line">
                    Unrealised {value < i.cost ? "loss" : "gain"}
                    <span>{signed(value - i.cost)}</span>
                  </div>
                  {i.name === "January gilt" && (
                    <button className="link" onClick={() => open("ahead")}>
                      See maturity in cash forecast ›
                    </button>
                  )}
                  <Contacts ask={ask} subject={() => i.name} />
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
}

function Performance({ phase }: { phase: Phase }) {
  const [period, change] = useState<keyof typeof windows>("1Y");
  const [index, focus] = useState<number | null>(null);
  const data = series(period),
    last = data.length - 1,
    active = index ?? last;
  const point = data[active];
  const values = data.map((d) => d.value),
    high = Math.max(...values),
    low = Math.min(...values);
  const coords = data.map((d) => ({
    x: 10 + 320 * d.fraction,
    y: 114 - (98 * (d.value - low)) / (high - low),
  }));
  const path = coords
    .map(({ x, y }, i) => {
      if (!i) return "M" + x + " " + y;
      const prev = coords[i - 1],
        mid = (x + prev.x) / 2;
      return "C" + mid + " " + prev.y + " " + mid + " " + y + " " + x + " " + y;
    })
    .join(" ");
  function seek(svg: SVGSVGElement, clientX: number) {
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) * 340) / rect.width;
    focus(
      coords.reduce(
        (best, c, i) =>
          Math.abs(c.x - x) < Math.abs(coords[best].x - x) ? i : best,
        0,
      ),
    );
  }
  return (
    <div className="performance">
      <div className="options" role="group" aria-label="Performance period">
        {(Object.keys(windows) as (keyof typeof windows)[]).map((p) => (
          <button
            key={p}
            aria-pressed={period === p}
            onClick={() => {
              focus(null);
              change(p);
            }}
          >
            {p}
          </button>
        ))}
      </div>
      <div className="line">
        <span className="return-figure">
          {point.percent > 0 ? "+" : ""}
          {point.percent.toFixed(2)}%
        </span>
        <span className="money">{signed(point.change)}</span>
      </div>
      <small>
        Net return from {label(data[0].date)} to {label(point.date)}
      </small>
      <svg
        role="slider"
        aria-label="Portfolio value at close"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={active}
        aria-valuetext={label(point.date) + " · " + gbp(point.value)}
        viewBox="0 0 340 132"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          seek(e.currentTarget, e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            seek(e.currentTarget, e.clientX);
        }}
        onKeyDown={(e) => {
          const next = (
            {
              ArrowLeft: active - 1,
              ArrowRight: active + 1,
              ArrowUp: active + 1,
              ArrowDown: active - 1,
              Home: 0,
              End: last,
            } as Record<string, number>
          )[e.key];
          if (next !== undefined) {
            e.preventDefault();
            focus(Math.min(last, Math.max(0, next)));
          }
        }}
      >
        <defs>
          <linearGradient id="wash" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".17" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={path + " L330 132 H10Z"} fill="url(#wash)" stroke="none" />
        <path d={path} strokeWidth="1.3" />
        <path
          d={"M10 " + coords[0].y + "H330 M" + coords[active].x + " 6V128"}
          opacity=".45"
          strokeDasharray="1 4"
        />
        {coords.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={i === active ? 4 : 1.6}
            fill="currentColor"
            stroke="none"
          />
        ))}
        <circle
          cx={coords[active].x}
          cy={coords[active].y}
          r="10"
          fill="currentColor"
          opacity=".15"
        />
      </svg>
      <div className="line">
        <small>{label(point.date)} close</small>
        <span className="money">{gbp(point.value)}</span>
      </div>
      {active === last ? (
        <small>Drag across the curve to explore closing values.</small>
      ) : (
        <button className="accent" onClick={() => focus(null)}>
          Return to latest close
        </button>
      )}
      <p>
        Includes income and fees through the selected close.
        {phase === 2
          ? " The £50,000 received on 15 December adds to cash and is excluded from returns."
          : phase === 1
            ? " The £50,000 in transit is excluded."
            : ""}
      </p>
    </div>
  );
}
function Income({ phase, ask }: { phase: Phase } & Ask) {
  const rows = cashActivity("Portfolio cash", phase).posted.filter((r) =>
    ["Dividend", "Coupon"].includes(r.reference),
  );
  return (
    <div className="income">
      <h2>{gbp(rows.reduce((s, r) => s + r.amount, 0))} received</h2>
      <small>1 Nov – 15 Dec 2026 · Paid into portfolio cash</small>
      {rows.map((r) => (
        <button
          key={r.id}
          className="row"
          onClick={() => ask(activitySubject(r))}
        >
          <span>
            {r.reference}
            <small>
              {r.date} · {r.name}
            </small>
          </span>
          <span className="money">
            {signed(r.amount)} <b>↗</b>
          </span>
        </button>
      ))}
      <small>Tap a payment to discuss it with Eleanor.</small>
      <h2>Expected income</h2>
      <div className="row">
        <span>
          Northstar World Equity<small>16 Feb 2027 · Estimated dividend</small>
        </span>
        <span className="money">£4,200</span>
      </div>
      <div className="row">
        <span>
          Sterling bond<small>5 May 2027 · Coupon</small>
        </span>
        <span className="money">£3,250</span>
      </div>
      <p>
        Expected income is excluded from today’s balance. The January gilt
        maturity returns principal and is shown separately in your cash
        forecast.
      </p>
    </div>
  );
}
export const portfolioTabs = ["Holdings", "Performance", "Income"] as const;
export type PortfolioTab = (typeof portfolioTabs)[number];
export function Portfolio({
  tab,
  select,
  phase,
  ask,
  children,
}: {
  tab: PortfolioTab;
  select: (t: PortfolioTab) => void;
  phase: Phase;
  children: React.ReactNode;
} & Ask) {
  return (
    <div className="portfolio">
      <div className="lenses" role="group" aria-label="Portfolio view">
        {portfolioTabs.map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => select(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Performance" ? (
        <Performance phase={phase} />
      ) : tab === "Income" ? (
        <Income {...{ phase, ask }} />
      ) : (
        children
      )}
    </div>
  );
}
