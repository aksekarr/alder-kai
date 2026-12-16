import { stored } from "./persistence.ts";
// Existing sterling borrowing at all three demo valuations. The pledged
// securities already belong to the investment portfolio.
export const lombardDebt = 750000;
export const lombardLimit = 1000000;
export function marginPosition(lendingValue: number) {
  const headroom = lendingValue - lombardDebt;
  return {
    headroom,
    available: Math.max(0, Math.min(lombardLimit, lendingValue) - lombardDebt),
    usage: lombardDebt / lendingValue,
  };
}

export const transferPhase = { idle: 0, inTransit: 1, received: 2 } as const;
export type Phase = (typeof transferPhase)[keyof typeof transferPhase];
export type Position = [
  name: string,
  value: number,
  date: string,
  description: string,
];
export type Message = { topic: string; body: string };
export const quotes = [
  "I’ve prepared the two options we discussed for tomorrow’s meeting.",
  "I can see your transfer is on its way. Let’s review the next steps tomorrow.",
  "Your cash has arrived. We can talk through the investment options tomorrow.",
];
export const money = (n: number, hidden: boolean) =>
  hidden
    ? "£ ••••••"
    : (n < 0 ? "−" : "") + "£" + Math.abs(n).toLocaleString("en-GB");
export const gbp = (amount: number) => money(amount, false);
export type Payee = { name: string; ending: string };
// Fixed demo rates in foreign minor units per pound. The ledger keeps
// whole sterling equivalents so reversing an exchange restores every penny.
export const fxRates = { EUR: 115, USD: 125 } as const;
export type Currency = keyof typeof fxRates;
export type Exchange = {
  kind: "Exchange";
  currency: Currency;
  amount: number;
  buy: boolean;
};
export function foreign(code: Currency, gbp: number) {
  return ((gbp * fxRates[code]) / 100).toLocaleString("en-GB", {
    style: "currency",
    currency: code,
  });
}
// Sterling equivalent carved out of the existing £25,000 savings allocation.
// Keep the old split for local histories which already spent those savings.
function initialEuroReserve(moves: Movement[]) {
  let saver = 25000;
  for (const m of moves) {
    if (m.kind === "Save") saver += m.amount;
    if (m.kind === "Withdraw") saver -= m.amount;
    if (saver < 5000) return 0;
  }
  return 5000;
}
export function openingSavings(moves = movements()) {
  return 25000 - initialEuroReserve(moves);
}
export function currencyBalances(moves = movements()) {
  const result = { EUR: initialEuroReserve(moves), USD: 0 };
  for (const m of moves)
    if (m.kind === "Exchange")
      result[m.currency] += m.buy ? m.amount : -m.amount;
    else if (m.kind === "Overseas" && m.local) result[m.currency] -= m.amount;
  return result;
}
export type Overseas = {
  kind: "Overseas";
  currency: Currency;
  amount: number;
  local: boolean;
  recipient: string;
  country: string;
  stage: Phase;
};
export const sendingFee = (m: Overseas) => (m.local ? 0 : 5);
export const delivery = ["Sent", "With receiving bank", "Delivered"] as const;
export const facilityLimit = 500000;
export const annualRate = 0.0525;
export function outstanding(moves = movements()) {
  return moves.reduce(
    (sum, m) =>
      sum +
      (m.kind === "Draw" ? m.amount : m.kind === "Principal" ? -m.amount : 0),
    250000,
  );
}
export type Movement =
  | Overseas
  | { kind: "Draw" | "Principal"; amount: number }
  | Exchange
  | { kind: "Save" | "Withdraw" | "Repay"; amount: number }
  | { kind: "Pay"; amount: number; payee: Payee; reference: string };
