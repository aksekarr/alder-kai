import {
  outlook,
  type Phase,
  type Schedule,
  type Movement,
  lombardDebt,
  lombardLimit,
  marginPosition,
} from "../model.ts";
import { lendingValue } from "../investments.ts";
export const amount = 350000;
export const proposed = lombardDebt + amount;
export const increase = proposed - lombardLimit;
export const current = marginPosition(lendingValue);
export const stages = [
  "Draft",
  "New",
  "Awaiting client",
  "Details received",
  "With Lending",
  "Credit response",
  "Offer sent",
  "Accepted",
];
export const owners = [
  "Alexander",
  "Eleanor",
  "Alexander",
  "Eleanor",
  "Lending",
  "Eleanor",
  "Alexander",
  "Lending",
];
export const seed = {
  stage: 1,
  message:
    "I’m looking at a property and may need another £350,000 against my portfolio. Could we discuss what’s possible?",
  question:
    "Could you confirm the purchase date and repayment source, and share the property particulars?",
  reply: "",
  referral: "",
  ack: "",
  update: "",
};
export type Case = typeof seed & {
  completion?: string;
  awaitingDate?: boolean;
  settlement?: string;
};
export function advance(
  c: Case,
  next: number,
  changes: Partial<Omit<Case, "stage">> = {},
): Case {
  if (next !== c.stage + 1 || next >= stages.length)
    throw Error("Unexpected stage");
  if (c.awaitingDate) throw Error("Awaiting client reply");
  const result = { ...c, ...changes, stage: next };
  const required = [
    result.message,
    result.question,
    result.reply,
    result.referral,
    result.ack,
  ];
  if (required.slice(0, next < 4 ? next : 5).some((x) => !x.trim()))
    throw Error("Missing information");
  return result;
}

export const progress = ["Request", "Details", "Credit", "Offer", "Accepted"];
export const stepFor = [0, 0, 1, 1, 2, 2, 3, 4];
export const reviewDays = [8, 9, 10, 11, 12, 15, 16, 17];
export const reviewTime = (date: string) =>
  Date.parse(date + (date.endsWith("Dec") ? " 2026" : " 2027") + " UTC");
export const flows = [
  { label: "New relationships", amount: 1040000 },
  { label: "Additions by existing clients", amount: 870000 },
  { label: "Withdrawals", amount: -670000 },
];
export const netFlows = flows.reduce((n, f) => n + f.amount, 0);
export const legacyReply =
  "Completion is expected on 22 January. I plan to repay from the sale of my existing property in April.";
export const formatDay = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
export function timing(c: Case) {
  if (c.stage < 3) return null;
  const date = c.completion || (c.reply === legacyReply ? "2027-01-22" : "");
  if (
    !/^2027-0[12]-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    return null;
  const days = (Date.parse("2027-01-28") - Date.parse(date)) / 86400000;
  const label = formatDay(date);
  const insight =
    days > 0
      ? (days === 6
          ? "An early capital call on 21 Jan would fall one day before completion. "
          : "") +
        "The gilt matures " +
        days +
        " day" +
        (days === 1 ? "" : "s") +
        " after the " +
        label +
        " completion date."
      : days === 0
        ? "Completion and gilt maturity fall on the same day. Confirm when proceeds will clear."
        : "The gilt matures before completion on " +
          label +
          ", but after the possible early call.";
  return { date, label, days, insight };
}
export const terms = {
  rate: 5.25,
  days: 90,
};
export const interest = (((amount * terms.rate) / 100) * terms.days) / 365;

export function illustration(c: Case) {
  const iso = timing(c)?.date ?? "2027-01-22";
  const end = new Date(Date.parse(iso) + terms.days * 86400000)
    .toISOString()
    .slice(0, 10);
  return { start: formatDay(iso) + " 2027", end: formatDay(end) + " 2027" };
}

export const cushion = (
  (100 * (lendingValue - proposed)) /
  lendingValue
).toFixed(1);
export function callForecast(
  early: boolean,
  phase: Phase,
  schedule: Schedule,
  moves: Movement[],
) {
  const plan = outlook(phase, early, schedule, 0, moves);
  const index = plan.events.findIndex((e) => e.key === "Capital call");
  const call = plan.events[index];
  return {
    opening: plan.opening,
    prior: plan.events.slice(0, index),
    before: call.balance - call.amount,
    after: call.balance,
    gap: Math.max(0, -call.balance),
    date: call.date,
  };
}
export function scaleDates(dates: string[]) {
  const times = dates.map(Date.parse);
  const start = Math.min(...times);
  const range = Math.max(...times) - start;
  return times.map((t) => (range ? 8 + (84 * (t - start)) / range : 50));
}
export function settlementNote(c: Case) {
  const end = illustration(c).end;
  if (!c.settlement)
    return (
      "If the draw takes place on " +
      illustration(c).start +
      ", repayment falls on " +
      end +
      ". " +
      (/\bApril\b/i.test(c.reply)
        ? "The sale is expected in April, but proceeds could arrive after repayment is due."
        : "The date funds will be available is unconfirmed.")
    );
  const days = Math.round(
    (Date.parse(c.settlement) - Date.parse(end + " UTC")) / 86400000,
  );
  return (
    "Proceeds expected " +
    formatDay(c.settlement) +
    ", " +
    (days === 0
      ? "on the repayment date. Check clearance timing."
      : Math.abs(days) +
        " day" +
        (Math.abs(days) === 1 ? "" : "s") +
        (days > 0 ? " after " : " before ") +
        "repayment on " +
        end +
        ". " +
        (days > 0
          ? "Resolve the funding gap with Credit before drawdown."
          : "Confirm the contingency if the sale is delayed."))
  );
}
