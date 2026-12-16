import { reviewDays } from "./case";
import {
  ledger,
  gbp,
  lombardLimit,
  lombardDebt,
  marginPosition,
} from "../model";
const ash = ledger(0, []);
export const people = [
  [
    "Alexander Ashford",
    "Ashford Family Trust · Rowan Holdings",
    "Keep funds available for a property purchase and the February capital call.",
    "Secure message before calls",
    "Annual review · 12 Mar",
    "Discussed timing of the capital call. Two dates prepared for tomorrow.",
  ],
  [
    "Mira Desai",
    "Desai Foundation · Arun Desai",
    "Agree the foundation’s annual grant schedule before the trustees meet.",
    "Calls before noon",
    "Identity review · 18 Dec",
    "Trustees asked for the revised grant schedule before Friday.",
  ],
  [
    "James Okafor",
    "Okafor Studio Ltd · Ada Okafor",
    "Separate the proceeds of the studio sale from personal income.",
    "Video meetings",
    "Annual review · 19 Jan",
    "Sale proceeds received. James wants quarterly income reporting.",
  ],
  [
    "Isabelle Laurent",
    "Laurent Family Office · Luc Laurent",
    "Coordinate sterling liquidity for school fees and a euro distribution.",
    "Secure messages in English",
    "Mandate review · 22 Dec",
    "Luc will join the next family office meeting as an observer.",
  ],
];
export const positions: [string, number, string][][] = [
  ash.accounts.map(([a, b, c]) => [a, b, c]),
  ...[
    [340000, 6200000, 2100000, -400000],
    [870000, 3200000, 1450000, 0],
    [525000, 9400000, 3300000, -1500000],
  ].map((row) =>
    row.map((n, i): [string, number, string] => [
      ["Cash", "Managed portfolio", "Family interests", "Borrowing"][i],
      n,
      i === 1 || i === 2 ? "14 Dec close" : "Live",
    ]),
  ),
];
const additional: [string, string, string, number, number, number, number][] = [
  [
    "Leila Farouk",
    "Farouk Foundation",
    "Fund next year’s arts programme",
    860000,
    11450000,
    2150000,
    900000,
  ],
  [
    "Hugo Mercer",
    "Mercer Estates",
    "Prepare for a farm succession meeting",
    285000,
    7450000,
    3650000,
    450000,
  ],
  [
    "Priya Raman",
    "Raman Family Trust",
    "Review education funding",
    410000,
    5950000,
    1450000,
    0,
  ],
  [
    "Theo Bennett",
    "Bennett Partners",
    "Plan for a partnership distribution",
    940000,
    13900000,
    1620000,
    850000,
  ],
  [
    "Naomi Chen",
    "Oriole Ventures",
    "Schedule a portfolio mandate review",
    480000,
    6800000,
    2800000,
    0,
  ],
  [
    "Oscar Silva",
    "Silva Family Office",
    "Review currency needs for Madrid",
    975000,
    19400000,
    4100000,
    1250000,
  ],
  [
    "Anika Shah",
    "Westway Holdings",
    "Discuss the next dividend payment",
    315000,
    7250000,
    1400000,
    0,
  ],
  [
    "Julian Reed",
    "Reed Family Trust",
    "Prepare the annual trust report",
    720000,
    12800000,
    3100000,
    700000,
  ],
];
additional.forEach(([n, f, p, c, a, i, b], j) => {
  people.push([
    n,
    f,
    p + ".",
    "Secure messages",
    "Annual review · " + reviewDays[j] + " Feb",
    "Agreed to revisit the family plan at the next annual review.",
  ]);
  positions.push([
    ["Cash", c, "Live"],
    ["Managed portfolio", a, "14 Dec close"],
    ["Family interests", i, "14 Dec close"],
    ["Borrowing", -b, "Live"],
  ]);
});
export const total = (id: number) =>
  gbp(positions[id].reduce((a, b) => a + b[1], 0));
