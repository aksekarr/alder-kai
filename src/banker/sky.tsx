import { useRef, useEffect } from "react";

// Parametric dust bands, engraved petals and a graduated time scale.
export function Sky({ mode, paused }: { mode: number; paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      c = el.getContext("2d")!;
    let raf = 0,
      last = -100,
      seed = 42;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const dust = Array.from({ length: 14500 }, () => [
      rand(),
      rand(),
      rand(),
      rand(),
    ]);
    const tau = Math.PI * 2;
    function draw(now: number) {
      if (!paused) raf = requestAnimationFrame(draw);
      if (now - last < 40) return;
      last = now;
      const w = el.clientWidth,
        h = el.clientHeight,
        d = Math.min(2, devicePixelRatio);
      if (!w || !h) return;
      if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) {
        el.width = w * d;
        el.height = h * d;
      }
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, w, h);
      const t = paused ? 0 : now / 1000;
      function glow(x: number, y: number, r: number, col: string) {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, col);
        g.addColorStop(1, "transparent");
        c.fillStyle = g;
        c.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      function star(x: number, y: number, size: number) {
        glow(x, y, size * 3, "#ffc89399");
        c.fillStyle = "#fff6d6";
        c.fillRect(x - 0.45, y - size, 0.9, size * 2);
        c.fillRect(x - size * 0.6, y - 0.45, size * 1.2, 0.9);
        c.beginPath();
        c.arc(x, y, size * 0.19, 0, tau);
        c.fill();
      }
      if (mode === 0) {
        c.globalCompositeOperation = "lighter";
        const cx = w * 0.73,
          cy = h * 0.49;
        glow(cx, cy, h * 0.82, "#304b96aa");
        for (const [a, b, k, l] of dust.slice(0, 850)) {
          c.globalAlpha = k * 0.68;
          c.fillStyle = "#c5dfff";
          c.fillRect(a * w, b * h, l * 1.65, l * 1.65);
        }
        c.save();
        c.translate(cx, cy);
        c.rotate(-0.23);
        for (let j = 0; j < 6; j++) {
          c.beginPath();
          c.ellipse(
            0,
            0,
            h * (0.47 + j * 0.215),
            h * (0.118 + j * 0.054),
            0,
            0,
            tau,
          );
          c.strokeStyle = "#acccff4d";
          c.lineWidth = 0.6;
          c.stroke();
        }
        for (const [a, b, k, l] of dust) {
          const radius = 0.42 + 0.97 * b * b,
            theta = a * tau + (t * 0.085) / radius,
            spread = (k - 0.5) * (0.015 + 0.32 * l * l);
          const x = h * radius * Math.cos(theta),
            y =
              h *
              (radius * 0.25 * Math.sin(theta) +
                spread +
                0.038 * Math.sin(4 * theta + radius * 8 + t * 0.25));
          if (x * x + y * y < h * h * 0.092 && Math.sin(theta) < 0) continue;
          c.fillStyle = k > 0.79 ? "#ffb575" : "#89bcff";
          c.globalAlpha = (1 - b * 0.8) * (0.25 + k * 0.74);
          c.fillRect(x, y, 0.4 + l, 0.4 + l);
        }
        c.restore();
        c.globalAlpha = 1;
        c.globalCompositeOperation = "source-over";
        const g = c.createRadialGradient(
          cx - h * 0.17,
          cy + h * 0.25,
          0,
          cx,
          cy,
          h * 0.315,
        );
        g.addColorStop(0, "#090e2099");
        g.addColorStop(0.89, "#111c3544");
        g.addColorStop(0.99, "#afdaffdd");
        g.addColorStop(1, "#ffd3aa");
        c.beginPath();
        c.arc(cx, cy, h * 0.314, 0, tau);
        c.fillStyle = g;
        c.fill();
        for (let j = 0; j < 4; j++) {
          const a = j * 2.4 + t * 0.05,
            r = h * (0.47 + j * 0.215);
          star(
            cx + r * (Math.cos(a) * 0.974 + Math.sin(a) * 0.057),
            cy + r * (Math.sin(a) * 0.243 - Math.cos(a) * 0.228),
            j === 0 ? 14 : 7,
          );
        }
      } else if (mode === 1) {
        c.translate(w * 0.77, h * 0.56);
        c.rotate(-0.35);
        for (let j = 0; j < 9; j++) {
          c.rotate(tau / 9);
          const r = h * (0.47 + 0.14 * Math.cos(j * 3 + t * 0.24));
          for (let i = 0; i < 44; i++) {
            const s = i / 44;
            c.beginPath();
            c.moveTo(0, 0);
            c.bezierCurveTo(
              r * 0.6,
              -r * (0.6 - s * 0.65),
              r * 0.94,
              -r * 0.37,
              r * (1 + s * 0.17),
              0,
            );
            c.bezierCurveTo(r * 0.85, r * 0.48 * s, r * 0.5, r * 0.22, 0, 0);
            c.strokeStyle = i % 6 === 0 ? "#ab733984" : "#203c3870";
            c.lineWidth = 0.52;
            c.stroke();
          }
        }
        for (const [a, b, k] of dust.slice(0, 1300)) {
          c.fillStyle = "#a36930";
          c.globalAlpha = k;
          c.fillRect(
            Math.cos(t * 0.025 + a * tau) * h * b * 0.81,
            Math.sin(t * 0.025 + a * tau) * h * b * 0.81,
            k * 1.7,
            k * 1.7,
          );
        }
      } else {
        for (let i = 0; i <= 120; i++) {
          const x = (w * i) / 120;
          c.fillStyle = i % 10 ? "#426662" : "#aadcd0";
          c.fillRect(x, h - 24, 1, i % 10 ? -5 : -12);
        }
        for (const [a, b, k, l] of dust.slice(0, 6200)) {
          const u = (a + 0.018 * t) % 1,
            amp = Math.sin(u * Math.PI) ** 2;
          const y =
            h * 0.41 +
            amp *
              (h * 0.22 * Math.sin(12 * u + b * 3 + t * 0.3) +
                h * 0.1 * Math.sin(u * 26 - t * 0.6) +
                (k - 0.5) * l * 28);
          c.fillStyle = k > 0.9 ? "#ffdb92" : "#75f5d4";
          c.globalAlpha = 0.18 + b * 0.72;
          c.fillRect(w * u, y, l + 0.4, l + 0.4);
        }
        c.globalAlpha = 1;
        c.fillStyle = "#ffdb92";
        c.fillRect(w / 12, h * 0.15, 1, h * 0.73);
        star(w / 12, h * 0.42, 8);
      }
      c.globalAlpha = 1;
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    const ro = new ResizeObserver(() => {
      if (paused) {
        last = -100;
        draw(0);
      }
    });
    ro.observe(el);
    draw(0);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [mode, paused]);
  return <canvas ref={ref} aria-hidden="true" />;
}
