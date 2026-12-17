// A replay never resets the enquiry being explored outside the tour.
export const guided = new URLSearchParams(globalThis.location?.search).has(
  "guide",
);
export const replayKey = "guide.finance.v1";
export const financeKey = guided ? replayKey : "finance.v1";
export const clientLink = (home: boolean) =>
  "?client" + (guided ? "&guide" : "") + (home ? "#/home" : "#/private-office");

export const cues = {
  request: [
    1,
    "Alexander needs £350,000 for a home. Open his property request to see what Eleanor knows about him.",
  ],
  profile: [
    2,
    "Alexander has investments, but how much can he borrow against them today? Open Property finance.",
  ],
  ask: [
    3,
    "His limit leaves £250,000 available. Ask Alexander when he needs the extra borrowing and how he’ll repay it.",
  ],
  switch: [
    3,
    "Continue as Alexander. Eleanor’s question is waiting in his Private Office.",
  ],
  reply: [
    3,
    "Check the purchase date and send the sample reply. Seni will use it to check for other payments due around completion.",
  ],
  sale: [
    5,
    "Eleanor needs to know when the sale proceeds will clear. Continue as Alexander.",
  ],
  date: [
    5,
    "When will the sale money arrive? Send an estimated date so Eleanor can check it against the repayment deadline.",
  ],
  returnedDate: [
    5,
    "Return to Eleanor to see whether the sale proceeds are expected in time.",
  ],
  return: [
    4,
    "Return to Eleanor. Seni can now compare the purchase date with payments due from Alexander’s account.",
  ],
  timing: [
    4,
    "Compare the early and expected dates below. Two weeks can change whether Alexander has enough cash. Then choose Review referral.",
  ],
  refer: [
    5,
    "The loan could fall due before the house sale pays out. Check the timing below, then send Credit the private referral and Alexander his update.",
  ],
  reviewedDate: [
    5,
    "Check the sale date against the repayment deadline. Send Credit the private referral and Alexander his update.",
  ],
  credit: [
    5,
    "Eleanor has promised an update. Simulate Credit’s response to see which conditions still need checking.",
  ],
  release: [
    6,
    "Credit has agreed to raise the limit, subject to checks. Review the terms and release the offer to Alexander.",
  ],
  phone: [
    6,
    "Continue as Alexander. The offer is now waiting on his Home screen.",
  ],
  offer: [
    7,
    "Open Eleanor’s offer to compare borrowing against the investments securing the loan.",
  ],
  terms: [
    7,
    "Those investments are the collateral. Compare the remaining buffer, then scroll down to review the terms and accept the demo offer.",
  ],
  done: [
    7,
    "Alexander has accepted. Documents and checks are still outstanding. No funds have moved.",
  ],
} as const;
export type Cue = keyof typeof cues;

export function clientCue(
  c: { stage: number; awaitingDate?: boolean; settlement?: string },
  offerOpen: boolean,
): Cue {
  if (c.stage === 7) return "done";
  if (c.stage === 6) return offerOpen ? "terms" : "offer";
  if (c.stage === 2) return "reply";
  if (c.awaitingDate) return "date";
  if (c.settlement) return "returnedDate";
  return "return";
}
