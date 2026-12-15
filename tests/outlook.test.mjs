import test from "node:test";
import assert from "node:assert/strict";
import { ledger, outlook } from "../src/model.ts";

test("Timing changes the funding gap, never the closing cash or current wealth", () => {
  for (const phase of [0, 1, 2]) {
    const planned = outlook(phase, false),
      early = outlook(phase, true);
    assert.equal(planned.opening, ledger(phase).cash);
    assert.equal(planned.low.balance, phase ? 12000 : 62000);
    assert.equal(planned.gapDays, 0);
    assert.equal(early.gapDays, 7);
    assert.equal(early.low.balance, phase ? -110000 : -60000);
    assert.equal(early.low.date, "21 Jan");
    assert.equal(early.events[2].balance, phase ? 30000 : 80000);
    assert.equal(early.closing, planned.closing);
    assert.equal(ledger(phase).total, 6248391);
    assert.notEqual(early.topic, planned.topic);
  }
});
