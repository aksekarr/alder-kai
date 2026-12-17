import test from "node:test";
import assert from "node:assert/strict";
import { seed, advance } from "../src/banker/case.ts";
import { save, stored } from "../src/persistence.ts";
import * as independent from "../src/banker/guide.ts";

test("A guided replay shares the case across views and preserves the independent enquiry", async () => {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  const original = { ...seed, message: "My separate request" };
  assert.equal(save(independent.financeKey, original), true);
  globalThis.location = { search: "?banker&guide" };
  const desk = await import("../src/banker/guide.ts?desk");
  assert.equal(desk.clientLink(false), "?client&guide#/private-office");
  assert.equal(desk.clientLink(true), "?client&guide#/home");
  assert.equal(save(desk.replayKey, seed), true);
  assert.equal(save(desk.financeKey, advance(seed, 2)), true);
  globalThis.location.search = desk.clientLink(false).split("#")[0];
  const phone = await import("../src/banker/guide.ts?phone");
  assert.equal(stored(phone.financeKey, seed).stage, 2);
  assert.equal(save(desk.replayKey, seed), true);
  assert.equal(stored(phone.financeKey, seed).stage, 1);
  assert.deepEqual(stored(independent.financeKey, seed), original);
  assert.equal(independent.clientLink(true), "?client#/home");
});

test("The optional sale enquiry stays in the referral step across both views", () => {
  const { cues, clientCue } = independent;
  const request = { ...seed, stage: 3, awaitingDate: true };
  const reply = { ...request, awaitingDate: false, settlement: "2027-04-28" };
  const path = [
    "refer",
    "sale",
    clientCue(request, false),
    clientCue(reply, false),
    "reviewedDate",
    "credit",
  ];
  assert.deepEqual(
    path.map((key) => cues[key][0]),
    [5, 5, 5, 5, 5, 5],
  );
  assert.equal(clientCue({ stage: 6 }, false), "offer");
  assert.equal(clientCue({ stage: 6 }, true), "terms");
  assert.equal(clientCue({ stage: 7 }, true), "done");
});
