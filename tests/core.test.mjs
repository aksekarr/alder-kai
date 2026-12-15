import test from "node:test";
import assert from "node:assert/strict";
import { ledger, money } from "../src/model.ts";
import { drawTransfer } from "../src/art/transfer.js";
test("Total includes cash in transit exactly once and excludes borrowing", () => {
  for (const phase of [0, 1, 2]) {
    const l = ledger(phase);
    assert.equal(l.total, 5519141);
    assert.equal(l.cash, [150000, 100000, 100000][phase]);
    assert.equal(l.transit, phase === 1 ? 50000 : 0);
    assert.equal(l.holdings[3][1], phase === 2 ? 200000 : 150000);
    assert.equal(l.portfolio, phase === 2 ? 4550000 : 4500000);
    assert.equal(money(l.total, true), "£ ••••••");
    assert.equal(money(l.total, false), "£5,519,141");
  }
});
export function sample(phase, ms, theme = 1) {
  const calls = [];
  let next;
  const ctx = {
    clearRect() {
      calls.length = 0;
    },
    setTransform() {},
    beginPath() {},
    fill() {},
    fillRect() {},
    createRadialGradient() {
      return { addColorStop() {} };
    },
    arc(x, y, r) {
      calls.push([x, y, r, this.globalAlpha, this.fillStyle]);
    },
  };
  const canvas = {
    isConnected: true,
    clientWidth: 420,
    clientHeight: 147,
    getContext: () => ctx,
  };
  Object.assign(globalThis, {
    document: { body: {} },
    getComputedStyle: () => ({ getPropertyValue: () => "#ffd198" }),
    requestAnimationFrame: (cb) => {
      next = cb;
    },
    cancelAnimationFrame: () => {},
    devicePixelRatio: 2,
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
  });
  const cleanup = drawTransfer(canvas, phase, theme, false, 0, {
    current: { start: 0, held: 0 },
  });
  next(ms);
  cleanup();
  return calls;
}
test("Sparks stay on the active branch and the last point lights on receipt", () => {
  for (const t of [0, 500, 1500, 2400, 3300]) {
    const review = sample(0, t),
      active = sample(1, t);
    assert.equal(review.length, 1310);
    assert.deepEqual(active.slice(620, 930), review.slice(620, 930));
    assert.deepEqual(active.slice(1120, 1310), review.slice(1120, 1310));
    if (t === 1500) {
      assert(active.length > 1310 && active.length <= 1320);
      assert(active[966][3] > 0.8);
      assert.equal(active[1080][3], 0.23);
      assert.equal(active[310][3], 0.25);
    }
  }
  assert.equal(sample(1, 3300).length, 1310);
  assert.equal(sample(1, 3300)[310][3], 0.96);
  assert.equal(sample(2, 3300)[620][3], 0.96);
});
import { purposes } from "../src/model.ts";
test("Each purpose reconciles through all three transfer phases", () => {
  for (const phase of [0, 1, 2]) {
    const groups = purposes(phase);
    assert.deepEqual(
      groups.map((g) => g.value),
      [975000, 600000, 3828391, 1120000],
    );
    const { accounts, holdings, total } = ledger(phase);
    const debt = accounts.filter((p) => p[1] < 0).reduce((n, p) => n + p[1], 0);
    assert.equal(
      groups.reduce((n, g) => n + g.value, debt),
      total,
    );
    for (const [name, value] of [...accounts, ...holdings]) {
      if (
        [
          "Investment portfolio",
          "Lending facility",
          "Lombard lending",
          "Credit card",
        ].includes(name)
      )
        continue;
      assert.equal(
        groups
          .flatMap((g) => g.parts)
          .filter((p) => p[0] === name)
          .reduce((n, p) => n + p[1], 0),
        value,
      );
    }
  }
});