export const cardLimit = 30000;
export const saverRate = 3.25;
export const cardPurchases = [
  ["30 Nov", "The Marlow Hotel", 2380],
  ["29 Nov", "Aster Travel", 1450],
  ["28 Nov", "Linden Books", 420],
] as const;
export function movements(): Movement[] {
  return stored<Movement[]>("movements", []);
}
export function currentDelta(m: Movement) {
  if (m.kind === "Overseas") return m.local ? 0 : -m.amount - sendingFee(m);
  return m.kind === "Draw" ||
    m.kind === "Withdraw" ||
    (m.kind === "Exchange" && !m.buy)
    ? m.amount
    : -m.amount;
}
export function balances(phase: Phase, moves = movements()) {
  let cash = phase ? 100000 : 150000,
    savings = openingSavings(moves),
    card = cardPurchases.reduce((a, p) => a + p[2], 0);
  for (const m of moves) {
    cash += currentDelta(m);
    if (m.kind === "Repay") card -= m.amount;
    else if (m.kind === "Save" || m.kind === "Withdraw")
      savings -= currentDelta(m);
  }
  return { cash, savings, card, availableCredit: cardLimit - card };
}
export function canMove(phase: Phase, moves: Movement[], m: Movement) {
  // Only the existing history determines the opening split. A proposed
  // withdrawal must never unlock the £5,000 already allocated to euros.
  if (m.kind === "Withdraw" && m.amount > balances(phase, moves).savings)
    return false;
  const b = balances(phase, [...moves, m]);
  const debt = outstanding([...moves, m]);
  if (debt < 0 || debt > facilityLimit) return false;
  if (
    m.kind === "Overseas" &&
    m.local &&
    m.amount > currencyBalances(moves)[m.currency]
  )
    return false;
  return (
    Number.isSafeInteger(m.amount) &&
    (m.kind !== "Exchange" ||
      m.buy ||
      currencyBalances(moves)[m.currency] >= m.amount) &&
    m.amount > 0 &&
    Math.min(b.cash, b.savings, b.card) >= 0
  );
}
export const ledger = (phase: Phase, moves = movements()) => {
  const { cash, savings, card, availableCredit } = balances(phase, moves);
  const currencies = currencyBalances(moves);
  const foreignCash = currencies.EUR + currencies.USD;
  const transit = phase === transferPhase.inTransit ? 50000 : 0,
    received = phase === transferPhase.received ? 50000 : 0;
  const holdings: Position[] = [
    [
      "Global equities",
      2700000,
      "14 Dec close",
      "Diversified equity funds across developed and emerging markets.",
    ],
    [
      "Fixed income",
      1250000,
      "14 Dec close",
      "A mix of government and investment-grade corporate bonds.",
    ],
    [
      "Alternatives",
      400000,
      "14 Dec close",
      "Listed infrastructure and property funds.",
    ],
    [
      "Portfolio cash",
      150000 + received,
      "Live",
      received
        ? "Includes the £50,000 transfer. This is cash available to invest."
        : "Uninvested sterling cash held in your portfolio.",
    ],
  ];
  const portfolio = holdings.reduce((n, h) => n + h[1], 0);
  const accounts: Position[] = [
    [
      "Flexi Saver",
      savings,
      "Easy access · Sterling",
      "Personal savings available to transfer into your current account.",
    ],
    [
      "Credit card",
      -card,
      "Outstanding",
      "Only the amount owed reduces total wealth.",
    ],
    [
      "Current account",
      cash,
      "Live · Sterling",
      "Available sterling balance for everyday payments and transfers.",
    ],
    [
      "Investment portfolio",
      portfolio,
      "Investments at 14 Dec close · Cash live",
      "Your managed portfolio, including uninvested cash.",
    ],
    [
      "Lombard lending",
      -lombardDebt,
      "Secured by investments",
      "Pledged investments remain in your portfolio.",
    ],
    [
      "Ashford Family Trust",
      1120000,
      "14 Dec close",
      "Your attributed share of the family trust. Other beneficiaries’ shares are excluded.",
    ],
    [
      "Rowan Holdings",
      728391,
      "14 Dec close",
      "The estimated value of your interest in the family company.",
    ],
    [
      "Lending facility",
      -outstanding(moves),
      "Live · Outstanding",
      "Your outstanding borrowing is deducted once from total wealth.",
    ],
  ];
  if (foreignCash)
    accounts.push([
      "Currency accounts",
      foreignCash,
      "Sterling equivalent",
      "Euro and US dollar balances at fixed demo rates.",
    ]);
  if (transit)
    accounts.splice(1, 0, [
      "In transit",
      transit,
      "Current account → Portfolio cash",
      "Included in total wealth while awaiting credit.",
    ]);
  return {
    cash,
    foreignCash,
    currencies,
    savings,
    card,
    availableCredit,
    transit,
    received,
    holdings,
    accounts,
    portfolio,
    total: accounts.reduce((n, h) => n + h[1], 0),
  };
};

