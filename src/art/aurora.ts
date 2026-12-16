import type { outlook } from "../model.ts";
import { surface } from "./tide.ts";
type Plan = ReturnType<typeof outlook>;
const { cos, sin, PI, pow } = Math;
export const x = (day: number) => -155 + (day * 310) / 90;
// Keep the scale fixed across date changes. Allow extra room below zero
// for larger payments without compressing the whole plot into a thin strip.
export function scaleFor(plans: Plan[]) {
  let high = 261300,
    low = -74100;
  for (const p of plans) {
    high = Math.max(high, p.opening);
    for (const e of p.events) {
      high = Math.max(high, e.balance);
      low = Math.min(low, e.balance);
    }
  }
  const unit = (high - low) / 172;
  return (amount: number) => 85 - (amount - low) / unit;
}
export function drawAurora(
  canvas: HTMLCanvasElement,
  plan: Plan,
  y: (amount: number) => number,
  active: string,
  accent: string,
  paused: boolean,
  clock: { current: number },
) {
  const { pin, fire, line, path, stars, light, animate } = surface(
    canvas,
    accent,
  );
  const warm = "#ffac8e";
  const ink = "#a7b4d1";
  const base = y(0);
  const series = (p: Plan) => [
    { day: 0, balance: p.opening },
    ...p.events,
    { day: 90, balance: p.closing },
  ];
  const points = series(plan);

  const atDay = (list: typeof points, d: number) => {
    let i = 0;
    while (i + 1 < list.length && list[i + 1].day <= d) i++;
    return list[i];
  };
  const steps = (p: Plan) =>
    series(p).flatMap((e, i, list) =>
      i
        ? [
            [x(e.day), y(list[i - 1].balance)],
            [x(e.day), y(e.balance)],
          ]
        : [[x(0), y(p.opening)]],
    );
  const curve = steps(plan);

  const ctx = canvas.getContext("2d")!;
  function axis() {
    for (let d = 0; d <= 90; d++) {
      const a = x(d);
      line(
        [
          [a, 97],
          [a, d % 10 === 0 ? 105 : d % 5 === 0 ? 102 : 100],
        ],
        0.52,
        0.8,
        ink,
      );
    }
    ctx.setLineDash([2, 4]);
    line(
      [
        [-155, base],
        [155, base],
      ],
      0.62,
      1,
      ink,
    );
    ctx.setLineDash([]);
    {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = ink;
      ctx.font = "12px Albert";
      ctx.fillText("£0", -155, base + 16);
    }
  }
  const grains = stars.map(([u, v, w, r]) => ({
    u,
    v,
    w,
    r,
    p: atDay(points, u * 90),
  }));
  function aurora(t: number) {
    for (let i = 0; i < points.length - 1; i++) {
      const p = points[i],
        left = x(p.day),
        width = x(points[i + 1].day) - left;
      const top = y(p.balance),
        color = p.balance < 0 ? warm : accent;
      for (let k = 0; k < width * 2; k++) {
        const a = left + k / 2,
          b =
            0.55 +
            0.3 * sin(a * 0.071 + t * 0.5) +
            0.14 * sin(a * 0.123 - t * 0.5);
        line(
          [
            [a, top],
            [a, top + (base - top) * b],
          ],
          0.043 + 0.05 * b,
          0.65,
          color,
        );
      }
    }

    for (const { u, v, w, r, p } of grains) {
      const d = u * 90;
      const top = y(p.balance),
        a = x(d);
      const depth =
        pow(v, 2) *
        (0.55 +
          0.3 * sin(a * 0.071 + t * 0.5) +
          0.14 * sin(a * 0.123 - t * 0.5));
      const b =
        top +
        (base - top) * depth +
        (w - 0.5) * 10 +
        2 * sin(t * 0.53 + u * 33 + w * 6);
      pin(
        a,
        b,
        0.22 + 0.63 * r,
        0.18 + 0.55 * (1 - v) * (0.6 + 0.4 * cos(w * 6 + t)),
        p.balance < 0 ? warm : accent,
      );
    }
    line(curve, 0.95, 1.3);
  }
  return animate(
    (t) => {
      axis();
      aurora(t);
      {
        for (let i = 0; i < points.length - 1; i++) {
          const p = points[i];
          if (p.balance < 0)
            line(
              [
                [x(p.day), base],
                [x(p.day), y(p.balance)],
                [x(points[i + 1].day), y(p.balance)],
                [x(points[i + 1].day), base],
              ],
              1,
              1.8,
              warm,
            );
        }
        pin(-155, y(plan.opening), 2, 1);
        pin(155, y(plan.closing), 2, 1);
      }
      for (const e of plan.events) {
        const a = x(e.day),
          b = y(e.balance);
        if (e.key === active) {
          line(
            path(64, (u) => [a + 9 * cos(2 * PI * u), b + 9 * sin(2 * PI * u)]),
            0.93,
            1,
            light,
          );
          fire(a, b, 3.25);
        } else fire(a, b, 1.85);
      }
    },
    paused,
    clock,
  );
}
