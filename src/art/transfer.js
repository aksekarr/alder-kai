export function drawTransfer(c, phase, theme, paused, lightStart, origin) {
  let flowFrame = 0;
  const ctx = c.getContext("2d"),
    accent = getComputedStyle(document.body).getPropertyValue("--a").trim();
  const started = performance.now();
  const flowStart = origin.current.start ?? started - origin.current.held;
  origin.current = paused
    ? { start: null, held: started - flowStart }
    : { start: flowStart, held: 0 };
  if (paused) lightStart = null;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const smooth = (x) => {
    const v = clamp(x);
    return v * v * (3 - 2 * v);
  };
  const bright = ["#d6faff", "#ffe9ae", "#f9ddff"][theme];
  function frame(now) {
    if (!c.isConnected) return;
    const w = c.clientWidth,
      h = c.clientHeight,
      dpr = Math.min(devicePixelRatio, 2);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const t = (paused ? origin.current.held : now - flowStart) * 0.00055;
    const elapsed =
      lightStart === null ? 4 : Math.max(0, (now - lightStart) * 0.001);
    const front = clamp((elapsed - 0.18) / 2.65);
    const arrival = smooth((elapsed - 2.58) / 0.55);
    const ignition = smooth(elapsed / 0.32);
    ctx.globalCompositeOperation = "lighter";
    function dot(x, y, r, alpha, color = accent) {
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 3; i++) {
      const level =
        phase === 0 || i > phase
          ? 0
          : i === phase
            ? arrival
            : phase === 1
              ? ignition
              : 1;
      const x = w * (0.16 + 0.34 * i),
        y = h * 0.53;
      const halo = ctx.createRadialGradient(x, y, 0, x, y, 46);
      halo.addColorStop(0, level > 0.45 ? bright : accent);
      halo.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.12 + 0.12 * level;
      ctx.fillStyle = halo;
      ctx.fillRect(x - 46, y - 46, 92, 92);
      for (let j = 0; j < 310; j++) {
        const angle = j * 2.39996 + t * 0.29,
          r =
            (8 + Math.sqrt(j / 310) * 19) *
            (1 + 0.09 * Math.sin(angle * 3 + t + i));
        dot(
          x + r * Math.cos(angle),
          y + r * Math.sin(angle),
          0.38 + (j % 7) * 0.095,
          (i === 1 ? 0.25 : 0.52) * (1 - level) + 0.96 * level,
          level > 0.45 ? bright : accent,
        );
      }
    }
    for (let j = 0; j < 380; j++) {
      const s = j / 380,
        branch = Math.floor(j / 190),
        u = (j % 190) / 190;
      const level =
        branch < phase - 1
          ? 1
          : branch === phase - 1
            ? smooth((front - u) * 16 + arrival)
            : 0;
      const edge =
        branch === phase - 1
          ? Math.exp(-Math.pow((u - front) * 22, 2)) * Math.sin(Math.PI * front)
          : 0;
      dot(
        w * (0.16 + 0.68 * s),
        h * 0.53 + 6 * Math.sin(4 * Math.PI * s) * Math.cos(j * 3 + t),
        0.62 + edge * 0.43,
        0.23 + 0.63 * level + 0.13 * edge,
        level > 0.3 || edge > 0.3 ? bright : accent,
      );
    }
    // Sparse embers lift from the part of the filament that has just lit.
    if (phase && elapsed < 3.2) {
      for (let j = 0; j < 19; j++) {
        const birth = 0.07 + j * 0.047,
          life = (elapsed - 0.18 - birth * 2.65) / 0.56;
        if (life <= 0 || life >= 1) continue;
        const u = phase - 1 + birth + 0.04 * life;
        const x = w * (0.16 + 0.34 * u),
          y =
            h * 0.53 +
            Math.sin(j * 13.7) * 3 +
            (j % 2 ? 1 : -1) * life * (7 + 9 * Math.sin(j * 7.1) ** 2);
        const glow = Math.sin(Math.PI * life);
        dot(x, y, 2.4, 0.12 * glow, bright);
        dot(x, y, 0.62 + 0.5 * glow, 0.94 * glow, bright);
      }
    }
    if (!paused) flowFrame = requestAnimationFrame(frame);
  }
  frame(started);
  const observer = new ResizeObserver(() => {
    if (paused) frame(performance.now());
  });
  observer.observe(c);
  return () => {
    cancelAnimationFrame(flowFrame);
    observer.disconnect();
  };
}
