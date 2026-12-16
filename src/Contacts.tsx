import { createContext, useContext, useEffect, useRef } from "react";
import points from "./art/seni.json";

export const SeniContext = createContext({
  start: (_topic: string) => {},
  paused: true,
  theme: 1,
});
export function Contacts({
  ask,
  subject,
}: {
  ask: (s: string) => void;
  subject: () => string;
}) {
  const { start } = useContext(SeniContext);
  return (
    <div className="contacts">
      <button onClick={() => ask(subject())}>Speak to Eleanor</button>
      <button onClick={() => start(subject())}>Speak to Seni</button>
    </div>
  );
}

// Neutral pose sampled from Seni's original face maps. Each star stores x,y,z,light.
export function Portrait({ large = false }: { large?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { paused, theme } = useContext(SeniContext);
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d");
    if (!ctx) return;
    const light = getComputedStyle(document.body).getPropertyValue("--a");
    let frame = 0,
      last = -100;
    function draw(t: number) {
      if (!paused) frame = requestAnimationFrame(draw);
      if (t - last < 40 || (!paused && !el.offsetWidth)) return;
      last = t;
      const c = ctx!;
      c.clearRect(0, 0, 256, 256);
      const turn = 0.19 * Math.sin(t * 0.00063) - 0.08;
      const lift = 128 + 3 * Math.sin(t * 0.0013);
      for (let j = 0; j < points.length; j += 4) {
        const x = points[j],
          y = points[j + 1],
          z = points[j + 2],
          l = points[j + 3] / 255;
        const glint = Math.sin(j * 37 + t * 0.002);
        const r = (large ? 1.3 : 2.15) + l * 1.55 + 0.42 * glint;
        c.globalAlpha = Math.min(1, 0.035 + l * (0.81 + 0.16 * glint));
        c.fillStyle = l > 0.6 && glint > 0.4 ? "#fff6e7" : light;
        c.fillRect(
          128 + 0.293 * (x * Math.cos(turn) + z * Math.sin(turn)) + glint,
          lift + 0.293 * y + 0.85 * Math.sin(x * 0.013 + t * 0.0014),
          r,
          r,
        );
      }
    }
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, [paused, theme, large]);
  return (
    <canvas
      className="seni-face"
      ref={canvas}
      width="256"
      height="256"
      aria-hidden="true"
    />
  );
}
