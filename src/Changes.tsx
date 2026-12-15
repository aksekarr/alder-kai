import { useState } from "react";
import { attribution, comparisons, money, type Phase } from "./model";

const signed = (n: number) => (n > 0 ? "+" : "") + money(n, false);
const notes = [
  "Money entering or leaving Alder Kai from outside your accounts.",
  "Price changes in the investments’ own currencies, translated at opening exchange rates.",
  "The effect of translating overseas holdings into sterling at closing exchange rates.",
  "Portfolio charges and payment fees during this period.",
];
function Bridge({
  values,
  active,
  select,
}: {
  values: number[];
  active: number;
  select: (i: number) => void;
}) {
  const sums = [0];
  for (const v of values) sums.push(sums.at(-1)! + v);
  const high = Math.max(...sums),
    low = Math.min(...sums);
  const y = sums.map((v) => 17 + (65 * (high - v)) / (high - low || 1));
  const x = (i: number) => 16 + i * 82;
  return (
    <div className="bridge">
      <svg viewBox="0 0 360 110" aria-hidden="true">
        <defs>
          <radialGradient id="halo">
            <stop stopColor="currentColor" stopOpacity=".55" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={"M16 " + y[0] + "H344"} strokeDasharray="1 5" opacity=".4" />
        {values.map((v, i) => {
          const path =
            "M" +
            x(i) +
            " " +
            y[i] +
            " C" +
            (x(i) + 38) +
            " " +
            y[i] +
            " " +
            (x(i) + 44) +
            " " +
            y[i + 1] +
            " " +
            x(i + 1) +
            " " +
            y[i + 1];
          return (
            <g key={i} opacity={active < 0 || active === i ? 1 : 0.38}>
              <path d={path} strokeWidth="1.2" />
              {Array.from({ length: 47 }, (_, j) => {
                const t = j / 47;
                const spread = Math.sin(Math.PI * t);
                return (
                  <circle
                    key={j}
                    cx={x(i) + 114 * t - 96 * t * t + 64 * t * t * t}
                    cy={
                      y[i] +
                      (y[i + 1] - y[i]) * t * t * (3 - 2 * t) +
                      spread * Math.sin(j * 35.1) * (v ? 9 : 2)
                    }
                    r={j % 4 === 0 ? 0.95 : 0.53}
                    opacity={0.3 + (j % 6) * 0.1}
                  />
                );
              })}
              <circle r="1.9" className="glint">
                <animateMotion
                  dur="5s"
                  path={path}
                  keyPoints="0;0;1;1"
                  keyTimes={
                    "0;" + (0.02 + i * 0.24) + ";" + (0.26 + i * 0.24) + ";1"
                  }
                  calcMode="linear"
                  repeatCount="indefinite"
                />
              </circle>
            </g>
          );
        })}
        {y.map((v, i) => (
          <g key={i}>
            <circle
              cx={x(i)}
              cy={v}
              r={i === active + 1 ? 15 : 9}
              fill="url(#halo)"
            />
            <circle cx={x(i)} cy={v} r={i === active + 1 ? 3.6 : 2.3} />
          </g>
        ))}
      </svg>
      {["Cash", "Markets", "FX", "Fees"].map((label, i) => (
        <button
          key={label}
          aria-pressed={active === i}
          onClick={() => select(i)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export function Changes({
  period,
  setPeriod,
  phase,
  hidden,
}: {
  period: number;
  setPeriod: (i: number) => void;
  phase: Phase;
  hidden: boolean;
}) {
  const [active, focus] = useState(-1);
  const { start, parts, close, delta, afterFlows } = attribution(period, phase);
  function select(i: number) {
    focus(active === i ? -1 : i);
  }
  return (
    <div className="changes">
      <h1>What changed?</h1>
      <div className="options" role="group" aria-label="Compare with">
        {comparisons.map((item, i) => (
          <button
            key={i}
            aria-pressed={period === i}
            onClick={() => {
              setPeriod(i);
              focus(-1);
            }}
          >
            {item.label} · {item.date}
          </button>
        ))}
      </div>
      {hidden ? (
        <p>Show balances to see your breakdown.</p>
      ) : (
        <>
          <div aria-live="polite">
            <div className="big">{signed(delta)}</div>
            <p className="reading">
              {period === 0 ? (
                <>
                  {parts[0].value === 0
                    ? "Payments matched deposits."
                    : money(Math.abs(parts[0].value), false) +
                      (parts[0].value < 0
                        ? " more went out than came in."
                        : parts[0].entries.length === 1
                          ? " came in."
                          : " more came in than went out.")}{" "}
                  Markets, currency and fees added {money(afterFlows, false)}.
                </>
              ) : (
                <>
                  Market prices reduced your wealth by{" "}
                  {money(-parts[1].value, false)}. Currency movements offset{" "}
                  {money(parts[2].value, false)} of that fall.{" "}
                  {parts[0].value < 0 &&
                    money(-parts[0].value, false) + " also left your account."}
                  {parts[3].value < 0 &&
                    " Fees came to " + money(-parts[3].value, false) + "."}
                </>
              )}
            </p>
          </div>
          <div className="line bookends">
            <div>
              <small>{start.date} close</small>
              <span className="money">{money(start.opening, false)}</span>
            </div>
            <div>
              <small>15 Dec · Now</small>
              <span className="money">{money(close, false)}</span>
            </div>
          </div>
          <Bridge
            key={period}
            values={parts.map((p) => p.value)}
            active={active}
            select={select}
          />
          <small>Tap a step to see what moved your balance.</small>
          <div className="drivers">
            {parts.map(({ name, value, entries }, i) => (
              <div key={name}>
                <button
                  className="row"
                  aria-expanded={active === i}
                  onClick={() => select(i)}
                >
                  <span>{name}</span>
                  <span className="money">
                    {signed(value)}{" "}
                    <b aria-hidden="true">{active === i ? "⌃" : "⌄"}</b>
                  </span>
                </button>
                {active === i && (
                  <div className="explain">
                    <small>{notes[i]}</small>
                    {entries.length ? (
                      entries.map((e, j) => (
                        <div className="line" key={j}>
                          <span>
                            {e.day} Dec · {e.source}
                          </span>
                          <span className="money">{signed(e.value)}</span>
                        </div>
                      ))
                    ) : (
                      <p>No entries this period.</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          {phase !== 0 && (
            <p className="transfer-note">
              Your £50,000 transfer{" "}
              {phase === 1 ? "is in transit" : "has reached portfolio cash"}. It
              moved between your own accounts, so the change in wealth is £0.
            </p>
          )}
          <small>
            Investments through 14 Dec close · Cash and borrowing live. Figures
            show changes in wealth, including any deposits and withdrawals.
          </small>
        </>
      )}
    </div>
  );
}
