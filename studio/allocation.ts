import { colours, eclipse } from "../src/art/eclipse";
export { colours };
import { ledger } from "../src/model";
import { surface } from "../src/art/tide";

// The studies use the same opening positions regardless of local demo transfers.
export const { holdings, portfolio } = ledger(0, []);
export const shares = holdings.map(([, amount]) => amount / portfolio);
const starts = shares.map((_, i) =>
  shares.slice(0, i).reduce((a, b) => a + b, 0),
);
const { sin, cos, sqrt, PI, pow } = Math;
const tau = 2 * PI;
// A single geometry drives the contours, particles and hit testing.
function band(study: number, i: number, u: number, v: number, t: number) {
  const across = u * 2 - 1;
  if (study === 0) {
    const arch = sqrt(Math.max(0, 1 - across * across));
    const lift =
      arch * (17 + 7 * sin(5 * u + t * 0.27) + 4 * cos(8 * u - t * 0.36));
    return [
      across * 134,
      -82 + 141 * (starts[i] + shares[i] * v) + i * 10 + lift - 4 * across,
    ];
  }
  // The four ribbons fan out from a common stem. A shared envelope
  // keeps their thickness ratio unchanged at each cross-section.
  const envelope = 53 + 62 * pow(sin(PI * u), 2) + 16 * u;
  const split = 25 * (u * u * (3 - 2 * u));
  const centre = 17 * sin(6 * u - t * 0.25) - 16 * cos(4 * u + t * 0.34);
  return [
    across * 152,
    centre + (starts[i] + shares[i] * v - 0.5) * envelope + (i - 1.5) * split,
  ];
}
export function paint(
  canvas: HTMLCanvasElement,
  study: number,
  accent: string,
  still: boolean,
  clock: { current: number },
  selected: number,
  pick: (i: number) => void,
) {
  if (study === 1)
    return eclipse(canvas, shares, accent, still, clock, selected, pick);
  const { line, pin, stars, path, animate, light } = surface(canvas, accent);
  const palette = colours(accent);
  function hit(ev: MouseEvent) {
    const box = canvas.getBoundingClientRect(),
      x = (340 * (ev.clientX - box.left)) / box.width - 170,
      y = (248 * (ev.clientY - box.top)) / box.height - 124;
    const u = (x / (study === 0 ? 134 : 152) + 1) / 2;
    if (u < 0 || u > 1) return;
    let nearest = -1,
      dist = 10;
    shares.forEach((_, i) => {
      const edge = (v: number) => band(study, i, u, v, clock.current)[1];
      const d = Math.max(0, edge(0) - y, y - edge(1));
      if (d < dist) {
        nearest = i;
        dist = d;
      }
    });
    if (nearest >= 0) pick(nearest);
  }
  canvas.addEventListener("click", hit);
  const dust = stars.map(([random, v, w, r]) => {
    const i = starts.filter((start) => start <= random).length - 1;
    return { i, u: (random - starts[i]) / shares[i], v, w, r };
  });
  const stop = animate(
    (t) => {
      const glow = (i: number) => (selected < 0 || selected === i ? 1 : 0.21);
      if (study === 0) {
        // The upper surface recedes behind the visible front of the layers.
        for (let j = 0; j <= 37; j++) {
          line(
            path(100, (u) => {
              const [x, y] = band(0, 0, u, 0, t);
              return [x, y - (2 * (y + 82 + 4 * (2 * u - 1)) * j) / 37];
            }),
            0.13 * glow(0),
            0.45,
            accent,
          );
        }
      }
      shares.forEach((share, i) => {
        const colour = palette[i],
          opacity = glow(i);
        const fibres = Math.ceil(share * 100);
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
              return band(study, i, u, v + drift, t);
            }),
            opacity *
              (edge ? 0.73 : 0.065 + 0.09 * pow(cos(j * 0.16 + t * 0.2), 2)),
            edge ? 0.85 : 0.46,
            colour,
          );
        }
      });
      for (const { i, u, v, w, r } of dust) {
        const travel = study === 0 ? u : (u + t * (0.013 + w * 0.012)) % 1;
        const depth = 0.5 - 0.5 * cos(PI * v);
        const [x, y] = band(study, i, travel, depth, t);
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
    },
    still,
    clock,
  );
  return () => {
    stop();
    canvas.removeEventListener("click", hit);
  };
}
