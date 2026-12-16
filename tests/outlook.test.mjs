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
test("Aurora keeps both dates inside the same plot after a large future payment", async () => {
  const { scaleFor } = await import("../src/art/aurora.ts");
  const plans = [false, true].map((early) =>
    outlook(1, early, [
      { day: 29, amount: -900000, name: "Test payment", reference: "" },
    ]),
  );
  const y = scaleFor(plans);
  for (const plan of plans) {
    for (const e of plan.events) {
      assert.ok(y(e.balance) >= -87.001 && y(e.balance) <= 85.001);
      assert.equal(y(e.balance) > y(0), e.balance < 0);
    }
  }
  assert.equal(y(plans[0].closing), y(plans[1].closing));
});
