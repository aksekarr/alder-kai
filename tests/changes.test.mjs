import test from "node:test";
import assert from "node:assert/strict";
import { attribution } from "../src/model.ts";
test("Both opening snapshots reconcile through each transfer state", () => {
  for (const phase of [0, 1, 2]) {
    for (const period of [0, 1]) {
      const { parts, close, delta, start, afterFlows } = attribution(
        period,
        phase,
      );
      assert.equal(close, 5519141);
      assert.equal(delta, period ? -1609 : 58391);
      assert.equal(afterFlows, period ? -1609 : 18391);
      assert.deepEqual(
        parts.map((p) => p.value),
        period ? [0, -2250, 641, 0] : [40000, 25660, -6050, -1219],
      );
      assert.equal(
        start.opening + parts.reduce((sum, p) => sum + p.value, 0),
        close,
      );
    }
  }
});
