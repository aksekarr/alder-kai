import test from "node:test";
import assert from "node:assert/strict";
import {
  openingSavings,
  ledger,
  canMove,
  currencyBalances,
} from "../src/model.ts";
import { save, stored, subscribe } from "../src/persistence.ts";
test("Existing savings histories keep their split. New withdrawals cannot spend the euro reserve", () => {
  const old = [{ kind: "Withdraw", amount: 22000 }];
  assert.equal(openingSavings(old), 25000);
  assert.equal(ledger(0, old).savings, 3000);
  assert.equal(currencyBalances(old).EUR, 0);
  assert.equal(ledger(0, old).total, ledger(0, []).total);
  assert.equal(openingSavings([]), 20000);
  assert.equal(canMove(0, [], old[0]), false);
  assert.equal(canMove(0, [], { kind: "Withdraw", amount: 20000 }), true);
});
test("Snapshots publish once per change and reject stale ledger writes", () => {
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
    },
  });
  let calls = 0;
  const unsubscribe = subscribe(() => calls++);
  try {
    const original = stored("movements", []);
    const next = [{ kind: "Save", amount: 500 }];
    assert.ok(save("movements", next, original));
    assert.equal(stored("movements", []), next);
    assert.equal(save("movements", [], original), false);
    assert.equal(calls, 1);
    data.clear();
    assert.equal(save("movements", next, next), false);
    assert.deepEqual(stored("movements", []), []);
  } finally {
    unsubscribe();
    delete globalThis.localStorage;
  }
});

test("Saved and legacy forecast conversations keep their original figures", async () => {
  const { scenarioSubject, resolveSubject } =
    await import("../src/subjects.ts");
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
    },
  });
  try {
    const base = scenarioSubject(0, true);
    save("movements", [{ kind: "Save", amount: 12000 }]);
    const custom = scenarioSubject(0, true);
    assert.equal(resolveSubject(custom).plan.opening, 138000);
    save("movements", [{ kind: "Save", amount: 250 }]);
    assert.equal(resolveSubject(base).plan.opening, 150000);
    assert.equal(resolveSubject(custom).plan.opening, 138000);
    const key = "ak.main.scenario." + custom;
    data.set("ak.main.scenario." + base + "1", data.get(key));
    data.delete(key);
    assert.equal(resolveSubject(custom).plan.opening, 138000);
  } finally {
    delete globalThis.localStorage;
  }
});
test("Restricted storage still lets the user hide balances without claiming a transfer was saved", () => {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw Error("Storage unavailable");
    },
  });
  try {
    assert.ok(save("hide", true));
    assert.equal(stored("hide", false), true);
    assert.equal(save("phase", 1), false);
    assert.equal(stored("phase", 0), 0);
  } finally {
    delete globalThis.localStorage;
  }
});
