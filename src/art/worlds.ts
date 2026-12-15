// World centres use fractions of a 360 x 384 composition. Projected areas
// share a single scale. The radius is fixed even as the surface turns.
export const centres = [
  [0.225, 0.166],
  [0.747, 0.728],
  [0.708, 0.262],
  [0.28, 0.62],
];
export function layout(values: number[], privateView: boolean) {
  const gross = values.reduce((s, v) => s + v, 0);
  const largest = Math.max(...values);
  return values.map((v, i) => ({
    x: centres[i][0],
    y: centres[i][1],
    radius: privateView ? 36 : 78 * Math.sqrt(v / largest),
    share: privateView ? null : v / gross,
  }));
}
type World = ReturnType<typeof layout>[number];
type Dot = (
  x: number,
  y: number,
  r: number,
  brightness: number,
  hot: boolean,
) => void;
const { cos, sin, PI, sqrt } = Math;
const palettes = [
  ["#81d1ff", "#83e2ce", "#a6b7ff", "#ddadf5"],
  ["#f6c280", "#ffad97", "#ffe1ad", "#d9b6ee"],
  ["#c9a4f7", "#f49bc5", "#9fbfff", "#f8d3a4"],
];
export function colors(theme: number) {
  return palettes[theme];
}

export function surface(index: number, r: number) {
  const count = Math.round(950 + r * r * 1.13);
  let state = (index + 1) * 8129;
  function rnd() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const dots = Array.from({ length: count }, (_, i) => {
    const grain = rnd(),
      strand = i % 11;
    const a = 2 * PI * rnd();
    // A continuous shell underneath eleven ribbons of stardust.
    let lat = Math.asin(2 * rnd() - 1);
    if (i % 5 < 3) {
      const base = (strand - 5) * 0.117;
      const curl = [
        0.09 * sin(3 * a + base * 3),
        0.26 * sin(2 * a + base * 2),
        0.22 * sin(2 * a + base * 4) + 0.1 * cos(a * 3),
        0.18 * sin(4 * a + base * 2),
      ][index];
      lat = base + curl + 0.052 * (rnd() + rnd() - 1);
    }
    const radius = 0.987 + 0.012 * rnd() - (i % 5 >= 3 ? 0.12 * rnd() ** 3 : 0);
    return { a, lat, rad: radius, grain, phase: rnd() * 2 * PI };
  });
  const tilt = [-0.42, 0.23, -0.53, 0.78][index];
  const c = cos(tilt),
    s = sin(tilt);
  return (time: number, deposit: Dot) => {
    const turn = time * [0.12, -0.19, 0.102, -0.085][index];
    const nod = 0.26 * sin(0.41 * time + index) + 0.21;
    const ca = cos(nod),
      sa = sin(nod);
    for (const { a, lat, rad, grain, phase } of dots) {
      const phi = lat + 0.048 * sin(a * 3 + time * 0.78 + lat * 3);
      const v = cos(phi) * rad,
        u = sin(phi) * rad;
      const x = v * cos(a + turn),
        d = v * sin(a + turn);
      const z = d * ca - u * sa,
        y = d * sa + u * ca;
      const px = x * c - y * s,
        py = y * c + x * s;
      const edge = 1 - Math.min(1, Math.abs(z));
      const glint = 0.77 + 0.23 * sin(phase + time * 1.32);
      const intensity =
        (0.25 + 0.75 * grain) *
        glint *
        (0.45 + 0.64 * edge + 0.28 * px - 0.26 * py) *
        (z < 0 ? 0.31 : 1);
      deposit(
        px,
        py,
        0.29 + 0.21 * grain + 0.52 * grain ** 14,
        Math.min(1, intensity),
        grain > 0.94,
      );
    }
  };
}

export function paintWorlds(
  canvas: HTMLCanvasElement,
  worlds: World[],
  theme: number,
  paused: boolean,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const shapes = worlds.map((p, i) => surface(i, p.radius));
  const palette = colors(theme);
  let id = 0,
    prior = -100,
    visible = true,
    elapsed = 0;
  const draw = (now: number) => {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = width / 360,
      d = Math.min(2.5, devicePixelRatio || 1);
    if (
      canvas.width !== Math.round(width * d) ||
      canvas.height !== Math.round(height * d)
    ) {
      canvas.width = Math.round(width * d);
      canvas.height = Math.round(height * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";
    const t = now * 0.001;
    worlds.forEach(({ x, y, radius }, i) => {
      const cx = x * width,
        cy = y * height,
        r = radius * scale,
        col = palette[i];
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.27);
      halo.addColorStop(0, col + "09");
      halo.addColorStop(0.67, col + "18");
      halo.addColorStop(0.78, col + "32");
      halo.addColorStop(1, col + "00");
      ctx.globalAlpha = 1;
      ctx.fillStyle = halo;
      ctx.fillRect(cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6);
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.55;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, 2 * PI);
      ctx.stroke();
      ctx.fillStyle = col;
      shapes[i](t, (px, py, grain, alpha, hot) => {
        const size = grain * scale * 1.65;
        ctx.globalAlpha = alpha;
        if (hot) ctx.fillStyle = "#fff8e9";
        ctx.fillRect(
          cx + px * r - size / 2,
          cy + py * r - size / 2,
          size,
          size,
        );
        if (hot) ctx.fillStyle = col;
      });
    });
  };
  function tick(now: number) {
    if (!visible || paused) return;
    if (now - prior >= 32) {
      elapsed += Math.min(60, now - prior);
      prior = now;
      draw(elapsed);
    }
    id = requestAnimationFrame(tick);
  }
  const resize = new ResizeObserver(() => draw(elapsed));
  resize.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(id);
    if (visible && !paused) id = requestAnimationFrame(tick);
  });
  visibility.observe(canvas);
  draw(0);
  return () => {
    resize.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(id);
  };
}