// A purpose is an allocation across underlying holdings. Portfolio subtotals
// never enter the allocation, and the lending facility remains separate.
export function purposes(phase: Phase) {
  const { accounts, holdings } = ledger(phase);
  const position = (name: string) => {
    const p = [...accounts, ...holdings].find((item) => item[0] === name);
    if (!p) throw Error("Unknown position " + name);
    return p;
  };
  const fixed = position("Fixed income");
  const portion = (amount: number): Position => [
    fixed[0],
    amount,
    "Part allocation · " + fixed[2],
    fixed[3],
  ];
  const group = (
    name: string,
    caption: string,
    description: string,
    parts: Position[],
  ) => ({
    name,
    caption,
    description,
    parts,
    value: parts.reduce((sum, p) => sum + p[1], 0),
  });
  const reserve = 650000;
  return [
    group(
      "Security",
      "Reserves for the unexpected",
      "Your cash reserves and part of your bond holdings. The bonds would need to be sold before you could spend the proceeds.",
      [
        position("Current account"),
        position("Flexi Saver"),
        ...accounts.filter((a) => a[0] === "Currency accounts"),
        ...(phase === 1 ? [position("In transit")] : []),
        position("Portfolio cash"),
        portion(reserve),
      ],
    ),
    group(
      "Lifestyle",
      "Future living costs",
      "The part of your fixed income portfolio set aside for planned spending.",
      [portion(fixed[1] - reserve)],
    ),
    group(
      "Growth",
      "Long-term investments",
      "Your global equities, alternatives and share of the family business. The company interest is an estimate and may take time to sell.",
      [
        position("Global equities"),
        position("Alternatives"),
        position("Rowan Holdings"),
      ],
    ),
    group(
      "Legacy",
      "For the next generation",
      "Your attributed interest in the family trust. The trust’s terms govern when and how it can be distributed.",
      [position("Ashford Family Trust")],
    ),
  ];
}

// Synthetic contributions. FX is the residual after local price changes,
// including the price/currency interaction. Internal cash movements net to zero.
export const comparisons = [
  { label: "Last review", date: "30 Nov", opening: 5460750 },
  { label: "Last check", date: "11 Dec", opening: 5520750 },
] as const;
const events = [
  {
    day: 2,
    kind: "External cash",
    source: "Ashford Consulting distribution",
    value: 40000,
  },
  { day: 10, kind: "Fees", source: "Portfolio management", value: -1219 },
  { day: 11, kind: "Markets", source: "Global equities", value: 23100 },
  { day: 11, kind: "Markets", source: "Fixed income", value: 4810 },
  { day: 11, kind: "Currency", source: "US dollar exposure", value: -6691 },
  { day: 14, kind: "Markets", source: "Global equities", value: -3100 },
  { day: 14, kind: "Markets", source: "Fixed income", value: 850 },
  { day: 14, kind: "Currency", source: "US dollar exposure", value: 641 },
];
export function attribution(period: number, phase: Phase, moves = movements()) {
  const start = comparisons[period];
  const records = events.filter((e) => e.day > (period ? 11 : 0));
  for (const m of moves)
    if (m.kind === "Pay")
      records.push({
        day: 15,
        kind: "External cash",
        source: m.payee.name,
        value: -m.amount,
      });
    else if (m.kind === "Overseas") {
      records.push({
        day: 15,
        kind: "External cash",
        source: m.recipient,
        value: -m.amount,
      });
      if (sendingFee(m))
        records.push({
          day: 15,
          kind: "Fees",
          source: "Overseas payment",
          value: -sendingFee(m),
        });
    }
  const parts = ["External cash", "Markets", "Currency", "Fees"].map((name) => {
    const entries = records.filter((e) => e.kind === name);
    return { name, entries, value: entries.reduce((s, e) => s + e.value, 0) };
  });
  const close = ledger(phase, moves).total;
  const delta = close - start.opening;
  return { start, parts, close, delta, afterFlows: delta - parts[0].value };
}

