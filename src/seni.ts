import { resolveSubject } from "./subjects";
import {
  activityContext,
  attribution,
  defaultSchedule,
  delivery,
  family,
  foreign,
  ledger,
  lombardDebt,
  lombardLimit,
  marginPosition,
  gbp,
  movements,
  outlook,
  purposes,
  saverRate,
  type Phase,
} from "./model";
import { instruments, lendingValue } from "./investments";
import { stored } from "./storage";
import { papers, subject } from "./Documents";
import { notices } from "./Lombard";
import { originalBooking } from "./OfficeWork";

export function urgentIssue(question: string) {
  const q = question.toLowerCase();
  if (
    /scam|fraud|phish|hacked|unauthori[sz]ed|don.t recogni[sz]e|do not recogni[sz]e|not my (payment|transaction)/.test(
      q,
    )
  )
    return "fraud";
  if (
    /card/.test(q) &&
    /lost|missing|stolen|stole|misplaced|can.t find|cannot find/.test(q)
  )
    return "card";
  return null;
}

export function briefing(topic: string, phase: Phase) {
  const data = ledger(phase);
  const { cash, card, savings, portfolio, availableCredit, total, currencies } =
    data;
  const { available, headroom } = marginPosition(lendingValue);
  const notice = notices.find((n) => n.topic === topic);
  const entry = activityContext(topic, phase)?.row;
  const branch = family(phase).find(
    (b) => topic === "Access · " + b.title + " · " + b.viewer,
  );
  const paper = papers(phase).find((p) => subject(p) === topic);
  const instrument = instruments.find((i) => i.name === topic);
  const allocation = purposes(phase).find((p) => p.name === topic);
  const position = [...data.accounts, ...data.holdings].find(
    (a) => a[0] === topic,
  );
  const booking = stored("booking", originalBooking());
  const context = resolveSubject(topic);
  const plan =
    context.kind === "scenario"
      ? context.plan
      : outlook(phase, false, stored("schedule", defaultSchedule));
  const next = plan.events.find(
    (e) => e.status === "Scheduled" && e.amount < 0,
  );
  const period = Number(topic.endsWith("11 Dec"));
  const { parts, delta, afterFlows } = attribution(period, phase);
  const change =
    "Since " +
    (period ? "11 Dec" : "30 Nov") +
    ", your wealth has changed by " +
    gbp(delta) +
    ". Excluding net external cash, the change was " +
    gbp(afterFlows) +
    ". " +
    parts.map((p) => p.name + " " + gbp(p.value)).join(" · ") +
    ".";
  const transfer = [
    "The £50,000 portfolio transfer hasn’t started.",
    "The £50,000 has left your current account. It’s in transit and still included once in total wealth.",
    "The £50,000 has arrived in portfolio cash. No investments were bought.",
  ][phase];
  const credit =
    "You owe " +
    gbp(card) +
    " on your credit card. You have " +
    gbp(availableCredit) +
    " available.";
  const balance =
    "You have " +
    gbp(cash) +
    " in your sterling current account and " +
    gbp(savings) +
    " in Flexi Saver.";
  const margin =
    "At the 15 Dec credit check, lending value was " +
    gbp(lendingValue) +
    " against " +
    gbp(lombardDebt) +
    " borrowed. That leaves " +
    gbp(headroom) +
    " of collateral headroom. Your " +
    gbp(lombardLimit) +
    " facility limit caps further borrowing at " +
    gbp(available) +
    ".";
  const wealth =
    "Total wealth is " +
    gbp(total) +
    ", including your share of the trust and company, less borrowing. Cash is live in the demo. Investments use the 14 Dec close.";
  const fx =
    "Your balances are " +
    foreign("EUR", currencies.EUR) +
    " and " +
    foreign("USD", currencies.USD) +
    ". The demo uses " +
    foreign("EUR", 1) +
    " and " +
    foreign("USD", 1) +
    " per pound.";
  const forecast =
    "With the capital call on " +
    plan.callDate +
    ", the lowest projected current account balance is " +
    gbp(plan.low.balance) +
    " on " +
    plan.low.date +
    ". This is a 90-day illustration.";
  const overseas =
    context.kind === "overseas" ? movements()[context.index] : null;
  function summary() {
    if (notice)
      return (
        "Closed notice · " +
        notice.date +
        ". " +
        notice.text +
        " " +
        notice.outcome
      );
    if (branch)
      return stored<string[]>("revoked", []).includes(branch.id)
        ? branch.viewer + " no longer has access to this summary."
        : branch.viewer + " has view-only access to " + branch.scope + ".";
    if (paper)
      return (
        paper.period +
        " · " +
        paper.summary +
        ". " +
        paper.lines
          .map(([name, v]) => name + " " + gbp(v))
          .slice(-2)
          .join(" · ")
      );
    if (overseas?.kind === "Overseas")
      return (
        foreign(overseas.currency, overseas.amount) +
        " to " +
        overseas.recipient +
        " · " +
        delivery[overseas.stage] +
        "."
      );
    if (entry)
      return (
        entry.date +
        " · " +
        entry.reference +
        " · " +
        gbp(entry.amount) +
        " · " +
        entry.status +
        "."
      );
    if (allocation)
      return gbp(allocation.value) + ". " + allocation.description;
    if (instrument)
      return (
        instrument.detail +
        " · " +
        gbp(instrument.price * instrument.units) +
        " at the 14 Dec close."
      );
    if (topic.startsWith("Lombard")) return margin;
    if (context.kind === "scenario" || topic === "Cash forecast")
      return forecast;
    if (topic === "Personal banking" || topic === "Debit card") return balance;
    if (topic === "Credit card") return credit;
    if (topic === "Currency accounts" || topic === "International payments")
      return fx;
    if (topic === "Transfer to portfolio cash" || topic === "In transit")
      return transfer;
    if (topic.startsWith("Wealth since")) return change;
    if (position)
      return gbp(position[1]) + " · " + position[2] + ". " + position[3];
    if (topic.startsWith("Portfolio"))
      return (
        "Your portfolio is worth " +
        gbp(portfolio) +
        ", including live cash and investments valued at the 14 Dec close."
      );
    return wealth;
  }
  const primary = notice
    ? "What happened with this notice?"
    : branch
      ? "Who can see this summary?"
      : paper
        ? "Summarise this document"
        : entry || overseas
          ? "Show me the payment details"
          : topic.startsWith("Lombard")
            ? "How much headroom do I have?"
            : topic === "Transfer to portfolio cash"
              ? "Where’s my £50,000?"
              : topic === "General enquiries"
                ? "What’s my total wealth?"
                : "Explain this screen";
  const suggestions = [
    primary,
    notice
      ? "What’s my current headroom?"
      : /account|banking|card|Saver/i.test(topic)
        ? "What’s my next scheduled payment?"
        : "What changed my wealth?",
    "When’s my meeting with Eleanor?",
  ];
  function answer(question: string) {
    const q = question.trim().toLowerCase();
    const issue = urgentIssue(q);
    if (issue)
      return (
        (issue === "card"
          ? "A missing card needs immediate attention."
          : "If you suspect fraud, don’t wait for a reply here.") +
        " Contact your bank now using its official app or a trusted number. This is a simulation. It can’t file a report or freeze a real card."
      );
    if (
      /should i|recommend|advi[cs]e|best way|is it safe|can i afford|would you|what if/.test(
        q,
      )
    )
      return "That needs personal judgement. I can include your question in a draft for Eleanor to review with you.";
    if (q === primary.toLowerCase() || /explain this|summarise this/.test(q))
      return summary();
    if (
      /\b(borrow|borrowing|loan|borrowings|draw down)\b|available credit|credit limit/.test(
        q,
      ) &&
      !/credit card/.test(q)
    ) {
      const amount = q.match(
        /\b(?:borrow|borrowing|loan(?: of)?|draw down)\s+(?:(?:another|an additional|a further|up to)\s+)?£?\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*(k|m)?\b/,
      );
      const requested = amount
        ? Number(amount[1].replaceAll(",", "")) *
          (amount[2] === "k" ? 1000 : amount[2] === "m" ? 1000000 : 1)
        : 0;
      if (Number.isSafeInteger(requested) && requested > available)
        return (
          "Your current facility has " +
          gbp(available) +
          " available. An additional " +
          gbp(requested) +
          " would exceed that by " +
          gbp(requested - available) +
          ". Eleanor can refer a limit increase to Credit for review. Approval is required."
        );
      return margin;
    }
    if (/meeting|appointment/.test(q))
      return booking.status === "Cancelled"
        ? "Your meeting was cancelled. You can rebook in Private Office."
        : booking.status +
            " · 16 December at " +
            booking.time +
            " · " +
            booking.format +
            ".";
    if (/freeze|unfreeze/.test(q))
      return "In Banking, tap Card beside your current account or credit card to see its controls. I can’t change them from chat.";
    if (/statement|documents/.test(q))
      return "Open Private Office and choose Documents. Select a statement to download its CSV.";
    if (/scheduled|upcoming|next payment/.test(q))
      return next
        ? next.name +
            " · " +
            gbp(-next.amount) +
            " scheduled for " +
            next.date +
            "."
        : "There are no scheduled outgoing payments in this demo.";
    if (/forecast|capital call/.test(q)) return forecast;
    if (/margin|lombard|headroom|collateral/.test(q))
      return notice && !/current|today|now/.test(q) ? summary() : margin;
    if (
      /\b(?:50,?000|50k)\b|transit|portfolio transfer/.test(q) ||
      (topic === "Transfer to portfolio cash" && q.includes("transfer"))
    )
      return transfer;
    if (/\bchanged?\b|changes|fees|performance/.test(q)) return change;
    if (/wealth|net worth/.test(q)) return wealth;
    if (/credit card|card balance/.test(q)) return credit;
    if (/currency|euro|dollar|exchange rate/.test(q)) return fx;
    if (/saver|savings/.test(q))
      return (
        "Flexi Saver holds " + gbp(savings) + " at " + saverRate + "% AER."
      );
    if (/portfolio/.test(q))
      return "Your investment portfolio is " + gbp(portfolio) + ". " + transfer;
    if (/balance|available cash|how much cash/.test(q)) return balance;
    return "I can’t verify that in this demo. You can ask Eleanor directly or try one of the questions below.";
  }
  return { suggestions, answer };
}
