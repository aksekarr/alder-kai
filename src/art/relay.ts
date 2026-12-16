import { surface } from "./tide";
const { sin, cos, PI, sqrt } = Math,
  tau = 2 * PI;
export function drawRelay(
  canvas: HTMLCanvasElement,
  accent: string,
  still: boolean,
  clock: { current: number },
  position: { current: number },
  stage: number,
) {
  const { stars, light, line, fire, pin, path, animate } = surface(
    canvas,
    accent,
  );
  const start = clock.current,
    from = position.current;
  function relay(t: number, p: number) {
    for (let j = 0; j < 2; j++) {
      const curve = (u: number, v: number) =>
        sin(PI * u) *
        (16 * sin(6 * u + v * 3 + t * 0.56) + 6 * sin(10 * u - t * 0.35 + v));
      for (let k = 0; k < 18; k++)
        line(
          path(65, (u) => [(j - 1 + u) * 120, curve(u, k / 17)]),
          p > j ? 0.13 : 0.035,
        );
      for (let k = 0; k < 750; k++) {
        const [a, b, c, d] = stars[k + 750 * j],
          u = (a + t * 0.095) % 1;
        pin(
          (j - 1 + u) * 120,
          curve(u, b) + (c - 0.5) * d * 12,
          0.28 + 0.55 * d,
          u + j <= p ? 0.25 + 0.65 * c : 0.085,
        );
      }
    }
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 120,
        strength = Math.max(0, 1 - Math.abs(p - j)),
        r = 17 + strength * (17 + 2 * sin(t * 1.3));
      const alpha = j <= p + 0.001 ? 0.62 + 0.38 * strength : 0.19;
      for (let k = 0; k < 810; k++) {
        const [u, v, w, s] = stars[k + 1500],
          a = tau * u + t * 0.29,
          z = 2 * v - 1,
          rad =
            r *
            sqrt(1 - z * z) *
            (1 + 0.075 * sin(5 * a + t + z * 2) + 0.19 * w ** 8);
        pin(
          x + rad * cos(a),
          rad * sin(a),
          0.32 + s * 0.63,
          alpha * (0.24 + 0.72 * w),
          z > 0.64 ? light : accent,
        );
      }
      line(
        path(100, (u) => [
          x + r * 1.27 * cos(u * tau),
          r * 1.27 * sin(u * tau),
        ]),
        alpha * 0.38,
      );
      if (j <= p + 0.001) fire(x, 0, 1.6 + strength * 2.3);
    }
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
      relay(t, p);
    },
    still,
    clock,
  );
}
