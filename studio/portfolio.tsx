import { createRoot } from "react-dom/client";
import { useState, useRef, useLayoutEffect, useCallback } from "react";
import { Board } from "./Board";
import { instruments } from "../src/investments";
import { gbp } from "../src/model";
import { paint, portfolio, shares, holdings, colours } from "./allocation";
import "./portfolio.css";

const pct = (share: number) =>
  share.toLocaleString("en-GB", { style: "percent", maximumFractionDigits: 1 });
const names = ["Strata", "Eclipse", "Current"];
type Props = {
  study: number;
  accent: string;
  still: boolean;
  selected: number;
  pick: (i: number) => void;
};
function Allocation({ study, accent, still, selected, pick }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null),
    clock = useRef(0);
  useLayoutEffect(() => {
    if (canvas.current?.getContext("2d"))
      return paint(canvas.current, study, accent, still, clock, selected, pick);
  }, [study, accent, still, selected, pick]);
  const palette = colours(accent);
  return (
    <>
      <strong className="balance">{gbp(portfolio)}</strong>
      <small>Investments at 14 Dec close · Cash live</small>
      <div className="drawing">
        <canvas ref={canvas} aria-hidden="true" />
        {study === 1 && (
          <div className="core">
            {selected < 0 ? (
              <>
                <span>4</span>Asset classes
              </>
            ) : (
              <>
                <span>{pct(shares[selected])}</span>of portfolio
              </>
            )}
          </div>
        )}
      </div>
      <div className="keyline">
        <h2>Allocation</h2>
        {selected === -1 ? (
          <small>Select an asset class</small>
        ) : (
          <button onClick={() => pick(selected)}>Show all</button>
        )}
      </div>
      {holdings.map(([name, amount, , description], i) => {
        const active = selected === i,
          positions = instruments.filter((p) => p.group === name);
        const id = "positions-" + study + "-" + i;
        return (
          <div className="asset" key={name}>
            <button
              className="asset-row"
              onClick={() => pick(i)}
              aria-expanded={active}
              aria-controls={id}
            >
              <i style={{ color: palette[i] }} />
              <span>{name}</span>
              <span>{pct(shares[i])}</span>
              <span>{gbp(amount)}</span>
              <b>{active ? "−" : "+"}</b>
            </button>
            <div id={id} hidden={!active} className="breakdown">
              {positions.length ? (
                positions.map((p) => (
                  <div key={p.name}>
                    <span>{p.name}</span>
                    <span>{gbp(p.price * p.units)}</span>
                  </div>
                ))
              ) : (
                <p>{description}</p>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
function Studies() {
  const [selected, set] = useState(-1);
  const pick = useCallback(
    (i: number) => set((prev) => (prev === i ? -1 : i)),
    [],
  );
  return (
    <Board names={names}>
      {({ study, accent, hidden, still }) => (
        <div className="allocation eclipse">
          <h1>Investment portfolio</h1>
          {hidden ? (
            <p>Use the eye to reveal private details.</p>
          ) : (
            <Allocation {...{ study, accent, still, selected, pick }} />
          )}
        </div>
      )}
    </Board>
  );
}
createRoot(document.querySelector("#root")!).render(<Studies />);
