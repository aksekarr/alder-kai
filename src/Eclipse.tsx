import { useState, useRef, useCallback, useContext, useMemo } from "react";
import { useLayout } from "./useLayout";
import { colours, eclipse } from "./art/eclipse";
import { SeniContext } from "./Contacts";
import { instruments } from "./investments";
import { gbp, type Position } from "./model";
const pct = (share: number) =>
  share.toLocaleString("en-GB", { style: "percent", maximumFractionDigits: 1 });

export function Eclipse({
  holdings,
  portfolio,
  open,
}: {
  holdings: Position[];
  portfolio: number;
  open: (name: string) => void;
}) {
  const { theme, paused } = useContext(SeniContext);
  const accent = ["#9cdaff", "#ffd198", "#e5baff"][theme] ?? "#ffd198";
  const palette = colours(accent);
  const shares = useMemo(
    () => holdings.map(([, value]) => value / portfolio),
    [holdings, portfolio],
  );
  const [selected, set] = useState(-1);
  const pick = useCallback(
    (i: number) => set((prev) => (prev === i ? -1 : i)),
    [],
  );
  const canvas = useRef<HTMLCanvasElement>(null),
    clock = useRef(0);
  useLayout(() => {
    const el = canvas.current!;
    if (el.getContext("2d"))
      return eclipse(el, shares, accent, paused, clock, selected, pick);
  }, [accent, paused, shares, selected, pick]);
  return (
    <div className="eclipse">
      <div className="drawing">
        <canvas ref={canvas} aria-hidden="true" />

        <div className="core" aria-live="polite">
          {selected < 0 ? (
            <>
              <span>{holdings.length}</span>Asset classes
            </>
          ) : (
            <>
              <span>{pct(shares[selected])}</span>of portfolio
            </>
          )}
        </div>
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
        const id = "allocation-" + i;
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
              <button className="link" onClick={() => open(name)}>
                View {name.toLowerCase()} ›
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
