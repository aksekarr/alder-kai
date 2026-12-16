import { surface } from "./tide";
const { sin, cos, PI, pow } = Math;
const tau = 2 * PI;
export function colours(accent: string) {
  return [
    accent,
    accent === "#9cdaff" ? "#d7adff" : "#90cef9",
    "#8de1ce",
    accent === "#ffd198" ? "#f7a5bd" : "#ffd09a",
  ];
}
export function eclipse(
  canvas: HTMLCanvasElement,
  shares: number[],
  accent: string,
  still: boolean,
  clock: { current: number },
  selected: number,
  pick: (i: number) => void,
) {
  const starts = shares.map((_, i) =>
    shares.slice(0, i).reduce((a, b) => a + b, 0),
  );
  function band(i: number, u: number, v: number) {
    const a = -PI / 2 + tau * (starts[i] + shares[i] * u);
    const r = 69 + v * 33;
    return [cos(a) * r, sin(a) * r];
  }
  const { line, pin, stars, path, animate, light } = surface(canvas, accent);
  const palette = colours(accent);
  function hit(ev: MouseEvent) {
    const box = canvas.getBoundingClientRect(),
      x = (340 * (ev.clientX - box.left)) / box.width - 170,
      y = (248 * (ev.clientY - box.top)) / box.height - 124;
    const a = (Math.atan2(y, x) / tau + 1.25) % 1;
    if (Math.hypot(x, y) < 55 || Math.hypot(x, y) > 117) return;
    pick(starts.filter((start) => start <= a).length - 1);
  }
  canvas.addEventListener("click", hit);
  const dust = stars.map(([random, v, w, r]) => {
    const i = starts.filter((start) => start <= random).length - 1;
    return { i, u: (random - starts[i]) / shares[i], v, w, r };
  });
  const corona = stars.slice(0, 1800);
  const stop = animate(
    (t) => {
      const glow = (i: number) => (selected < 0 || selected === i ? 1 : 0.21);
      for (const [u, v, w, r] of corona) {
        const angle = tau * u + t * 0.033;
        const radius =
          68 - pow(v, 3) * 18 * (0.5 + 0.5 * cos(angle * 3 - t * 0.22));
        pin(
          cos(angle) * radius,
          sin(angle) * radius,
          0.28 + r * 0.56,
          0.12 + w * 0.37,
          accent,
        );
      }
      for (let k = 0; k < 26; k++)
        line(
          path(190, (u) => {
            const a = u * tau,
              rad = 64 - k * 0.45 * (1 + sin(a * 2 + t * 0.2));
            return [rad * cos(a), rad * sin(a)];
          }),
          0.065,
          0.52,
          accent,
        );
      line(
        path(200, (u) => [cos(tau * u) * 104, sin(tau * u) * 104]),
        0.32,
        0.5,
        light,
      );
      shares.forEach((share, i) => {
        const colour = palette[i],
          opacity = glow(i);
        const fibres = 32;
        for (let j = 0; j <= fibres; j++) {
          const v = j / fibres;
          const edge = !j || j === fibres;
          line(
            path(125, (u) => {
              const drift =
                sin(PI * v) *
                0.18 *
                sin(9 * u + 5 * v + t * 0.34 + i) *
                sin(PI * u);
              return band(i, u, v + drift);
            }),
            opacity *
              (edge ? 0.73 : 0.065 + 0.09 * pow(cos(j * 0.16 + t * 0.2), 2)),
            edge ? 0.85 : 0.46,
            colour,
          );
        }
        {
          for (let j = 0; j < share * 390; j++) {
            const u = (j + 0.5) / (share * 390);
            line(
              [band(i, u, 0), band(i, u, 1)],
              opacity * (0.09 + 0.12 * pow(cos(j * 0.09 - t * 0.22), 4)),
              0.54,
              colour,
            );
          }
        }
      });
      for (const { i, u, v, w, r } of dust) {
        // Travel is a fraction of the segment. Larger allocations cover more arc per second.
        const travel = (u + t * (0.013 + w * 0.012)) % 1;
        const depth = 0.5 - 0.5 * cos(PI * v);
        const [x, y] = band(i, travel, depth);
        const spread = (w - 0.5) * (2 + 14 * pow(r, 6));
        const shimmer =
          0.63 + 0.36 * sin(8 * u + t * (0.51 + r * 0.42) + w * 19);
        const a = travel * tau;
        pin(
          x + spread * cos(a) * 0.55,
          y + spread * sin(a),
          0.28 + 0.76 * r,
          glow(i) * shimmer,
          r > 0.96 ? light : palette[i],
        );
      }
      {
        starts.forEach((_, i) => {
          line([band(i, 0, -0.03), band(i, 0, 1.03)], 1, 2.5, "#040611");
        });
      }
    },
    still,
    clock,
  );
  return () => {
    stop();
    canvas.removeEventListener("click", hit);
  };
}
