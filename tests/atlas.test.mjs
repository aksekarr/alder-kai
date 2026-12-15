import test from "node:test";
import assert from "node:assert/strict";
import { family, ledger, visibleTo } from "../src/model.ts";
test("Family interests reconcile without double counting in all transfer states", () => {
  for (const phase of [0, 1, 2]) {
    const branches = family(phase);
    assert.deepEqual(
      branches.map((b) => b.value),
      [4420750, 1120000, 728391],
    );
    assert.equal(
      branches.reduce((sum, b) => sum + b.value, 0),
      ledger(phase).total,
    );
    assert.equal(visibleTo(branches[0], [])[0].value, ledger(phase).portfolio);
  }
});
test("Revocation removes only one viewer’s summary and preserves beneficial interests", () => {
  const branches = family(0);
  const names = [
    "Investment portfolio",
    "Ashford Family Trust",
    "Rowan Holdings",
  ];
  for (const removed of branches) {
    branches.forEach((b, i) => {
      const records = visibleTo(b, [removed.id]);
      assert.deepEqual(
        records.map((r) => r.name),
        b === removed ? [] : [names[i]],
      );
      if (records.length)
        assert.deepEqual(Object.keys(records[0]), ["name", "value", "stamp"]);
    });
    assert.deepEqual(branches, family(0));
  }
});
