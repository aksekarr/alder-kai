import test from "node:test";
import assert from "node:assert/strict";
import {
  advance,
  seed,
  proposed,
  current,
  increase,
} from "../src/banker/case.ts";
import { ledger } from "../src/model.ts";
test("Proposed draw distinguishes facility availability and collateral cover", () => {
  assert.equal(current.available, 250000);
  assert.equal(current.headroom, 450000);
  assert.equal(increase, 100000);
  assert.equal(proposed, 1100000);
});
test("Request, response and referral precede the simulated offer. Acceptance alone does not draw funds", () => {
  const before = ledger(0, []);
  const sent = advance({ ...seed, stage: 0 }, 1);
  assert.throws(() => advance(sent, 5));
  const asked = advance(sent, 2);
  assert.throws(() => advance(asked, 3));
  const detailed = advance(asked, 3, { reply: "January" });
  assert.throws(() => advance(detailed, 4));
  const referred = advance(detailed, 4, {
    referral: "Internal",
    ack: "Thursday",
  });
  const accepted = advance(advance(advance(referred, 5), 6), 7);
  assert.equal(accepted.stage, 7);
  assert.throws(() => advance(accepted, 8));
  assert.deepEqual(ledger(0, []), before);
});

import {
  illustration,
  timing,
  terms,
  interest,
  progress,
  stepFor,
  reviewDays,
  reviewTime,
  netFlows,
  legacyReply,
} from "../src/banker/case.ts";
test("Seni only compares dates supplied by the client", () => {
  const c = { ...seed, reply: legacyReply, stage: 2 };
  assert.equal(timing(c), null);
  assert.equal(timing({ ...c, stage: 3 }).days, 6);
  assert.equal(timing({ ...c, stage: 3, reply: "Unknown" }), null);
  assert.equal(timing({ ...c, stage: 3, completion: "2027-02-29" }), null);
  assert.equal(timing({ ...c, stage: 3, completion: "2027-02-02" }).days, -5);
  assert.equal(timing({ ...c, stage: 3, completion: "2027-01-28" }).days, 0);
});
test("The same offer example spans 90 days at 5.25% on the new advance", () => {
  const example = illustration(seed);
  assert.deepEqual(
    illustration({ ...seed, stage: 3, completion: "2027-02-01" }),
    { start: "1 Feb 2027", end: "2 May 2027" },
  );
  assert.equal(terms.rate, 5.25);
  assert.equal(
    (Date.parse(example.end + " UTC") - Date.parse(example.start + " UTC")) /
      86400000,
    terms.days,
  );
  assert.equal(interest.toFixed(2), "4530.82");
  assert.deepEqual(
    stepFor.map((i) => progress[i]),
    [
      "Request",
      "Request",
      "Details",
      "Details",
      "Credit",
      "Credit",
      "Offer",
      "Accepted",
    ],
  );
});
test("Book reviews cross the year boundary and avoid weekends", () => {
  assert.ok(reviewTime("18 Dec") < reviewTime("19 Jan"));
  for (const d of reviewDays)
    assert.ok(
      [1, 2, 3, 4, 5].includes(new Date(reviewTime(d + " Feb")).getUTCDay()),
    );
  assert.equal(netFlows, 1240000);
});
import {
  callForecast,
  scaleDates,
  cushion,
  settlementNote,
} from "../src/banker/case.ts";
import { defaultSchedule } from "../src/model.ts";
test("Shared outlook accounts for planned spending and moves", () => {
  const early = callForecast(true, 0, defaultSchedule, []);
  assert.equal(early.before, 120750);
  assert.equal(early.gap, 64250);
  assert.equal(callForecast(false, 0, defaultSchedule, []).after, 75750);
  assert.equal(callForecast(true, 1, defaultSchedule, []).gap, 114250);
  assert.equal(callForecast(true, 0, [], []).gap, 39250);
  assert.equal(cushion, "8.3");
});
test("Days are proportional and settlement timing is checked against the illustrative maturity", () => {
  assert.deepEqual(
    scaleDates(["2027-01-21", "2027-01-22", "2027-01-28"]),
    [8, 20, 92],
  );
  const c = { ...seed, stage: 3, completion: "2027-01-22", reply: legacyReply };
  assert.match(settlementNote(c), /April/);
  assert.match(
    settlementNote({ ...c, settlement: "2027-04-30" }),
    /8 days after/,
  );
  assert.match(
    settlementNote({ ...c, settlement: "2027-04-16" }),
    /6 days before/,
  );
  assert.throws(() =>
    advance({ ...c, awaitingDate: true }, 4, { referral: "A", ack: "B" }),
  );
});
