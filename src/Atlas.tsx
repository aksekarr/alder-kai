import { useLayoutEffect, useRef, useState } from "react";
import { family, money, visibleTo, type Phase } from "./model";
import { colors, paintWorlds } from "./art/worlds";
import { useStored } from "./storage";
const spheres = [0, 1, 2].map((i) => ({
  x: (i + 0.5) / 3,
  y: 0.5,
  radius: 27,
  share: null,
}));
type Props = {
  phase: Phase;
  paused: boolean;
  hidden: boolean;
  theme: number;
  ask: (s: string) => void;
};
export function Atlas({ phase, paused, hidden, theme, ask }: Props) {
  const [index, choose] = useState(1);
  const [mode, setMode] = useState<"map" | "preview" | "confirm">("map");
  const [revoked, save] = useStored<string[]>("revoked", []);
  const branches = family(phase),
    branch = branches[index],
    visible = visibleTo(branch, revoked);
  const canvas = useRef<HTMLCanvasElement>(null);
  const palette = colors(theme);
  const shared = visible.length > 0;
  const section = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (canvas.current)
      return paintWorlds(canvas.current, spheres, theme, paused);
  }, [paused, theme, hidden, mode]);
  useLayoutEffect(() => {
    if (section.current && mode === "preview")
      section.current.closest("section")?.scrollTo(0, 0);
  }, [mode]);
  if (hidden)
    return (
      <div className="atlas">
        <p>Show balances to view relationships and access.</p>
      </div>
    );
  if (mode === "preview")
    return (
      <div ref={section} className="atlas as-viewer">
        <button className="back" onClick={() => setMode("map")}>
          ‹ &nbsp; Return to Family Atlas
        </button>
        <div className="kicker">View-only preview</div>
        <h1>{branch.viewer}</h1>
        <small>{branch.relationship}</small>
        {visible.map((v) => (
          <div key={v.name} className="preview-sheet">
            <small>Shared by Alexander Ashford</small>
            <h2>{v.name}</h2>
            <span>{branch.scope.replace(/^Your /, "Alexander’s ")}</span>
            <div className="big">{money(v.value, false)}</div>
            <small>{v.stamp}</small>
          </div>
        ))}
        {!shared && <p>Alexander is no longer sharing this summary.</p>}
        <small>
          No other balances, transactions or messages are visible. This access
          cannot be used to move money.
        </small>
      </div>
    );
  return (
    <div ref={section} className="atlas">
      <div className="constellation">
        <div className="centre-name">Alexander Ashford</div>
        <div className="branches">
          <svg viewBox="0 0 360 200" aria-hidden="true">
            {branches.map((b, i) => {
              const end = 60 + 120 * i;
              const d = "M180 12 C180 50 " + end + " 24 " + end + " 72";
              return (
                <g
                  key={b.id}
                  style={{ color: palette[i] }}
                  opacity={index === i ? 1 : 0.54}
                >
                  <path d={d} />
                  <path
                    d={d}
                    transform="translate(0 4)"
                    strokeDasharray="1 4"
                  />
                  <path className="ray" d={d} pathLength="100" />
                  <g
                    transform={
                      "translate(" +
                      end +
                      " 100) rotate(" +
                      [-25, 15, -34][i] +
                      ")"
                    }
                  >
                    <ellipse rx="43" ry="12" opacity=".55" />
                    <ellipse rx="47" ry="14" strokeDasharray="1 3" />
                    {i === index && <circle r="34" strokeDasharray="1 3" />}
                  </g>
                  {!revoked.includes(b.id) && (
                    <path d={"M" + end + " 160v36"} strokeDasharray="2 4" />
                  )}
                </g>
              );
            })}
            <circle cx="180" cy="12" r="3" fill="currentColor" />
          </svg>
          <canvas ref={canvas} aria-hidden="true" />
          {branches.map((b, i) => (
            <button
              className="branch"
              key={b.id}
              aria-pressed={i === index}
              onClick={() => {
                choose(i);
                setMode("map");
              }}
            >
              <span>{b.label}</span>
              <span className="delegate">
                {revoked.includes(b.id) ? "Private" : b.viewer.split(" ")[0]}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="atlas-detail" key={branch.id}>
        <div className="line">
          <small>{branch.role}</small>
          <small>Included in total</small>
        </div>
        <div className="line atlas-title">
          <span>{branch.title}</span>
          <span className="money">{money(branch.value, false)}</span>
        </div>
        <p>{branch.explanation}</p>
        <div className="line">
          <span>
            {branch.viewer}
            <small>{branch.relationship}</small>
          </span>
          <button className="accent" onClick={() => setMode("preview")}>
            View as {branch.viewer.split(" ")[0]} ›
          </button>
        </div>
        <small role="status">
          {shared
            ? branch.scope + " · View only"
            : "Access revoked · No shared summary"}
        </small>
        {mode === "confirm" ? (
          <div className="transfer-note">
            <p>
              Remove {branch.viewer}’s access to this summary? This only changes
              the demo. Their role stays the same.
            </p>
            <div className="line">
              <button className="back" onClick={() => setMode("map")}>
                Cancel
              </button>
              <button
                className="accent"
                onClick={() => {
                  save([...revoked, branch.id]);
                  setMode("map");
                }}
              >
                Confirm removal
              </button>
            </div>
          </div>
        ) : (
          <button
            className="back"
            onClick={() =>
              shared
                ? setMode("confirm")
                : save(revoked.filter((id) => id !== branch.id))
            }
          >
            {shared ? "Revoke access" : "Restore access"} · Demo
          </button>
        )}
        <button
          className="secondary"
          onClick={() =>
            ask("Access · " + branch.title + " · " + branch.viewer)
          }
        >
          Discuss with Eleanor ↗
        </button>
      </div>
    </div>
  );
}
