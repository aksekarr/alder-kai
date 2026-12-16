const tau = Math.PI * 2;
export function surface(
  canvas: HTMLCanvasElement,

  accent: string,
) {
  const ctx = canvas.getContext("2d")!;
  const ratio = Math.min(3, Math.max(2, devicePixelRatio));
  canvas.width = 340 * ratio;
  canvas.height = 248 * ratio;
  ctx.scale(ratio, ratio);
  ctx.translate(170, 124);

  let seed = 101;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 4100 }, () => [
    random(),
    random(),
    random(),
    random(),
  ]);
  const light = "#fff6e6";
  function pin(x: number, y: number, r: number, alpha: number, color = accent) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }
  function fire(x: number, y: number, r = 2.1) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r * 9);
    gradient.addColorStop(0, accent + "da");
    gradient.addColorStop(0.25, accent + "42");
    gradient.addColorStop(1, accent + "00");
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient;
    ctx.fillRect(x - 9 * r, y - 9 * r, 18 * r, 18 * r);
    pin(x, y, r, 1, light);
  }
  function line(points: number[][], a: number, w = 0.55, c = accent) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.lineWidth = w;
    ctx.globalAlpha = a;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
  const path = (count: number, point: (u: number) => number[]) =>
    Array.from({ length: count + 1 }, (_, i) => point(i / count));
  return { stars, light, pin, line, fire, path, animate };
  function animate(
    draw: (time: number) => void,
    still: boolean,
    clock: { current: number },
  ) {
    let id = 0,
      last = -100,
      seconds = clock.current;
    function frame(now: number) {
      if (now - last >= 40) {
        if (!still) seconds += Math.min(0.06, (now - last) / 1000);
        clock.current = seconds;
        last = now;
        ctx.clearRect(-170, -124, 340, 248);
        draw(seconds);
      }
      if (!still) id = requestAnimationFrame(frame);
    }
    function start() {
      cancelAnimationFrame(id);
      if (!document.hidden) frame(performance.now());
    }
    start();
    document.addEventListener("visibilitychange", start);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("visibilitychange", start);
    };
  }
}
export function tide(
  canvas: HTMLCanvasElement,
  accent: string,
  still: boolean,
  clock: { current: number },
  cover: number,
) {
  const { stars, light, pin, line, fire, path, animate } = surface(
    canvas,
    accent,
  );
  const { sin, cos, PI, pow } = Math;
  function field(t: number) {
    const at = (u: number) => -153 + 306 * u;
    for (let j = 0; j < 38; j++) {
      line(
        path(168, (u) => [
          at(u),
          26 +
            sin(PI * u) *
              (44 * sin(t * 0.27 + u * 5 + j * 0.126) +
                16 * cos(u * 10 - j * 0.056 + t * 0.32)),
        ]),
        0.13,
        0.42,
      );
    }
    for (const [u, v, w, s] of stars) {
      const a = sin(PI * u);
      const z = v * tau + u * 5 + t * 0.27;
      const y =
        26 +
        a *
          (44 * sin(z) +
            16 * cos(u * 10 - v * 2 + t * 0.32) +
            (w - 0.5) * pow(s, 4) * 52);
      pin(
        at(u),
        y,
        0.27 + s * 0.59,
        (u < cover ? 0.33 : 0.14) * (1 + 0.75 * cos(z)) + 0.12,
        u < cover ? accent : light,
      );
    }
    line(
      [
        [-153, 26],
        [153, 26],
      ],
      0.44,
      0.8,
      light,
    );
    line(
      [
        [-153, 26],
        [at(cover), 26],
      ],
      1,
      1.6,
    );
    for (let i = 0; i <= 80; i++) {
      let x = at(i / 80);
      line(
        [
          [x, 91],
          [x, i % 20 === 0 ? 103 : i % 4 === 0 ? 99 : 95],
        ],
        0.55,
        0.8,
      );
    }
    const x = at(cover);
    line(
      [
        [x, -41],
        [x, 103],
      ],
      0.94,
      0.8,
      light,
    );
    fire(x, 26, 3);
    for (const x of [-153, 153]) fire(x, 26, 1.6);
  }
  return animate(field, still, clock);
}
