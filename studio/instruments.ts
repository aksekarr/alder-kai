import { surface, tide } from "../src/art/tide";
import { lombardDebt, lombardLimit } from "../src/model";
import { lendingValue } from "../src/investments";
const tau = Math.PI * 2;
const facility = lombardDebt / lombardLimit,
  cover = lombardDebt / lendingValue;
export function instrument(
  canvas: HTMLCanvasElement,
  study: number,
  accent: string,
  still: boolean,
  clock: { current: number },
) {
  if (study === 1) return tide(canvas, accent, still, clock, cover);
  const { stars, light, pin, line, fire, path, animate } = surface(
    canvas,
    accent,
  );
  const { sin, cos, PI, pow } = Math;
  function dial(t: number) {
    const at = (u: number, r: number) => {
      const a = PI * (0.75 + 1.5 * u);
      return [r * cos(a), r * sin(a) + 1];
    };
    for (let j = 0; j < 68; j++) {
      line(
        path(260, (u) =>
          at(u, 85 + 10 * sin(u * PI * 30 + j * 0.092 + t * 0.19) + j * 0.19),
        ),
        0.137,
        0.38,
      );
    }
    for (const r of [77, 80, 105, 109, 122])
      line(
        path(200, (u) => at(u, r)),
        r === 105 ? 0.7 : 0.28,
      );
    for (let i = 0; i <= 160; i++) {
      let u = i / 160;
      line(
        [at(u, 110), at(u, i % 20 === 0 ? 122 : i % 4 === 0 ? 118 : 114)],
        u <= facility ? 0.98 : 0.34,
        i % 4 === 0 ? 1 : 0.55,
        u <= facility ? accent : light,
      );
      let [x, y] = at(u, 74);
      if (i % 2 === 0) pin(x, y, 0.68, 0.5);
    }
    line(
      path(200, (u) => at(u * facility, 105)),
      1,
      2,
    );
    line([at(facility, 81), at(facility, 122)], 1, 1, light);
    const [x, y] = at(facility, 105);
    fire(x, y, 2.9);
    for (const u of [0, 1]) {
      const [x, y] = at(u, 106);
      pin(x, y, 1.9, 1);
    }
    for (const [u, v, w, s] of stars.slice(0, 680)) {
      let [x, y] = at(u, 85 + v * 16);
      pin(x, y, 0.22 + s * 0.5, 0.25 + 0.19 * sin(t + w * tau));
    }
  }
  function orbit(t: number) {
    for (const [u, v, w, s] of stars) {
      let a = tau * u + t * 0.045;
      const rho = 1 + (v - 0.5) * pow(s, 3) * 0.62;
      const r = (w > 0.5 ? 142 : 91) * rho;
      pin(
        r * cos(a),
        20 + 0.344 * r * sin(a) + (w > 0.5 ? -6 : 25) + (v - 0.5) * s * 18,
        0.26 + s * 0.52,
        0.09 + 0.42 * pow(0.5 + 0.5 * sin(3 * a + t * 0.45), 2),
        w > 0.5 ? accent : light,
      );
    }
    for (const [radius, y, value, color] of [
      [142, 14, cover, accent],
      [91, 45, facility, light],
    ] as const) {
      const at = (u: number, r = radius as number) => [
        r * cos(tau * u - PI),
        y + r * 0.344 * sin(tau * u - PI),
      ];
      for (let i = 0; i < 160; i++)
        line(
          [at(i / 160), at(i / 160, radius + (i % 8 === 0 ? 8 : 3))],
          i / 160 < value ? 0.76 : 0.24,
          0.75,
          color,
        );
      line(
        path(200, (u) => at(u)),
        0.33,
        0.85,
        color,
      );
      line(
        path(200, (u) => at(u * value)),
        1,
        1.55,
        color,
      );
      const [x, b] = at(value);
      fire(x, b, 2.8);
      const [sx, sy] = at(0);
      pin(sx, sy, 1.65, 1, color);
    }
  }
  return animate(study === 0 ? dial : orbit, still, clock);
}