// Project only the personal current account. Day zero is 15 December 2026.
export type Schedule = {
  day: number;
  series?: string;
  frequency?: string;
  ending?: string;
  name: string;
  amount: number;
  reference: string;
}[];
export const defaultSchedule: Schedule = [
  { day: 22, name: "School fees", amount: -25000, reference: "" },
  { day: 78, name: "Property costs", amount: -18000, reference: "" },
];
const base = Date.UTC(2026, 11, 15);
export const paymentDay = (date: string) =>
  (Date.parse(date) - base) / 86400000;
// A standing order has a fixed number of instalments within the demo horizon.
export function instalments(day: number, frequency: string, count: number) {
  const first = new Date(base + day * 86400000);
  return Array.from({ length: count }, (_, i) => {
    if (frequency === "Weekly") return day + 7 * i;
    const month = first.getUTCMonth() + i;
    const last = new Date(
      Date.UTC(first.getUTCFullYear(), month + 1, 0),
    ).getUTCDate();
    return (
      (Date.UTC(
        first.getUTCFullYear(),
        month,
        Math.min(first.getUTCDate(), last),
      ) -
        base) /
      86400000
    );
  });
}
export function scenarioTitle(phase: Phase, early: boolean) {
  return (
    "Capital call · " +
    (early ? "21 Jan" : "4 Feb") +
    (phase ? " · After debit" : "")
  );
}
export function outlook(
  phase: Phase,
  early: boolean,
  schedule: Schedule = defaultSchedule,
  paymentNow = 0,
  moves = movements(),
) {
  const { cash, card } = ledger(phase, moves);
  const opening = cash - paymentNow;
  const callDate = early ? "21 Jan" : "4 Feb";
  const topic = scenarioTitle(phase, early);
  let balance = opening;
  const events = [
    ...(card
      ? [
          {
            day: 14,
            date: "29 Dec",
            name: "Card repayment",
            key: "card",
            reference: "",
            status: "Assumed in full",
            amount: -card,
          },
        ]
      : []),
    ...schedule.map((e, i) => ({
      ...e,
      key: String(i),
      date: new Date(base + e.day * 86400000).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
      status: "Scheduled",
    })),
    {
      day: early ? 37 : 51,
      date: callDate,
      name: "Capital call",
      key: "Capital call",
      reference: "",
      status: early ? "What if" : "Expected",
      amount: -185000,
    },
    {
      day: 44,
      date: "28 Jan",
      name: "Bond maturity",
      key: "Bond maturity",
      reference: "",
      status: "Expected",
      amount: 140000,
    },
  ]
    .sort((a, b) => a.day - b.day)
    .map((e) => ({ ...e, balance: (balance += e.amount) }));
  const low = events.reduce((a, b) => (a.balance < b.balance ? a : b));
  const recovery = events.find((e) => e.day > low.day && e.balance >= 0);
  const gapDays = low.balance < 0 && recovery ? recovery.day - low.day : 0;
  return { opening, events, low, gapDays, closing: balance, topic, callDate };
}

