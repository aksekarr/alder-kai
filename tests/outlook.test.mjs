import test from "node:test";
import assert from "node:assert/strict";
import { ledger, outlook } from "../src/model.ts";

test("Timing changes the funding gap, never the closing cash or current wealth", () => {
  for (const phase of [0, 1, 2]) {
    const planned = outlook(phase, false),
      early = outlook(phase, true);
    assert.equal(planned.opening, ledger(phase).cash);
    assert.equal(planned.low.balance, phase ? 7750 : 57750);
    assert.equal(planned.gapDays, 0);
    assert.equal(early.gapDays, 7);
    assert.equal(early.low.balance, phase ? -114250 : -64250);
    assert.equal(early.low.date, "21 Jan");
    assert.equal(
      early.events.find((e) => e.name === "Bond maturity").balance,
      phase ? 25750 : 75750,
    );
    assert.equal(early.closing, planned.closing);
    assert.equal(ledger(phase).total, 5519141);
    assert.notEqual(early.topic, planned.topic);
  }
});
