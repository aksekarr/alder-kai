// Run through Vite at /tests/browser.html. Never read or change the user's demo.
const results = document.querySelector("#results");
const data = new Map();
Object.defineProperty(window, "localStorage", {
  value: {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
  },
});
history.replaceState(null, "", location.pathname);
const wait = () => new Promise((resolve) => setTimeout(resolve, 35));
const get = (selector) => document.querySelector(selector);
function check(condition, name) {
  if (!condition) throw Error(name);
  results.textContent += "\nPASS " + name;
}
async function click(name) {
  const btn = [...document.querySelectorAll("button")].find(
    (b) =>
      b.getClientRects().length &&
      getComputedStyle(b).visibility !== "hidden" &&
      (b.getAttribute("aria-label") || b.textContent.trim()).startsWith(name),
  );
  if (!btn || btn.disabled) throw Error("Missing action " + name);
  btn.click();
  await wait();
}
async function enter(selector, value) {
  const input = get(selector);
  Object.getOwnPropertyDescriptor(
    Object.getPrototypeOf(input),
    "value",
  ).set.call(input, value);
  input.dispatchEvent(
    new Event(input.tagName === "SELECT" ? "change" : "input", {
      bubbles: true,
    }),
  );
  await wait();
}
try {
  await import("../src/main.tsx");
  for (let i = 0; i < 100 && !get("button"); i++) await wait();
  await click("Open the Alder Kai demo");
  const total = get("#amount").textContent;
  await click("Hide balances");
  check(!/\d/.test(get("#amount").textContent), "Privacy");
  await click("Show balances");
  await click("Wealth");
  await click("Looking ahead");
  check(
    get(".ahead .big").textContent.includes("57,750") &&
      !get(".aurora [aria-label*='21 Jan']"),
    "Only the planned call is shown",
  );
  await click("Early · 21 Jan");
  check(
    get(".ahead .big").textContent.includes("64,250") &&
      !get(".aurora [aria-label*='4 Feb']"),
    "Only the early call is shown",
  );
  await click("Bond maturity on 28 Jan");
  check(
    get(".checkpoint").textContent.includes("75,750"),
    "Aurora shows cash after maturity",
  );
  await click("Hide balances");
  check(
    !get(".aurora") && !get("#wealth").textContent.includes("£"),
    "Forecast concealed",
  );
  await click("Show balances");
  await click("Banking");
  await click("Flexi Saver");
  check(
    /Opening balance1 Dec£20,000/.test(get("section").textContent),
    "Opening balance",
  );
  await click("Banking");
  await click("Pay someone");
  await enter('input[placeholder="£0"]', "151000");
  await click("Review payment");
  check(
    !get("section").textContent.includes("Send in demo") &&
      get("section").textContent.includes("Enter whole pounds"),
    "Immediate payment limit",
  );
  await enter('label select:has(option[value="Once"])', "Once");
  await enter('input[type="date"]', "2027-01-29");
  await click("Review payment");
  check(
    get("section").textContent.includes("funding gap"),
    "Projected funding warning",
  );
  await click("Schedule in demo");
  check(
    get("section").textContent.includes("Included in your 90-day forecast"),
    "Future payment",
  );
  await click("Wealth");
  await click("Investment portfolio");
  await click("Fixed income");
  check(
    get(".core").textContent.includes("27.8%") &&
      get(".breakdown:not([hidden])").textContent.includes("January gilt"),
    "Eclipse selection and holdings",
  );
  await click("View fixed income");
  check(
    get(".positions").textContent.includes("Sterling bond"),
    "Full investment details",
  );
  await click("Wealth");
  await click("Investment portfolio");
  await click("Hide balances");
  check(!get(".eclipse"), "Privacy removes allocation geometry");
  await click("Show balances");
  await click("Move money");
  await click("Confirm demo transfer");
  check(
    get("section h1").textContent === "In transit" &&
      get(".total").textContent.includes(total),
    "Transfer counted once",
  );
  await click("Wealth");
  await click("Investment portfolio");
  await click("Portfolio cash");
  check(
    get(".core").textContent.includes("3.3%") &&
      get(".asset-row[aria-expanded=true]").textContent.includes("£150,000"),
    "Pending transfer excluded from Eclipse",
  );
  await click("Track transfer");
  await click("Simulate receipt");
  check(
    get("section h1").textContent === "Cash received" &&
      get(".total").textContent.includes(total),
    "Receipt reconciles",
  );
  await click("View portfolio");
  await click("Portfolio cash");
  check(
    get(".core").textContent.includes("4.4%") &&
      get(".asset-row[aria-expanded=true]").textContent.includes("£200,000"),
    "Receipt updates Eclipse",
  );
  await click("Wealth");
  await click("Looking ahead");
  check(
    get(".ahead .big").textContent.includes("143,250"),
    "Forecast includes transfer and scheduled payment",
  );
  await click("Early · 21 Jan");
  check(
    get(".checkpoint").textContent.includes("114,250") &&
      get(".bookends").textContent.includes("143,250"),
    "Changing dates preserves other payments",
  );
  await click("Wealth");
  await click("Lombard lending");
  check(
    get(".tide strong").textContent === "62.5%" &&
      get(".tide-scale").textContent.includes("£1,200,000"),
    "Tide uses collateral lending value",
  );
  await click("Hide balances");
  check(
    !get(".tide") && !get(".lombard").textContent.includes("£"),
    "Tide privacy",
  );
  await click("Show balances");
  get(".headroom summary").click();
  check(
    get(".headroom").open &&
      get(".headroom p").textContent.includes("£250,000"),
    "Facility and headroom explained",
  );
  await click("Wealth");
  await click("Family Atlas");
  await click("Revoke access");
  await click("Confirm removal");
  check(
    get(".atlas-detail").textContent.includes("Access revoked"),
    "Family access revoked",
  );
  await click("View as");
  check(
    get(".as-viewer").textContent.includes("no longer sharing"),
    "Preview respects revocation",
  );
  await click("Home");
  await click("Speak to Seni");
  check(
    get("main > section.seni") && !get("dialog.seni"),
    "Seni opens in the phone",
  );
  await click("‹ Back");
  check(!get(".seni") && location.hash === "#/home", "Seni returns to Home");
  await click("Speak to Seni");
  await enter('[aria-label="Ask Seni"]', "I think I have been scammed");
  await click("Send to Seni");
  await click("Call the fraud team");
  check(
    get(".urgent-help").textContent.includes("No real call"),
    "Simulated specialist handoff",
  );
  await enter('[aria-label="Ask Seni"]', "I have lost my card");
  await click("Send to Seni");
  await click("Debit card controls");
  check(
    location.hash === "#/banking/debit-card",
    "Lost card opens card controls",
  );
  await click("Home");
  await click("Speak to Seni");
  await enter('[aria-label="Ask Seni"]', "Check the transfer please");
  await click("Continue with Eleanor");
  check(
    get("textarea").value.includes("Check the transfer please") &&
      !data.has("ak.main.messages"),
    "Handoff stays an editable draft",
  );
  check(!location.hash.includes("transfer"), "Private topic stays out of URL");
  await click("Home");
  await click("Private Office");
  await click("Actions & proposals");
  await click("Capital call review");
  await click("Review approval");
  await click("Confirm approval");
  const currentStep = () => get(".relay [aria-current]")?.textContent;
  check(currentStep() === "Received", "Relay starts on approval");
  const art = get(".relay canvas").getBoundingClientRect();
  check(
    [...document.querySelectorAll(".relay li")].every((li, i) => {
      const box = li.getBoundingClientRect();
      return (
        Math.abs(
          box.left +
            box.width / 2 -
            art.left -
            (art.width * (50 + 120 * i)) / 340,
        ) < 1
      );
    }),
    "Relay milestones centred under the spheres",
  );
  await click("Next update");
  check(currentStep() === "In review", "Eleanor is reviewing");
  await click("Hide balances");
  check(!get(".relay"), "Relay hidden in privacy mode");
  await click("Show balances");
  check(currentStep() === "In review", "Relay stage restored");
  await click("Next update");
  check(
    currentStep() === "Ready" && get(".relay").textContent.includes("4 Feb"),
    "Comparison delivered in thread",
  );
  results.textContent += "\nComplete";
} catch (error) {
  results.textContent += "\nFAIL " + error.stack;
  throw error;
}
