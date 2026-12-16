type Instrument = {
  group: string;
  name: string;
  units: number;
  price: number;
  cost: number;
  detail: string;
};
export const instruments: Instrument[] = [
  {
    group: "Global equities",
    name: "Northstar World Equity",
    units: 10000,
    price: 142,
    cost: 1185000,
    detail: "Developed markets · Distributing fund",
  },
  {
    group: "Global equities",
    name: "Meridian US Leaders",
    units: 8000,
    price: 105,
    cost: 760000,
    detail: "US large companies · Accumulating fund",
  },
  {
    group: "Global equities",
    name: "Orchid Asia Pacific",
    units: 5000,
    price: 88,
    cost: 463000,
    detail: "Asia Pacific · Accumulating fund",
  },
  {
    group: "Fixed income",
    name: "Sterling bond",
    units: 2500,
    price: 102,
    cost: 250000,
    detail: "5.20% coupon · £100 nominal per bond · Matures 5 May 2030",
  },
  {
    group: "Fixed income",
    name: "January gilt",
    units: 1400,
    price: 100,
    cost: 139300,
    detail: "£100 nominal per gilt · Matures 28 Jan 2027",
  },
  {
    group: "Fixed income",
    name: "Alder Global Credit",
    units: 9000,
    price: 95,
    cost: 882000,
    detail: "Investment grade · Sterling hedged fund",
  },
  {
    group: "Alternatives",
    name: "Ridgeline Infrastructure",
    units: 4000,
    price: 62.5,
    cost: 218000,
    detail: "Listed infrastructure · Global fund",
  },
  {
    group: "Alternatives",
    name: "Grove Property",
    units: 3000,
    price: 50,
    cost: 172500,
    detail: "Listed property · Global fund",
  },
];
export const groupValue = (name: string) =>
  instruments
    .filter((i) => i.group === name)
    .reduce((sum, i) => sum + i.units * i.price, 0);

// Synthetic sterling closing marks, including retained income and net of fees.
// No external portfolio deposits or withdrawals before the 15 Dec demo transfer.
export const marks: [string, number][] = [
  ["2025-12-12", 4148000],
  ["2026-01-15", 4225000],
  ["2026-01-30", 4195000],
  ["2026-02-27", 4291000],
  ["2026-03-16", 4206000],
  ["2026-03-31", 4175000],
  ["2026-04-30", 4257000],
  ["2026-05-29", 4324000],
  ["2026-06-30", 4280000],
  ["2026-07-31", 4390000],
  ["2026-08-28", 4348000],
  ["2026-09-14", 4320000],
  ["2026-09-30", 4375000],
  ["2026-10-09", 4418000],
  ["2026-10-23", 4393000],
  ["2026-10-30", 4440000],
  ["2026-11-13", 4424000],
  ["2026-11-18", 4458000],
  ["2026-11-23", 4439500],
  ["2026-11-27", 4492000],
  ["2026-11-30", 4481609],
  ["2026-12-10", 4480390],
  ["2026-12-11", 4501609],
  ["2026-12-14", 4500000],
];
export const windows = {
  "1M": "2026-11-13",
  "3M": "2026-09-14",
  "1Y": "2025-12-12",
};
export function series(period: keyof typeof windows) {
  const data = marks.filter(([date]) => date >= windows[period]);
  const start = data[0][1],
    first = Date.parse(data[0][0]),
    end = Date.parse(data.at(-1)![0]);
  return data.map(([date, value]) => ({
    date,
    value,
    change: value - start,
    percent: 100 * (value / start - 1),
    fraction: (Date.parse(date) - first) / (end - first),
  }));
}

// Only these lots are pledged. Rates are the fictional bank's 14 Dec marks.
const lots: [string, number, number][] = [
  ["Northstar World Equity", 5000, 60],
  ["Meridian US Leaders", 6000, 50],
  ["Alder Global Credit", 6000, 75],
  ["Grove Property", 1800, 35],
];
export const collateral = lots.map(([name, units, rate]) => {
  const instrument = instruments.find((i) => i.name === name)!;
  const market = units * instrument.price;
  return {
    name,
    group: instrument.group,
    units,
    rate,
    market,
    lending: (market * rate) / 100,
    price: instrument.price,
  };
});
export const pledged = collateral.reduce((s, p) => s + p.market, 0);
export const lendingValue = collateral.reduce((s, p) => s + p.lending, 0);
