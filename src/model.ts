export type Phase = 0 | 1 | 2;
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
export const ledger = (phase: Phase) => {
  const cash = phase ? 100000 : 150000,
    transit = phase === 1 ? 50000 : 0,
    received = phase === 2 ? 50000 : 0;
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
      -250000,
      "Live · Outstanding",
      "Your outstanding borrowing is deducted once from total wealth.",
    ],
  ];
  if (transit)
    accounts.splice(1, 0, [
      "In transit",
      transit,
      "Current account → Portfolio cash",
      "Included in total wealth while awaiting credit.",
    ]);
  return {
    cash,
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
