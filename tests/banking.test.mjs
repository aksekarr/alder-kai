import test from "node:test";
import assert from "node:assert/strict";
import {
  cashBooks,
  cashActivity,
  statement,
  ledger,
  findEntries,
  activityContext,
  activitySubject,
  defaultSchedule,
  paymentDay,
  outlook,
} from "../src/model.ts";
test("Cash entries, balances and statement exports agree across both books", () => {
  for (const phase of [0, 1, 2]) {
    const now = ledger(phase);
    for (const book of cashBooks) {
      const nov = statement(book, phase, false),
        dec = statement(book, phase, true);
      assert.equal(nov.end, dec.start);
      assert.equal(
        dec.end,
        book === "Current account" ? now.cash : now.holdings.at(-1)[1],
      );
      for (const period of [nov, dec]) {
        let balance = period.start;
        for (const row of period.rows) {
          balance += row.amount;
          assert.equal(row.balance, balance);
          assert.ok(period.csv.includes(row.id));
        }
        assert.equal(balance, period.end);
      }
    }
  }
});
test("Search matches names, references, amounts and direction", () => {
  const rows = cashActivity("Current account", 1).posted;
  assert.equal(
    findEntries(rows, "£40,000.00", "Money in")[0].name,
    "Ashford Consulting distribution",
  );
  assert.equal(findEntries(rows, "architects", "Money out").length, 1);
  assert.equal(findEntries(rows, "studio", "Money in").length, 0);
  assert.equal(findEntries(rows, "ak-t1215", "All")[0].status, "In transit");
  const subject = activitySubject(rows[0]);
  assert.equal(
    subject,
    activitySubject(cashActivity("Portfolio cash", 2).posted[0]),
  );
  assert.equal(activityContext(subject, 2).row.status, "Completed");
});
test("Scheduling changes projections and leaves actual balances untouched", () => {
  assert.equal(paymentDay("2027-03-15"), 90);
  const payment = {
    day: paymentDay("2026-12-21"),
    name: "Linden Architects",
    amount: -5000,
    reference: "",
  };
  const next = outlook(0, false, [...defaultSchedule, payment]);
  assert.equal(next.low.balance, 52750);
  assert.equal(next.opening, 150000);
  assert.equal(outlook(0, false).closing, 57750);
  assert.equal(
    outlook(0, true, [...defaultSchedule, payment]).low.balance,
    -69250,
  );
  assert.equal(outlook(0, false, []).closing, 100750);
});

test("Standing orders keep their original date after a short month", async () => {
  const { instalments } = await import("../src/model.ts");
  const dates = ["2026-12-31", "2027-01-31", "2027-02-28", "2027-03-31"].map(
    paymentDay,
  );
  assert.deepEqual(instalments(dates[0], "Monthly", 4), dates);
  assert.deepEqual(instalments(1, "Weekly", 3), [1, 8, 15]);
});

test("Immediate payments reconcile with preview, receipt, statement and wealth", async () => {
  const { attribution, canMove } = await import("../src/model.ts");
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const payment = {
    kind: "Pay",
    amount: 43000,
    payee: { name: "Rowan Studio", ending: "7000" },
    reference: "Design",
  };
  const log = [];
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => (key.endsWith("movements") ? JSON.stringify(log) : "0"),
    },
  });
  try {
    for (const phase of [0, 1, 2]) {
      log.length = 0;
      const before = ledger(phase);
      const preview = outlook(phase, false, defaultSchedule, payment.amount);
      assert.equal(
        canMove(phase, log, { ...payment, amount: before.cash + 1 }),
        false,
      );
      log.push(payment);
      const after = ledger(phase);
      assert.equal(after.total, before.total - payment.amount);
      assert.equal(after.savings, before.savings);
      assert.equal(after.card, before.card);
      assert.deepEqual(outlook(phase, false), preview);
      const row = cashActivity("Current account", phase).posted[0];
      assert.equal(row.id, "AK-B1");
      assert.equal(row.balance, after.cash);
      assert.equal(row.reference, "Design");
      assert.equal(statement("Current account", phase, true).end, after.cash);
      assert.equal(
        activityContext(activitySubject(row), phase).row.name,
        payment.payee.name,
      );
      for (const period of [0, 1]) {
        const change = attribution(period, phase);
        assert.equal(
          change.parts[0].value,
          (period ? 0 : 40000) - payment.amount,
        );
        assert.equal(change.afterFlows, period ? -1609 : 18391);
      }
    }
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
});
