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
