import test from "node:test";
import assert from "node:assert/strict";
import { layout, surface } from "../src/art/worlds.ts";
import { purposes } from "../src/model.ts";
const groups = (phase) => purposes(phase).map((g) => g.value);
test("Area equals the gross asset fraction in every phase. Privacy removes proportions.", () => {
  for (const phase of [0, 1, 2]) {
    const values = groups(phase);
    const chart = layout(values, false);
    const totalArea = chart.reduce((s, w) => s + w.radius ** 2, 0);
    chart.forEach((w, i) =>
      assert(Math.abs(w.radius ** 2 / totalArea - values[i] / 6523391) < 1e-10),
    );
    const privateChart = layout(values, true);
    assert(privateChart.every((w) => w.radius === 36 && w.share === null));
    assert.deepEqual(chart, layout(groups(0), false));
  }
});
test("Labels and circles have space at narrow phone and tablet widths", () => {
  for (const screen of [320, 375, 390, 430, 496]) {
    for (const hidden of [true, false]) {
      const k = ((screen - 12) * 0.9) / 360;
      const boxes = layout(groups(0), hidden).map(({ x, y, radius }) => {
        const cx = x * 360 * k,
          cy = y * 384 * k,
          r = radius * k,
          half = Math.max(58 * k, r);
        return {
          left: cx - half,
          right: cx + half,
          top: cy - r,
          bottom: cy + r + (screen <= 370 ? 48 : 57),
        };
      });
      boxes.forEach((a, i) => {
        assert(
          a.top >= 0 &&
            a.left >= 0 &&
            a.right <= 360 * k &&
            a.bottom <= 384 * k,
        );
        for (const b of boxes.slice(i + 1))
          assert(
            a.bottom < b.top ||
              a.top > b.bottom ||
              a.right < b.left ||
              a.left > b.right,
          );
      });
    }
  }
});
test("All four rotating fields keep their projected radius stable", () => {
  for (const [i, w] of layout(groups(0), false).entries()) {
    const draw = surface(i, w.radius);
    for (const t of [0, 2, 10, 80]) {
      let n = 0;
      draw(t, (x, y, size, lum) => {
        n++;
        assert(x * x + y * y <= 1 && size > 0 && lum >= 0 && lum <= 1);
      });
      assert(n >= 950);
    }
  }
});
