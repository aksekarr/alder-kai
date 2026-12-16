import test from "node:test";
import assert from "node:assert/strict";
import {
  ledger,
  canMove,
  annualRate,
  facilityLimit,
  outstanding,
  attribution,
  cashActivity,
  statement,
  outlook,
  delivery,
} from "../src/model.ts";

function withBook(run) {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const moves = [];
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) =>
        key.endsWith("movements") ? JSON.stringify(moves) : "0",
    },
  });
  try {
    run(moves);
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
}
test("Repayment and drawdown update principal, cash, interest and limits without moving wealth", () =>
  withBook((log) => {
    for (const phase of [0, 1, 2]) {
      const start = ledger(phase),
        debt = outstanding();
      const repay = { kind: "Principal", amount: 10000 };
      const draw = { kind: "Draw", amount: 10000 };
      assert.equal(
        canMove(phase, log, { ...draw, amount: facilityLimit - debt + 1 }),
        false,
      );
      assert.equal(
        canMove(phase, log, { ...repay, amount: start.cash + 1 }),
        false,
      );
      assert.ok(canMove(phase, log, repay));
      log.push(repay);
      assert.equal(outstanding(), 240000);
      assert.equal(((outstanding() * annualRate) / 365).toFixed(2), "34.52");
      assert.equal(ledger(phase).total, start.total);
      assert.equal(outlook(phase, false).opening, start.cash - 10000);
      assert.equal(
        statement("Current account", phase, true).end,
        start.cash - 10000,
      );
      assert.ok(canMove(phase, log, draw));
      log.push(draw);
      assert.deepEqual(ledger(phase), start);
      assert.equal(statement("Current account", phase, true).end, start.cash);
      log.length = 0;
    }
  }));
test("Overseas tracking counts a sterling debit once and attributes the fee separately", () =>
  withBook((log) => {
    const start = ledger(0);
    const m = {
      kind: "Overseas",
      currency: "EUR",
      amount: 10000,
      recipient: "Atelier Marais",
      country: "France",
      local: false,
      stage: 0,
    };
    assert.equal(canMove(0, log, { ...m, amount: start.cash }), false);
    assert.ok(canMove(0, log, m));
    for (const stage of [0, 1, 2]) {
      log[0] = { ...m, stage };
      const row = cashActivity("Current account", 0).posted[0];
      assert.equal(row.status, delivery[stage]);
      assert.equal(row.id, "AK-B1");
      assert.equal(row.amount, -10005);
      assert.equal(ledger(0).total, start.total - 10005);
      assert.equal(outlook(0, false).opening, start.cash - 10005);
      assert.equal(attribution(1, 0).parts[3].value, -5);
      assert.equal(attribution(1, 0).parts[0].value, -10000);
    }
  }));
test("Matching currency payments debit only the funded currency account", () =>
  withBook((log) => {
    const start = ledger(1);
    const m = {
      kind: "Overseas",
      currency: "USD",
      amount: 1000,
      recipient: "Hudson Studio",
      country: "United States",
      local: true,
      stage: 0,
    };
    assert.equal(canMove(1, log, m), false);
    log.push({ kind: "Exchange", currency: "USD", amount: 1000, buy: true });
    assert.ok(canMove(1, log, m));
    const before = statement("Current account", 1, true);
    log.push(m);
    assert.deepEqual(statement("Current account", 1, true), before);
    assert.equal(ledger(1).currencies.USD, 0);
    assert.equal(ledger(1).total, start.total - 1000);
    assert.equal(canMove(1, log, m), false);
    assert.equal(attribution(1, 1).parts[3].value, 0);
  }));
