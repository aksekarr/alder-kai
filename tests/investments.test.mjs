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
