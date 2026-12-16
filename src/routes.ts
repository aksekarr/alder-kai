export const tabs = ["Home", "Banking", "Wealth", "Private Office"] as const;
export type Tab = (typeof tabs)[number];
export type Lens = "Holdings" | "Purpose" | "Family Atlas";
export const paymentRoutes = {
  "Pay someone": "form",
  Transfer: "between",
  Payees: "payees",
  History: "history",
  Payments: "home",
  Schedule: "schedule",
} as const;
export const products = [
  "Flexi Saver",
  "Credit card",
  "Debit card",
  "Credit account",
];
const bankViews = [
  "Current account",
  "Currency accounts",
  "International",
  "Lending facility",
  "Upcoming",
  "Details",
  "Statements",
  ...products,
  ...Object.keys(paymentRoutes),
];
const wealthViews = [
  "Investment portfolio",
  "Portfolio cash",
  "Global equities",
  "Fixed income",
  "Alternatives",
  "Lombard lending",
  "Ashford Family Trust",
  "Rowan Holdings",
  "Security",
  "Lifestyle",
  "Growth",
  "Legacy",
  "changes",
  "ahead",
];
const slug = (s: string) => s.toLowerCase().replaceAll(" ", "-");
export function owner(view: string, current: Tab): Tab {
  if (view === "move") return "Banking";
  if (bankViews.includes(view)) return "Banking";
  if (wealthViews.includes(view)) return "Wealth";
  if (view.startsWith("documents")) return "Private Office";
  return current;
}
type Route = { tab: Tab; view: string; lens: Lens };
const routes = new Map<string, Route>();
function add(
  path: string,
  tab: Tab,
  view = "overview",
  lens: Lens = "Holdings",
) {
  routes.set("#/" + path, { tab, view, lens });
}
tabs.forEach((tab) => add(slug(tab), tab));
for (const view of [...bankViews, ...wealthViews, "move"]) {
  const tab = owner(view, "Home");
  const path =
    view === "changes"
      ? "changed"
      : view === "move"
        ? "portfolio-transfer"
        : slug(view);
  add(slug(tab) + "/" + path, tab, view);
}
add("wealth/portfolio-transfer", "Wealth", "move");
add("wealth/purpose", "Wealth", "overview", "Purpose");
add("wealth/family-atlas", "Wealth", "overview", "Family Atlas");
add("private-office/documents", "Private Office", "documents");
export function decodeRoute(hash: string) {
  return routes.get(hash);
}
export function encodeRoute(tab: Tab, view: string, lens: Lens) {
  for (const [path, r] of routes) {
    if (
      r.tab === tab &&
      r.view === view.split(":")[0] &&
      (tab !== "Wealth" || view !== "overview" || r.lens === lens)
    )
      return path;
  }
  return "#/" + slug(tab);
}
