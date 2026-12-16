import test from "node:test";
import assert from "node:assert/strict";
import {
  balances,
  canMove,
  ledger,
  cardLimit,
  cashActivity,
  statement,
  outlook,
  purposes,
} from "../src/model.ts";
test("Saver and card movements preserve net wealth without including unused credit", () => {
  const log = [];
  for (const [kind, amount] of [
    ["Save", 10000],
    ["Withdraw", 7500],
    ["Repay", 250],
    ["Repay", 4000],
  ]) {
    assert.ok(canMove(0, log, { kind, amount }));
    log.push({ kind, amount });
    for (const phase of [0, 1, 2]) {
      const b = ledger(phase, log);
      assert.equal(b.total, 5519141);
      assert.equal(b.card + b.availableCredit, cardLimit);
    }
  }
  assert.deepEqual(balances(0, log), {
    cash: 143250,
    savings: 22500,
    card: 0,
    availableCredit: 30000,
  });
  assert.equal(canMove(0, log, { kind: "Repay", amount: 1 }), false);
  assert.equal(canMove(0, log, { kind: "Withdraw", amount: 22501 }), false);
  assert.equal(canMove(1, log, { kind: "Save", amount: 100000 }), false);
});
test("Paying the card early reduces both current cash and the forecast repayment", () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const log = [{ kind: "Repay", amount: 1000 }];
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => (k.endsWith("movements") ? JSON.stringify(log) : "0"),
    },
  });
  try {
    const plan = outlook(0, false);
    assert.equal(plan.opening, 149000);
    assert.equal(plan.events.find((e) => e.key === "card").amount, -3250);
    assert.equal(plan.closing, 57750);
    assert.equal(statement("Current account", 0, true).end, 149000);
    log.push({ kind: "Repay", amount: 3250 });
    assert.equal(
      outlook(0, false).events.some((e) => e.key === "card"),
      false,
    );
    assert.equal(cashActivity("Current account", 2).closing, 95750);
    assert.equal(purposes(2)[0].value, 970750);
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
});
test("Currency exchanges reconcile statement, forecast, wealth and reverse limits", async () => {
  const { foreign, attribution, family } = await import("../src/model.ts");
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const log = [];
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => (key.endsWith("movements") ? JSON.stringify(log) : "0"),
    },
  });
  try {
    for (const phase of [0, 1, 2]) {
      const start = ledger(phase);
      const reserve = purposes(phase)[0].value;
      for (const currency of ["EUR", "USD"]) {
        const buy = { kind: "Exchange", amount: 10001, currency, buy: true };
        const sell = { ...buy, buy: false };
        assert.equal(canMove(phase, log, sell), false);
        assert.equal(
          canMove(phase, log, { ...buy, amount: start.cash + 1 }),
          false,
        );
        assert.ok(canMove(phase, log, buy));
        log.push(buy);
        const after = ledger(phase);
        assert.equal(after.total, start.total);
        assert.equal(after.foreignCash, start.foreignCash + 10001);
        assert.equal(after.cash, start.cash - 10001);
        assert.equal(after.savings, start.savings);
        assert.equal(
          after.currencies[currency],
          start.currencies[currency] + 10001,
        );
        assert.equal(outlook(phase, false).opening, after.cash);
        assert.equal(purposes(phase)[0].value, reserve);
        assert.equal(
          family(phase).reduce((total, item) => total + item.value, 0),
          start.total,
        );
        assert.equal(attribution(1, phase).delta, -1609);
        assert.equal(statement("Current account", phase, true).end, after.cash);
        assert.ok(
          cashActivity("Current account", phase).posted[0].reference.includes(
            foreign(currency, 10001),
          ),
        );
        assert.equal(
          canMove(phase, log, {
            ...sell,
            amount: start.currencies[currency] + 10002,
          }),
          false,
        );
        assert.ok(canMove(phase, log, sell));
        log.push(sell);
        assert.deepEqual(ledger(phase), start);
        assert.equal(statement("Current account", phase, true).end, start.cash);
      }
    }
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
});
