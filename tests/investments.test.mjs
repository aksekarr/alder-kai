import test from "node:test";
import assert from "node:assert/strict";
import { series, windows, marks, groupValue } from "../src/investments.ts";
import { ledger, attribution } from "../src/model.ts";
test("Fund and bond values reconcile with the portfolio through transfer and receipt", () => {
  for (const phase of [0, 1, 2]) {
    const { holdings, portfolio, received } = ledger(phase);
    for (const [name, value] of holdings.slice(0, -1))
      assert.equal(groupValue(name), value);
    assert.equal(portfolio - received, marks.at(-1)[1]);
  }
});
test("Returns agree with both wealth comparisons excluding outside deposits", () => {
  for (const period of [0, 1]) {
    const date = period ? "2026-12-11" : "2026-11-30";
    assert.equal(
      marks.at(-1)[1] - marks.find(([d]) => d === date)[1],
      attribution(period, 0).afterFlows,
    );
  }
  for (const period of Object.keys(windows)) {
    const data = series(period);
    assert.equal(data[0].percent, 0);
    assert.equal(data.at(-1).fraction, 1);
    assert.ok(data.every((p, i) => !i || data[i - 1].fraction < p.fraction));
  }
});

test("Only pledged units count towards lending value. Draw capacity is capped by the facility", async () => {
  const { instruments, collateral, pledged, lendingValue } =
    await import("../src/investments.ts");
  const { marginPosition, lombardDebt } = await import("../src/model.ts");
  for (const p of collateral) {
    const asset = instruments.find((i) => i.name === p.name);
    assert.ok(p.units <= asset.units);
    assert.equal(p.lending, (p.units * asset.price * p.rate) / 100);
  }
  assert.equal(pledged, 2000000);
  assert.equal(lendingValue, 1200000);
  assert.deepEqual(marginPosition(lendingValue), {
    headroom: 450000,
    available: 250000,
    usage: 0.625,
  });
  assert.equal(marginPosition(805000).available, 55000);
  assert.equal(marginPosition(715000).available, 0);
  assert.equal(marginPosition(715000).headroom, -35000);
  for (const phase of [0, 1, 2]) {
    const { accounts, total, portfolio } = ledger(phase);
    assert.equal(accounts.filter((a) => a[0] === "Lombard lending").length, 1);
    assert.equal(total + lombardDebt, 6269141);
    assert.equal(portfolio, phase === 2 ? 4550000 : 4500000);
  }
});
