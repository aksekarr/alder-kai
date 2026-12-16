import { instruments } from "./investments";
import { defaults } from "./Payments";
import { originalBooking, pending, actions } from "./OfficeWork";
import { general, meeting } from "./Office";
import { stored } from "./storage";
import { defaultSchedule, outlook, movements, type Phase } from "./model";

export const themes = ["Jellyfish", "Atom", "Lily"];
export const categories = ["Banking", "Wealth", "Private Office"] as const;
type Category = (typeof categories)[number];
export type Link = {
  group: Category;
  view: string;
  title: string;
  holding?: string;
  ending?: string;
  receipt?: string;
  topic?: string;
};
const bank = (view: string, title = view): Link => ({
  group: "Banking",
  view,
  title,
});
const wealth = (view: string, title = view): Link => ({
  group: "Wealth",
  view,
  title,
});
const office = (topic: string, title = topic): Link => ({
  group: "Private Office",
  view: "overview",
  topic,
  title,
});
const documents: Link = {
  group: "Private Office",
  view: "documents",
  title: "Document Centre",
};
export const keyOf = (item: Link) =>
  JSON.stringify([
    item.group,
    item.view,
    item.holding,
    item.ending,
    item.title,
  ]);
export function catalogue() {
  const payees = stored("payees", defaults).map((p) => ({
    ...bank("Pay someone", "Pay " + p.name),
    ending: p.ending,
  }));
  const holdings = instruments.map((i) => ({
    ...wealth(i.group, i.name),
    holding: i.name,
  }));
  const groups = {
    "Saved payees": payees,
    Investments: holdings,
    Banking: [
      "Current account",
      "Flexi Saver",
      "Debit card",
      "Credit card",
      "Currency accounts",
      "Pay someone",
      "Transfer",
      "Upcoming",
      "History",
      "International",
      "Lending facility",
    ].map((v) =>
      bank(
        v,
        (
          {
            Upcoming: "Upcoming payments",
            History: "Payment history",
            International: "International payment",
          } as Record<string, string>
        )[v],
      ),
    ),
    Wealth: [
      wealth("Investment portfolio"),
      wealth("Portfolio cash"),
      wealth("changes", "What changed?"),
      wealth("ahead", "Looking ahead"),
      wealth("Lombard lending"),
      wealth("Ashford Family Trust"),
      wealth("Rowan Holdings"),
    ],
    "Private Office": [
      office(general, "Speak to Eleanor"),
      office(meeting, "Meeting with Eleanor"),
      office(actions),
      documents,
    ],
  };
  const all = Object.values(groups).flat();
  const initial = [
    {
      ...bank("Pay someone", "Pay " + defaults[0].name),
      ending: defaults[0].ending,
    },
    holdings[0],
    bank("Debit card"),
    groups.Wealth[3],
    wealth("Lombard lending"),
    office(general, "Speak to Eleanor"),
  ].map(keyOf);
  return { groups, all, initial };
}
export function replaceSlot(keys: string[], index: number, key: string) {
  const result = [...keys];
  const old = result.indexOf(key);
  if (key && old !== -1) result[old] = result[index];
  result[index] = key;
  return result;
}
export type Notice = { id: string; title: string; note: string; target: Link };
export function notifications(
  phase: Phase,
  muted = stored<string[]>("muted", []),
) {
  const list: Notice[] = [];
  const add = (id: string, title: string, note: string, target: Link) => {
    if (!muted.includes(target.group)) list.push({ id, title, note, target });
  };
  if (phase)
    add(
      "transfer-" + phase,
      phase === 1 ? "Transfer in transit" : "Portfolio cash received",
      phase === 1
        ? "Still included in total wealth"
        : "Your transfer has arrived",
      wealth("move"),
    );
  movements().forEach((m, i) => {
    if (m.kind === "Pay")
      add("pay-" + i, "Payment sent", m.payee.name, {
        ...bank("History"),
        receipt: "AK-B" + (i + 1),
      });
    if (m.kind === "Overseas")
      add(
        "fx-" + i + "-" + m.stage,
        "International payment",
        m.recipient,
        bank("International"),
      );
  });
  list.reverse();
  const booking = stored("booking", originalBooking());
  if (booking.status !== "Cancelled")
    add(
      JSON.stringify(booking),
      "Meeting with Eleanor",
      booking.status + " · 16 Dec at " + booking.time,
      office(meeting),
    );
  for (const p of pending(stored("officeDecisions", {})))
    add(p.id, p.title, "Awaiting your response · " + p.due, office(p.title));
  const next = outlook(
    phase,
    false,
    stored("schedule", defaultSchedule),
  ).events.find((e) => e.status === "Scheduled");
  if (next)
    add(
      "next-" + JSON.stringify(next, ["name", "date", "amount", "reference"]),
      "Upcoming payment",
      next.name + " · " + next.date,
      bank("Upcoming"),
    );
  add("review-1215", "Your December review", "Letter from Eleanor · 15 Dec", {
    ...documents,
    view: "documents:AK-ES-1215",
  });
  add("valuation-1214", "Portfolio valuation ready", "Report · 14 Dec close", {
    ...documents,
    group: "Wealth",
    view: "documents:AK-PV-1214",
  });
  return list;
}
