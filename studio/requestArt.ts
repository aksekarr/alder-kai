import { drawRelay } from "../src/art/relay";
import { surface } from "../src/art/tide";
const { sin, cos, PI, sqrt } = Math,
  tau = 2 * PI;
export function requestArt(
  canvas: HTMLCanvasElement,
  study: number,
  accent: string,
  still: boolean,
  clock: { current: number },
  position: { current: number },
  stage: number,
) {
  if (study === 0)
    return drawRelay(canvas, accent, still, clock, position, stage);
  const { stars, light, line, fire, pin, path, animate } = surface(
    canvas,
    accent,
  );
  const start = clock.current,
    from = position.current;
  function meridian(t: number, p: number) {
    const at = (u: number, r: number) => [
      -cos(PI * u) * r * 0.91,
      64 - sin(PI * u) * r * 0.91,
    ];
    for (const r of [106, 135])
      line(
        path(135, (u) => at(u, r)),
        0.38,
      );
    for (let j = 0; j <= 60; j++)
      line(
        [at(j / 60, 139), at(j / 60, j % 5 === 0 ? 151 : 143)],
        j <= p * 30 ? 0.87 : 0.28,
        j % 5 === 0 ? 1 : 0.6,
      );
    for (const [a, b, c, d] of stars) {
      const u = (a + t * 0.019) % 1,
        r = 119 + sin(u * 14 + t * 0.63 + b * 4) * 8 + (c - 0.5) * 12;
      const [x, y] = at(u, r);
      pin(
        x,
        y,
        0.3 + 0.59 * d,
        u <= p / 2 ? 0.26 + 0.72 * b : 0.07,
        u <= p / 2 ? accent : light,
      );
    }
    line(
      path(120, (u) => at((u * p) / 2, 106)),
      0.95,
      1.15,
    );
    for (const u of [0, 0.5, 1]) {
      const [x, y] = at(u, 120);
      pin(x, y, 5, 0.98, "#080915");
      pin(x, y, 2.4, u <= p / 2 ? 1 : 0.4, light);
    }
    const [x, y] = at(p / 2, 120);
    line([at(p / 2, 94), at(p / 2, 156)], 0.95, 1, light);
    fire(x, y, 3.3 + 0.4 * sin(t * 1.8));
  }
  function bloom(t: number, p: number) {
    // A folded bud opens in two whorls, with the same grains on each petal.
    function petal(k: number, u: number, v: number) {
      const outer = k < 8,
        a = (k * PI) / 4 + t * 0.135 + (outer ? 0 : PI / 8);
      const open = 0.14 + p * (outer ? 0.42 : 0.29) + 0.025 * sin(t * 1.3 + k);
      const width = sin(PI * u) ** 0.77 * v * (outer ? 33 : 23);
      const r = (outer ? 126 : 88) * (open * u + 0.14 * sin(PI * u));
      const h =
        u * (outer ? 123 : 98) * (1 - open * 0.92) +
        sin(PI * u) * (17 + v * v * 15);
      return [
        cos(a) * r - sin(a) * width,
        65 - 19 * p - h + 0.35 * (r * sin(a) + cos(a) * width),
      ];
    }
    for (let k = 0; k < 16; k++) {
      for (let i = -3; i <= 3; i++)
        line(
          path(48, (u) => petal(k, u, i / 3)),
          Math.abs(i) === 3 ? 0.39 : 0.105,
          0.47,
        );
      for (let j = 0; j < 242; j++) {
        const [u, v, w, s] = stars[242 * k + j],
          [x, y] = petal(k, u, 2 * v - 1);
        pin(x, y, 0.3 + w * 0.52, 0.14 + s * 0.64, u > 0.87 ? light : accent);
      }
    }
    fire(0, 65 - 19 * p, 3);
  }
  return animate(
    (t) => {
      const u = still ? 1 : Math.min(1, (t - start) / 0.95),
        p = (position.current = from + (stage - from) * u * u * (3 - 2 * u));
      for (let i = 3900; i < 4100; i++) {
        const [a, b, c, d] = stars[i];
        pin(
          (a - 0.5) * 330,
          (b - 0.5) * 180 + 4 * sin(t * 0.4 + c * 6),
          0.25 + 0.45 * c,
          0.17 + 0.15 * sin(t + d * tau),
          light,
        );
      }
      [meridian, bloom][study - 1](t, p);
    },
    still,
    clock,
  );
}