// Synthetic sharing grants cover this client’s summaries only.
export function family(phase: Phase) {
  const { accounts } = ledger(phase);
  const trust = accounts.find((a) => a[0] === "Ashford Family Trust")!;
  const company = accounts.find((a) => a[0] === "Rowan Holdings")!;
  const own = accounts.filter((a) => a !== trust && a !== company);
  const portfolio = own.find((a) => a[0] === "Investment portfolio")!;
  return [
    {
      id: "personal",
      label: "Personal",
      title: "Personal accounts",
      role: "Account holder",
      value: own.reduce((n, a) => n + a[1], 0),
      explanation:
        "Your current account, currency accounts, savings and portfolio, less card debt, revolving credit and Lombard borrowing. Any cash in transit is included once.",
      viewer: "Maya Ashford",
      relationship: "Partner",
      scope: "Portfolio total",
      shared: [portfolio],
    },
    {
      id: "trust",
      label: "Trust",
      title: trust[0],
      role: "Beneficiary",
      value: trust[1],
      explanation:
        "Only your attributed interest counts here. The trustees decide on distributions.",
      viewer: "Clara Ashford",
      relationship: "Sister · Co-beneficiary",
      scope: "Your attributed interest",
      shared: [trust],
    },
    {
      id: "company",
      label: "Company",
      title: company[0],
      role: "Shareholder",
      value: company[1],
      explanation:
        "This is the estimated value of your shares. The company’s own funds stay separate.",
      viewer: "Jon Bell",
      relationship: "Accountant",
      scope: "Your share valuation",
      shared: [company],
    },
  ];
}
export function visibleTo(
  branch: ReturnType<typeof family>[number],
  revoked: string[],
) {
  return revoked.includes(branch.id)
    ? []
    : branch.shared.map(([name, value, stamp]) => ({ name, value, stamp }));
}

