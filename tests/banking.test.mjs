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
    "Sterling deposit",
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
  assert.equal(next.low.balance, 57000);
  assert.equal(next.opening, 150000);
  assert.equal(outlook(0, false).closing, 62000);
  assert.equal(
    outlook(0, true, [...defaultSchedule, payment]).low.balance,
    -65000,
  );
  assert.equal(outlook(0, false, []).closing, 105000);
});