export const modes = ["Observatory", "Atelier", "Meridian"];
export const pages = [
  "Today",
  "Calendar",
  "Tasks",
  "Messages",
  "Relationships",
  "Requests",
  "Commitments",
  "Documents",
  "Reviews",
];
export const glyphs = [
  "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16",
  "M4 3h16v18H4zM8 12l3 3 5-6",
  "M3 5h18v12H9l-5 4V5M7 10h10m-10 3h6",
  "M15 21v-2a6 6 0 0 0-12 0v2M9 3a4 4 0 1 0 .01 8A4 4 0 0 0 9 3M16 4a4 4 0 0 1 0 7m1 3q4 1 4 7",
  "M3 14l3-10h12l3 10v6H3zM3 14h6l1 3h4l1-3h6",
  "M21 12a9 9 0 1 1-9-9m0 5v5l4 2m-1-10 2 2 4-5",
  "M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h6",
  "M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6",
  "M10 3a7 7 0 1 0 .01 14A7 7 0 0 0 10 3m5 12 6 6",
  "M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  "M12 3v18M3 12h18",
  "M4 12h16m-6-6 6 6-6 6",
];
export type Entry = {
  id: number;
  p: number;
  kind: number;
  title: string;
  date: string;
  detail: string;
  state: string;
};
export const initial: Entry[] = [];
function add(
  p: number,
  kind: number,
  title: string,
  date: string,
  detail: string,
  state: string,
) {
  initial.push({ id: initial.length, p, kind, title, date, detail, state });
}
add(
  0,
  5,
  "Property finance",
  "08:42",
  "I’m looking at a property and may need another £350,000 against my portfolio. Could we discuss what’s possible?",
  "New",
);
add(
  1,
  6,
  "Send revised grant schedule",
  "11:00",
  "Mira needs a copy ahead of the trustees’ meeting. Check the revised schedule with Philanthropy.",
  "Due today",
);
add(
  3,
  2,
  "Check distribution instructions",
  "12:30",
  "Confirm the nominated euro account before the family call.",
  "Open",
);
add(
  2,
  5,
  "Quarterly income report",
  "14 Dec",
  "Could we split dividends and bond coupons in the next report?",
  "In review",
);
add(
  1,
  1,
  "Foundation planning",
  "09:30",
  "Review the draft grant schedule and agree the next trustee meeting.",
  "Video",
);
add(
  2,
  1,
  "Investment review",
  "11:30",
  "Review the studio proceeds and the quarterly income reporting request.",
  "In person",
);
add(
  3,
  1,
  "Family office call",
  "14:00",
  "Confirm the distribution date and check who will attend the mandate review.",
  "Phone",
);
add(
  0,
  1,
  "Capital call options",
  "16 Dec · 10:30",
  "Compare 21 January and 4 February against the gilt maturity on 28 January.",
  "Proposed",
);
add(
  0,
  2,
  "Prepare liquidity briefing",
  "16:00",
  "Check the £185,000 call against the £140,000 gilt maturity.",
  "Open",
);
add(
  2,
  6,
  "Confirm reporting format",
  "16 Dec",
  "Check that the income breakdown will be ready for the next statement.",
  "Open",
);
add(
  3,
  3,
  "Family office attendees",
  "08:15",
  "Please include Luc as an observer at the next meeting.",
  "Unread",
);
add(
  1,
  3,
  "Trustee availability",
  "14 Dec",
  "Friday morning works for the trustees.",
  "Read",
);
add(
  0,
  3,
  "January liquidity",
  "14 Dec",
  "Could we cover both dates tomorrow?",
  "Read",
);
add(
  3,
  5,
  "Euro distribution",
  "11 Dec",
  "Can we confirm the account for the next distribution?",
  "In review",
);
people.forEach((r, p) => {
  const [title, date] = r[4].split(" · ");
  add(
    p,
    8,
    title,
    date,
    [
      "Check circumstances, liquidity needs and mandate.",
      "Updated proof of address outstanding.",
      "Confirm changes following the studio sale.",
      "Confirm authority for each family office participant.",
    ][p] ?? r[2],
    "Scheduled",
  );
  add(
    p,
    7,
    [
      "Lombard facility statement",
      "Grant schedule",
      "Portfolio income statement",
      "Distribution mandate",
    ][p] ?? "Portfolio valuation",
    "14 Dec",
    [
      "£1,000,000 facility • £750,000 drawn. Collateral lending value £1,200,000.",
      "Trustee copy pending confirmation. Grants scheduled in two instalments.",
      "Quarterly statement combines dividend and coupon income.",
      "Euro distribution to nominated account only.",
    ][p] ?? "Managed portfolio at 14 Dec close · " + gbp(positions[p][1][1]),
    p === 1 ? "Draft" : "On file",
  );
  add(p, 0, "Conversation note", "14 Dec", r[5], "Private");
});
add(
  0,
  0,
  "Margin call resolved",
  "8 Oct",
  "Additional collateral posted. No repayment was made.",
  "Private",
);
export const value = 1200000;
export const { available, headroom } = marginPosition(value);
export const evidence = [
  [
    "Facility · 15 Dec, 09:00",
    gbp(lombardLimit) +
      " limit less " +
      gbp(lombardDebt) +
      " drawn leaves " +
      gbp(available) +
      " available.",
  ],
  [
    "Collateral · 14 Dec close",
    gbp(value) +
      " lending value leaves " +
      gbp(headroom) +
      " collateral headroom. The facility limit still applies.",
  ],
  [
    "Case history · 8 Oct",
    "Margin call closed with additional collateral. No repayment.",
  ],
  [
    "Liquidity plan · 14 Dec",
    "£140,000 gilt due 28 Jan. £185,000 capital call expected 4 Feb, potentially 21 Jan.",
  ],
  ["To confirm", "Purchase date, repayment source and property details."],
];
export const gap = gbp(350000 - available);
