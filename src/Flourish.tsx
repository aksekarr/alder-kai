import { useRef, useEffect, type RefObject } from "react";
import { surface } from "./art/tide";
const { cos, sin, PI } = Math;
export function Flourish({
  still,
  theme,
  twin,
}: {
  still: boolean;
  theme: number;
  twin?: RefObject<HTMLCanvasElement>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    clock = useRef(0);
  useEffect(() => {
    const el = canvas.current!;
    const desktop = matchMedia("(min-width: 1024px)");
    let stop: (() => void) | undefined;
    function start() {
      stop?.();
      if ((twin && !desktop.matches) || !el.getContext("2d")) return;
      const accent = getComputedStyle(document.body)
        .getPropertyValue("--a")
        .trim();
      const { pin, fire, stars, path, line, animate, light } = surface(
        el,
        accent,
      );
      const right = twin?.current;
      if (right) {
        right.width = el.width;
        right.height = el.height;
      }
      const copy = right?.getContext("2d");
      if (copy) copy.globalCompositeOperation = "copy";
      stop = animate(
        (t) => {
          function point(u: number, v: number) {
            const a = 2 * PI * u,
              envelope = sin(PI * u);
            const x = -158 + 316 * u + envelope * 74 * sin(a + 0.5 + v * 0.23);
            const y =
              envelope *
              (23 * sin(a + 0.55 + t * 0.17) +
                15 * sin(a * 2 + 0.5) +
                12 * v * cos(a + t * 0.27));
            return [x, y];
          }
          for (let j = 0; j < 9; j++)
            line(
              path(125, (u) => point(u, j / 4 - 1)),
              0.14,
              0.55,
            );
          for (let i = 0; i < 900; i++) {
            const [a, b, c, d] = stars[i],
              u = (a + t * 0.026) % 1,
              [x, y] = point(u, 2 * b - 1);
            const scatter = d ** 5;
            pin(
              x + (c - 0.5) * scatter * 20,
              y + (b - 0.5) * scatter * 37,
              0.35 + c * 0.77,
              (0.2 + 0.61 * c) * sin(PI * u),
              c > 0.86 ? light : accent,
            );
          }
          const [x, y] = point(0.52 + 0.38 * sin(t * 0.36), 0);
          fire(x, y, 2.7);
          line(
            [
              [x, y - 10],
              [x, y + 10],
            ],
            0.72,
            0.6,
            light,
          );
          line(
            [
              [x - 7, y],
              [x + 7, y],
            ],
            0.78,
            0.65,
            light,
          );
          copy?.drawImage(el, 0, 0);
        },
        still,
        clock,
      );
    }
    start();
    desktop.addEventListener("change", start);
    return () => {
      stop?.();
      desktop.removeEventListener("change", start);
    };
  }, [still, theme, twin]);
  return (
    <span className="flourish" aria-hidden="true">
      <canvas ref={canvas} />
    </span>
  );
}
