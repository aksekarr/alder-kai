import { drawAurora, scaleFor, x } from "../src/art/aurora";
import { defaultSchedule, outlook } from "../src/model";
import { surface } from "../src/art/tide";

// Both forecasts start with the same untouched demo data, independent of the live account.
export const plans = [false, true].map((early) =>
  outlook(0, early, defaultSchedule, 0, []),
);
export type Plan = (typeof plans)[number];
const { sin, cos, PI, pow } = Math;
const y = scaleFor(plans);
const height = (amount: number) =>
  Math.sign(amount) * Math.sqrt(Math.abs(amount) / 185000) * 78;
export function marker(study: number, e: Plan["events"][number]) {
  return [x(e.day), study === 1 ? -height(e.amount) : y(e.balance)];
}
export function draw(
  canvas: HTMLCanvasElement,
  study: number,
  early: boolean,
  active: string,
  accent: string,
  paused: boolean,
  clock: { current: number },
) {
  if (study === 0)
    return drawAurora(
      canvas,
      plans[Number(early)],
      y,
      active,
      accent,
      paused,
      clock,
    );
  const { pin, fire, line, path, stars, light, animate } = surface(
    canvas,
    accent,
  );
  const plan = plans[Number(early)];
  const other = plans[Number(!early)];
  const warm = "#ffac8e";
  const ink = "#a7b4d1";
  const base = study === 1 ? 0 : y(0);
  const series = (p: Plan) => [
    { day: 0, balance: p.opening },
    ...p.events,
    { day: 90, balance: p.closing },
  ];
  const points = series(plan);
  const both = plans.map(series);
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
  const ghost = steps(other);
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
    if (study !== 1) {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = ink;
      ctx.font = "12px Albert";
      ctx.fillText("£0", -155, base + 16);
    }
  }
  function passage(t: number) {
    line(
      [
        [-155, 0],
        [155, 0],
      ],
      0.7,
      1,
    );
    for (const e of plan.events) {
      const [a, b] = marker(1, e);
      const size = 7 + Math.abs(b) * 0.16,
        c = e.amount > 0 ? accent : light;
      for (let j = 0; j < 22; j++) {
        line(
          path(60, (u) => [
            a + sin(PI * u) * size * sin(u * 4 + j * 0.29 + t * 0.3),
            b * u,
          ]),
          0.18,
          0.45,
          c,
        );
      }
      for (const [u, v, w, r] of stars.slice(
        0,
        Math.ceil(200 + Math.abs(b) * 10),
      )) {
        const angle = v * PI * 2 + u * 4 + t * 0.3;
        pin(
          a + size * sin(PI * u) * sin(angle) * (0.75 + w * 0.48),
          b * u,
          0.25 + r * 0.59,
          0.25 + 0.5 * w,
          c,
        );
      }
      pin(a, 0, 1.6, 0.95, c);
    }
  }
  function parallax(t: number) {
    const first = plans[1].events.find((e) => e.key === "Capital call")!.day;
    const last = plans[0].events.find((e) => e.key === "Capital call")!.day;
    const levels = (d: number) => both.map((list) => y(atDay(list, d).balance));
    for (const [u, v, w, r] of stars.slice(0, 2350)) {
      const d = first + (last - first) * u;
      const [top, bottom] = levels(d);
      const a = x(d),
        b = top + (bottom - top) * v;
      pin(
        a,
        b,
        0.22 + r * 0.58,
        0.09 +
          0.47 * pow(0.5 + 0.5 * sin(11 * v + 5 * u + t * 0.52 + w * 2), 4),
        b > base ? warm : accent,
      );
    }
    ctx.setLineDash([3, 4]);
    line(ghost, 0.95, 1.25, ink);
    ctx.setLineDash([]);
    for (const [u, v, w, r] of stars.slice(0, 1600)) {
      const d = u * 90,
        p = atDay(points, d);
      pin(
        x(d),
        y(p.balance) + (v - 0.5) * (5 + 8 * w) * sin(7 * u + t * 0.5),
        0.28 + 0.54 * r,
        0.2 + 0.48 * w,
      );
    }
    line(curve, 1, 1.5);
  }
  return animate(
    (t) => {
      axis();
      if (study === 1) passage(t);
      else parallax(t);
      if (study !== 1) {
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
        const [a, b] = marker(study, e);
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