export type CashBook = "Current account" | "Portfolio cash";
export const cashBooks: CashBook[] = ["Current account", "Portfolio cash"];
export function cashActivity(
  book: CashBook,
  phase: Phase,
  moves = movements(),
  transferIndex = stored("transferIndex", 0),
) {
  const current = book === "Current account";
  const november: [number, string, string, number][] = current
    ? [
        [3, "Hawthorn Estates", "Rental income", 8000],
        [6, "Westmere School", "Music tuition", -740],
        [12, "Northbank Insurance", "Home insurance", -1260],
        [17, "Linden Architects", "Garden studio", -8500],
        [20, "Ashford Consulting", "Salary", 12000],
        [23, "Marley & Finch", "Legal fees", -3520],
        [27, "Alder Kai credit card", "Card repayment", -3980],
      ]
    : [
        [5, "Sterling bond", "Coupon", 3250],
        [16, "Global equities", "Dividend", 4200],
        [26, "Portfolio management", "November fee", -1231],
      ];
  const opening = current ? 108000 : 145000;
  let running = opening;
  const posted = november.map(([day, name, reference, amount]) => ({
    id: "AK-" + (current ? "C" : "P") + "11" + String(day).padStart(2, "0"),
    date: day + " Nov",
    name,
    reference,
    amount,
    balance: (running += amount),
    status: "Completed",
  }));
  const decOpening = running;
  const record = events.find(
    (e) => e.kind === (current ? "External cash" : "Fees"),
  )!;
  posted.push({
    id: current ? "AK-C1202" : "AK-P1210",
    date: record.day + " Dec",
    name: record.source,
    reference: current ? "Distribution" : "December fee",
    amount: record.value,
    balance: (running += record.value),
    status: "Completed",
  });
  const history = current ? moves : [];
  const split =
    phase && current && Number.isInteger(transferIndex)
      ? Math.max(0, Math.min(history.length, transferIndex))
      : history.length;
  const append = (m: Movement, i: number) => {
    const amount = currentDelta(m);
    if (!amount) return;
    const loan = m.kind === "Draw" || m.kind === "Principal";
    posted.push({
      id: "AK-B" + (i + 1),
      date: "15 Dec",
      name:
        m.kind === "Overseas"
          ? m.recipient
          : loan
            ? "Lending facility"
            : m.kind === "Exchange"
              ? m.currency + " account"
              : m.kind === "Pay"
                ? m.payee.name
                : m.kind === "Repay"
                  ? "Credit card"
                  : "Flexi Saver",
      reference:
        m.kind === "Overseas"
          ? foreign(m.currency, m.amount) + " · £5 fee"
          : loan
            ? m.kind === "Draw"
              ? "Drawdown"
              : "Principal repayment"
            : m.kind === "Exchange"
              ? "Exchange · " + foreign(m.currency, m.amount)
              : m.kind === "Pay"
                ? m.reference || "Payment"
                : m.kind === "Repay"
                  ? "Card repayment"
                  : "Internal transfer",
      amount,
      balance: (running += amount),
      status: m.kind === "Overseas" ? delivery[m.stage] : "Completed",
    });
  };
  history.slice(0, split).forEach(append);
  if (phase && (current || phase === 2)) {
    const amount = current ? -50000 : 50000;
    posted.push({
      id: "AK-T1215",
      date: "15 Dec",
      name: current ? "Portfolio cash" : "Current account",
      reference: "Internal transfer",
      amount,
      balance: (running += amount),
      status: phase === 1 ? "In transit" : "Completed",
    });
  }
  history.slice(split).forEach((m, i) => append(m, i + split));
  return { opening, decOpening, closing: running, posted: posted.reverse() };
}
export type Entry = ReturnType<typeof cashActivity>["posted"][number];
export function findEntries(rows: Entry[], query: string, direction: string) {
  const key = query
    .trim()
    .toLowerCase()
    .replace(/[£,]/g, "")
    .replace("−", "-")
    .replace(/^\+/, "")
    .replace(/\.00$/, "");
  return rows.filter(
    (r) =>
      (direction === "All" ||
        (direction === "Money in" ? r.amount > 0 : r.amount < 0)) &&
      [r.name, r.reference, r.date, r.id, r.status, String(r.amount)].some(
        (s) => s.toLowerCase().includes(key),
      ),
  );
}
export function statement(book: CashBook, phase: Phase, dec: boolean) {
  const { opening, decOpening, posted } = cashActivity(book, phase);
  const rows = posted
    .filter((r) => r.date.endsWith(dec ? "Dec" : "Nov"))
    .reverse();
  const start = dec ? decOpening : opening;
  const sum = (incoming: boolean) =>
    rows
      .filter((r) => r.amount > 0 === incoming)
      .reduce((n, r) => n + r.amount, 0);
  const incoming = sum(true),
    outgoing = sum(false),
    end = start + incoming + outgoing;
  const period = dec ? "1–15 December 2026" : "1–30 November 2026";
  const csv = [
    ["Alder Kai", "Demo statement", book, period],
    ["Opening GBP", start],
    ["Money in GBP", incoming],
    ["Money out GBP", -outgoing],
    ["Closing GBP", end],
    [],
    ["Date", "Name", "Reference", "ID", "Status", "Amount GBP", "Balance GBP"],
    ...rows.map((r) => [
      r.date + " 2026",
      r.name,
      r.reference,
      r.id,
      r.status,
      r.amount,
      r.balance,
    ]),
  ]
    .map((row) =>
      row
        .map(
          (value) =>
            '"' +
            String(value)
              .replace(/^(?=[=+@-])/, typeof value === "string" ? "'" : "")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  return { period, start, incoming, outgoing, end, rows, csv };
}

export function activitySubject(row: Entry) {
  return (
    (row.id === "AK-T1215" ? "Internal transfer" : row.name) + " · " + row.id
  );
}
export function activityContext(topic: string, phase: Phase) {
  for (const book of cashBooks) {
    const row = cashActivity(book, phase).posted.find(
      (r) => activitySubject(r) === topic,
    );
    if (row) return { book, row };
  }
}
