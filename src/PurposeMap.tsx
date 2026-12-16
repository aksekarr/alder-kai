import { useDemoStore } from "./storage";
import { useLayout } from "./useLayout";
import { useMemo, useRef } from "react";
import { purposes, money, type Phase } from "./model";
import { layout, paintWorlds, colors } from "./art/worlds";

type Props = {
  phase: Phase;
  theme: number;
  hidden: boolean;
  paused: boolean;
  open: (name: string) => void;
};
export function PurposeMap({ phase, theme, hidden, paused, open }: Props) {
  const revision = useDemoStore();
  const groups = useMemo(() => purposes(phase), [phase, revision]);
  const worlds = useMemo(
    () =>
      layout(
        groups.map((g) => g.value),
        hidden,
      ),
    [groups, hidden],
  );
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayout(
    () => paintWorlds(canvas.current!, worlds, theme, paused),
    [worlds, theme, paused],
  );
  return (
    <div
      className="worlds"
      role="group"
      aria-label={
        hidden
          ? "Purposes with amounts hidden"
          : "Purposes sized by share of gross assets"
      }
    >
      <canvas ref={canvas} aria-hidden="true" />
      {groups.map((g, i) => {
        const { x, y, radius } = worlds[i];
        const diameter = radius * 2;
        return (
          <button
            className="world"
            key={g.name}
            onClick={() => open(g.name)}
            style={{
              left: x * 100 + "%",
              top: y * 100 + "%",
              width: Math.max(116, diameter) / 3.6 + "%",
              height: diameter / 3.84 + "%",
            }}
            aria-label={
              g.name +
              ", " +
              g.caption +
              (hidden ? "" : ", " + money(g.value, false))
            }
          >
            <span
              className="world-hit"
              style={{
                width: (diameter / Math.max(116, diameter)) * 100 + "%",
              }}
            />
            <span className="world-label" style={{ color: colors(theme)[i] }}>
              {g.name}
              <span className="money">{money(g.value, hidden)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
