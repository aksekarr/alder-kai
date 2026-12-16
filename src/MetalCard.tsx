import { useLayout } from "./useLayout";
import { useRef, useState, type PointerEvent } from "react";

// Fixed grain, cut once per face. Reflections move independently of the metal.
const faces = new Map<number, HTMLCanvasElement>();
function engrave(canvas: HTMLCanvasElement, theme: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const c = ctx;
  let seed = 4831;
  function rand() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  c.setTransform(3, 0, 0, 3, 0, 0);
  c.clearRect(0, 0, 360, 227);
  for (let i = 0; i < 13500; i++) {
    const x = rand() * 460 - 100,
      y = rand() * 247;
    c.fillStyle = rand() > 0.5 ? "#fff" : "#092343";
    c.globalAlpha = 0.015 + 0.095 * rand();
    c.fillRect(x, y, rand() * 80 + 1, 0.18 + rand() * 0.28);
  }
  c.globalAlpha = 1;
  // Paired dark and bright cuts give every line a bevel.
  const paths = [
    ["M97 246 C245 212 310 199 405 114", "M97 246 C222 244 328 70 405 114"],
    ["M105 242 C271 202 284 218 390 139", "M105 242 C222 237 349 88 390 139"],
    ["M100 244 C290 220 270 181 399 142", "M100 244 C252 247 370 83 399 142"],
  ][theme];
  function ribbon(a: string, b: string, n: number, depth: number) {
    const values = (s: string) => s.match(/\d+/g)!.map(Number);
    const begin = values(a),
      end = values(b);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const [x, y, x1, y1, x2, y2, ex, ey] = begin.map(
        (v, k) => v + (end[k] - v) * t,
      );
      for (const shift of [0, 0.53]) {
        c.beginPath();
        c.moveTo(x, y + shift);
        c.bezierCurveTo(x1, y1 + shift, x2, y2 + shift, ex, ey + shift);
        c.strokeStyle = shift ? "#f4ffff" : "#0d3656";
        c.globalAlpha = depth * (shift ? 1 : 0.6) * (0.42 + 0.58 * t);
        c.lineWidth = i === n || !i ? 0.8 : 0.37;
        c.stroke();
      }
    }
  }
  ribbon(paths[0], paths[1], 34, 0.87);
  if (theme === 1) {
    ribbon(
      "M150 237 C340 179 250 87 390 103",
      "M150 237 C282 222 276 101 390 25",
      42,
      0.91,
    );
    ribbon(
      "M170 242 C210 134 328 165 400 185",
      "M170 242 C291 205 280 109 400 185",
      27,
      0.65,
    );
  } else if (theme === 0) {
    ribbon(
      "M144 238 C330 185 241 58 404 75",
      "M144 238 C277 248 302 66 404 18",
      42,
      0.9,
    );
    ribbon(
      "M152 239 C284 171 341 238 395 84",
      "M152 239 C288 212 360 272 395 84",
      20,
      0.77,
    );
  } else {
    ribbon(
      "M144 234 C246 209 239 77 337 41",
      "M144 234 C300 205 342 133 337 41",
      46,
      0.87,
    );
    ribbon(
      "M166 237 C285 182 268 121 390 104",
      "M166 237 C320 207 331 195 390 104",
      32,
      0.77,
    );
  }
  c.globalAlpha = 1;
}
export function MetalCard({
  ending = "4821",
  theme = 1,
  paused = false,
  frozen,
  online,
  contactless,
}: {
  ending?: string;
  theme?: number;
  paused?: boolean;
  frozen: boolean;
  online: boolean;
  contactless: boolean;
}) {
  const [reverse, turn] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  useLayout(() => {
    const target = canvas.current;
    if (!target) return;
    let face = faces.get(theme);
    if (!face) {
      face = document.createElement("canvas");
      face.width = target.width;
      face.height = target.height;
      engrave(face, theme);
      faces.set(theme, face);
    }
    const ctx = target.getContext("2d");
    ctx?.clearRect(0, 0, target.width, target.height);
    ctx?.drawImage(face, 0, 0);
  }, [theme]);
  function settle() {
    const style = button.current?.style;
    for (const key of ["--rx", "--ry", "--light", "--rise"])
      style?.removeProperty(key);
    drag.current = null;
  }
  useLayout(settle, [paused, reverse]);
  function track(e: PointerEvent<HTMLButtonElement>) {
    if (
      drag.current &&
      Math.hypot(e.clientX - drag.current.x, e.clientY - drag.current.y) > 6
    )
      moved.current = true;
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const b = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    const x = clamp((2 * (e.clientX - b.left)) / b.width - 1),
      y = clamp((2 * (e.clientY - b.top)) / b.height - 1);
    const s = e.currentTarget.style;
    s.setProperty("--rx", -y * 11 + "deg");
    s.setProperty("--ry", x * 14 + "deg");
    s.setProperty("--light", 50 + x * (reverse ? -48 : 48) + "%");
    s.setProperty("--rise", 35 + y * 56 + "%");
  }
  const status = frozen ? "Frozen" : "Active";
  return (
    <div className="card-stage">
      <button
        type="button"
        ref={button}
        className={
          "card-object" + (reverse ? " reversed" : "") + (frozen ? " iced" : "")
        }
        onPointerDown={(e) => {
          moved.current = false;
          drag.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
          track(e);
        }}
        onPointerMove={track}
        onPointerLeave={settle}
        onPointerUp={settle}
        onPointerCancel={settle}
        onClick={(e) => {
          if (!e.detail || !moved.current) turn(!reverse);
        }}
        aria-label={reverse ? "Show card front" : "Turn card over"}
      >
        <span className="card-tilt">
          <span className="card-turn">
            <span className="face obverse" aria-hidden="true">
              <canvas width="1080" height="681" ref={canvas} />
              <span className="stamped" />
              <svg className="contact-chip" viewBox="0 0 50 39">
                <path d="M0 12h17l4-4V0m8 0v8l4 4h17M0 26h17l4 4v9m8 0v-9l4-4h17M17 12v14m16-14v14M0 19h17m16 0h17M21 8h8m-8 22h8" />
              </svg>
              <span className="engraved-name">Alexander Ashford</span>
            </span>
            <span className="face reverse-face" aria-hidden="true">
              <span className="magstripe" />
              <span className="reverse-brand" />
              <span className="ending">•••• &nbsp;{ending}</span>
              <span className="engraved-name">Alexander Ashford</span>
              <span className="card-state">{status}</span>
            </span>
          </span>
        </span>
      </button>
      <div className="card-caption" aria-live="polite">
        {reverse ? (
          <>
            {status} · •• {ending} · Online {online && !frozen ? "on" : "off"} ·
            Contactless {contactless && !frozen ? "on" : "off"}
          </>
        ) : (
          <>•• {ending} &nbsp; · &nbsp; Tap to turn over</>
        )}
      </div>
    </div>
  );
}
