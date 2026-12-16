import test from "node:test";
import assert from "node:assert/strict";
import {
  decodeRoute,
  encodeRoute,
  owner,
  paymentRoutes,
  products,
} from "../src/routes.ts";
import { stored } from "../src/persistence.ts";
import { ledger, foreign, attribution, cashActivity } from "../src/model.ts";
import { collateral, pledged } from "../src/investments.ts";

test("Portfolio links round-trip and never contain a conversation or document reference", () => {
  for (const [path, tab, view, lens] of [
    ["#/wealth/changed", "Wealth", "changes", "Holdings"],
    ["#/wealth/family-atlas", "Wealth", "overview", "Family Atlas"],
    ["#/wealth/purpose", "Wealth", "overview", "Purpose"],
    ["#/wealth/lombard-lending", "Wealth", "Lombard lending", "Holdings"],
    ["#/private-office/documents", "Private Office", "documents", "Holdings"],
  ]) {
    assert.deepEqual(decodeRoute(path), { tab, view, lens });
    assert.equal(encodeRoute(tab, view, lens), path);
  }
  assert.equal(
    encodeRoute("Private Office", "documents:AK-ES-1215", "Holdings"),
    "#/private-office/documents",
  );
  assert.equal(decodeRoute("#/private-office/clients/unknown"), undefined);
});
test("All payment actions and products route to their own Banking view", () => {
  for (const view of [...Object.keys(paymentRoutes), ...products]) {
    const tab = owner(view, "Wealth");
    assert.equal(tab, "Banking");
    assert.equal(decodeRoute(encodeRoute(tab, view, "Holdings")).view, view);
  }
});
test("Stored numeric settings validate by key, including transfer offsets above two", () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => "7" },
  });
  try {
    assert.equal(stored("theme", 1), 1);
    assert.equal(stored("phase", 0), 0);
    assert.equal(stored("transferIndex", 0), 7);
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
});
test("Euro reserve and everyday borrowing reconcile with the same opening total", () => {
  const l = ledger(0, []);
  assert.equal(foreign("EUR", l.currencies.EUR), "€5,750.00");
  assert.equal(l.savings + l.cash + l.foreignCash, 175000);
  assert.equal(l.total, 5519141);
  const bonds = collateral
    .filter((p) => p.group === "Fixed income")
    .reduce((n, p) => p.market + n, 0);
  assert.equal(bonds, 570000);
  assert.equal(pledged - bonds, 1430000);
});
test("External payments alter net flows without becoming investment losses", () => {
  const moves = [
    {
      kind: "Pay",
      payee: { name: "Test", ending: "1234" },
      reference: "School",
      amount: 12000,
    },
  ];
  const a = attribution(0, 1, moves);
  assert.equal(a.afterFlows, 18391);
  assert.equal(a.parts[0].value, 28000);
  assert.equal(a.delta, 46391);
  const book = cashActivity("Current account", 1, moves, 1);
  assert.equal(book.closing, 88000);
  assert.equal(book.posted[0].id, "AK-T1215");
});
