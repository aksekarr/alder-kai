import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
function component(name, file = name + ".tsx") {
  const code = buildSync({
    entryPoints: ["src/" + file],
    bundle: true,
    packages: "external",
    jsx: "automatic",
    write: false,
    platform: "node",
    format: "cjs",
  }).outputFiles[0].text;
  const mod = { exports: {} };
  new Function("require", "module", "exports", code)(
    createRequire(import.meta.url),
    mod,
    mod.exports,
  );
  return mod.exports[name];
}
test("Banking and Wealth render transfer, portfolio and holding details", () => {
  const Wealth = component("Wealth");
  const BankingRoute = component("BankingRoute");
  const render = (view, phase = 0, hidden = false) =>
    renderToStaticMarkup(
      React.createElement(view === "move" ? BankingRoute : Wealth, {
        view,
        phase,
        hidden,
      }),
    );
  assert.match(render("overview"), /Holdings/);
  assert.doesNotMatch(
    render("overview"),
    /Move money|Upcoming payments|Statements/,
  );
  assert.match(render("Investment portfolio"), /Global equities/);
  assert.match(render("Global equities"), /Speak to Eleanor/);
  assert.match(render("move", 1), /Simulate receipt/);
  assert.match(render("move", 2), /4,550,000/);
  assert.doesNotMatch(render("move", 1, true), /£[0-9]/);
});
test("Separate conversations keep their own messages and drafts", () => {
  const Office = component("Office");
  const data = {
    "ak.main.messages": JSON.stringify([
      { topic: "Growth", body: "Other thread" },
      { topic: "Global equities", body: "My question" },
    ]),
    "ak.main.draft.Global equities": "Review tomorrow",
    "ak.main.agenda": JSON.stringify(["Growth"]),
  };
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (key) => data[key] ?? null },
  });
  try {
    const render = (topic, hidden = false) =>
      renderToStaticMarkup(
        React.createElement(Office, { phase: 0, topic, hidden }),
      );
    const text = render("Global equities");
    assert.match(text, /My question/);
    assert.match(text, /Review tomorrow/);
    assert.doesNotMatch(text, /Other thread/);
    assert.match(render("Tomorrow’s meeting"), /Growth/);
    assert.doesNotMatch(render("Growth"), /Review tomorrow|My question/);
    for (const topic of ["Global equities", "", "Tomorrow’s meeting"])
      assert.doesNotMatch(
        render(topic, true),
        /Global equities|Review tomorrow|My question|Growth|£/,
      );
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
});
test("Meeting follows cash through transfer and receipt", () => {
  const Office = component("Office");
  const brief = (phase) =>
    renderToStaticMarkup(
      React.createElement(Office, {
        phase,
        topic: "Tomorrow’s meeting",
        hidden: false,
      }),
    );
  assert.match(brief(0), /Move to portfolio/);
  assert.match(brief(1), /In transit/);
  assert.doesNotMatch(brief(1), /Move to portfolio/);
  assert.match(brief(2), /£200,000/);
  assert.doesNotMatch(brief(2), /In transit/);
});
test("Purpose details show the pending amount once and respect privacy", () => {
  const Wealth = component("Wealth");
  const render = (hidden) =>
    renderToStaticMarkup(
      React.createElement(Wealth, { view: "Security", phase: 1, hidden }),
    );
  assert.match(render(false), /975,000/);
  assert.equal(render(false).split("£50,000").length, 2);
  assert.match(render(false), /Speak to Eleanor/);
  assert.doesNotMatch(render(true), /£[0-9]/);
});
test("Map keeps all four purposes available with and without amounts", () => {
  const MapView = component("PurposeMap");
  for (const hidden of [true, false]) {
    const html = renderToStaticMarkup(
      React.createElement(MapView, {
        phase: 1,
        theme: 1,
        hidden,
        paused: true,
      }),
    );
    assert.equal(html.match(/<button/g).length, 4);
    for (const name of ["Security", "Growth", "Lifestyle", "Legacy"])
      assert.match(html, new RegExp(name));
    if (hidden) assert.doesNotMatch(html, /£[0-9]/);
    else assert.match(html, /£3,828,391/);
  }
});
test("What changed hides the curve and narrative in privacy mode", () => {
  const Wealth = component("Wealth");
  const render = (hidden, phase) =>
    renderToStaticMarkup(
      React.createElement(Wealth, { view: "changes", phase, hidden }),
    );
  assert.match(render(false, 1), /in transit/);
  assert.match(render(false, 2), /reached portfolio cash/);
  assert.match(render(false, 0), /58,391/);
  for (const phase of [0, 1, 2])
    assert.doesNotMatch(render(true, phase), /£|<svg|in transit|came in/);
});
test("Outlook keeps the simulated date and opening balance in Private Office", () => {
  const Office = component("Office");
  const render = (hidden) =>
    renderToStaticMarkup(
      React.createElement(Office, {
        phase: 2,
        hidden,
        topic: "Capital call · 21 Jan",
      }),
    );
  assert.match(render(false), /64,250/);
  assert.match(render(false), /4 Feb/);
  assert.doesNotMatch(render(true), /£|21 Jan|Capital call/);
  const Wealth = component("Wealth");
  const html = renderToStaticMarkup(
    React.createElement(Wealth, { view: "ahead", phase: 1, hidden: true }),
  );
  assert.doesNotMatch(html, /£|<svg|School fees|Capital call/);
});
test("Private Atlas omits relationships, branch values and access controls", () => {
  const Atlas = component("Atlas");
  const render = (hidden) =>
    renderToStaticMarkup(
      React.createElement(Atlas, { theme: 1, phase: 0, hidden }),
    );
  assert.match(render(false), /View as Clara/);
  assert.doesNotMatch(render(true), /Clara|Maya|Jon|Ashford|£|Revoke|canvas/);
});
test("Cash privacy masks identifiers, transaction details and exports", () => {
  const Wealth = component("Wealth");
  for (const view of ["Current account", "Portfolio cash"]) {
    const render = (hidden) =>
      renderToStaticMarkup(
        React.createElement(
          view === "Current account" ? component("BankingRoute") : Wealth,
          { view, hidden, phase: 2 },
        ),
      );
    assert.match(render(false), /Search transactions/);
    assert.match(render(false), /Statements/);
    assert.doesNotMatch(
      render(true),
      /£\d|1234|AK-|Download|Ashford Consulting distribution|Internal transfer/,
    );
  }
});
test("Banking owns everyday actions and masks personal details", () => {
  const Banking = component("Banking");
  const render = (phase, hidden = false) =>
    renderToStaticMarkup(React.createElement(Banking, { phase, hidden }));
  for (const item of [
    "Current account",
    "Pay &amp; transfer",
    "Pay someone",
    "Transfer",
    "Payees",
    "History",
    "Upcoming payments",
    "Card for current account",
    "Card for credit account",
    "Lending facility",
  ])
    assert.ok(render(0).includes(item));
  assert.doesNotMatch(
    render(0),
    /Ashford Family Trust|Family Atlas|Rowan Holdings|bank-tools|Activity|Details|Statements|class="metal"/,
  );
  assert.match(render(1), /Track transfer/);
  assert.match(render(2), /Transfer receipt/);
  assert.doesNotMatch(render(0, true), /1234|£[0-9]|School fees/);
});
test("Wealth includes cash in transit until portfolio receipt", () => {
  const Wealth = component("Wealth");
  for (const phase of [0, 1, 2]) {
    const html = renderToStaticMarkup(
      React.createElement(Wealth, { phase, view: "overview", hidden: false }),
    );
    assert.ok(html.includes(phase ? "£125,000" : "£175,000"));
    assert.ok(html.includes("−£254,250"));
    assert.ok(html.includes(phase === 2 ? "£4,550,000" : "£4,500,000"));
    assert.equal(html.includes("In transit"), phase === 1);
  }
  const statements = renderToStaticMarkup(
    React.createElement(component("BankingRoute"), {
      phase: 0,
      view: "Statements",
      back: "Banking",
    }),
  );
  assert.match(statements, /Banking/);
  assert.match(statements, /Download statement/);
});
test("Card and saver details honour privacy", () => {
  const Products = component("Products");
  const render = (view, hidden) =>
    renderToStaticMarkup(
      React.createElement(Products, { view, hidden, phase: 0 }),
    );
  assert.match(render("Flexi Saver", false), /650.00/);
  assert.match(render("Credit card", false), /25,750/);
  for (const view of [
    "Credit card",
    "Debit card",
    "Credit account",
    "Flexi Saver",
  ])
    assert.doesNotMatch(
      render(view, true),
      /4821|7163|1234|£|Alexander|Freeze card|Withdraw/,
    );
});
test("Card is operable while paused and hidden completely in privacy mode", () => {
  const Products = component("Products");
  const render = (hidden) =>
    renderToStaticMarkup(
      React.createElement(Products, {
        view: "Credit card",
        phase: 0,
        paused: true,
        hidden,
      }),
    );
  assert.match(render(false), /aria-label="Turn card over"/);
  assert.match(render(false), /class="engraved-name"/);
  assert.doesNotMatch(
    render(true),
    /card-object|Turn card over|4821|Alexander/,
  );
});
test("Debit controls and credit account activity have separate views", () => {
  const Products = component("Products");
  const render = (view) =>
    renderToStaticMarkup(
      React.createElement(Products, { view, hidden: false, phase: 0 }),
    );
  const debit = render("Debit card");
  assert.match(debit, /7163/);
  assert.match(debit, /Freeze card/);
  assert.match(debit, /Current account activity/);
  assert.doesNotMatch(debit, /4821|Pay card|Available credit/);
  const credit = render("Credit account");
  assert.match(credit, /Recent activity/);
  assert.match(credit, /View card/);
  assert.doesNotMatch(credit, /Turn card over/);
});
test("Payment tools and saved recipients are masked in privacy mode", () => {
  const Payments = component("Payments");
  for (const initial of ["home", "schedule"]) {
    const render = (hidden) =>
      renderToStaticMarkup(
        React.createElement(Payments, { phase: 0, hidden, initial }),
      );
    assert.match(
      render(false),
      initial === "home" ? /Payment history/ : /Monthly standing order/,
    );
    assert.doesNotMatch(
      render(true),
      /£|1234|Linden|Review payment|Pay someone/,
    );
  }
});

test("Banking shortcuts start on the requested payment screen", () => {
  const Payments = component("Payments");
  for (const [initial, title] of Object.entries({
    form: "Pay someone",
    between: "Between my accounts",
    payees: "Manage payees",
    history: "Payment history",
  })) {
    const html = renderToStaticMarkup(
      React.createElement(Payments, { phase: 0, initial, hidden: false }),
    );
    assert.ok(html.includes("<h1>" + title + "</h1>"));
    assert.match(html, /Banking/);
  }
});
test("Currency accounts mask balances and exchange actions", () => {
  const Currencies = component("Currencies");
  const render = (hidden) =>
    renderToStaticMarkup(React.createElement(Currencies, { phase: 0, hidden }));
  assert.match(render(false), /Exchange money/);
  assert.match(render(false), /€1.15/);
  assert.doesNotMatch(render(true), /Exchange money|EUR|USD|£|€/);
});
test("Portfolio detail masks positions and excludes incoming transfers from income and performance", () => {
  const Portfolio = component("Portfolio"),
    Wealth = component("Wealth");
  const render = (tab, phase) =>
    renderToStaticMarkup(React.createElement(Portfolio, { tab, phase }));
  for (const phase of [0, 1, 2]) {
    assert.match(render("Income", phase), /£7,450/);
    assert.match(render("Performance", phase), /£352,000/);
    for (const view of ["Global equities", "Investment portfolio"])
      assert.doesNotMatch(
        renderToStaticMarkup(
          React.createElement(Wealth, { view, phase, hidden: true }),
        ),
        /Northstar|£[0-9]|[0-9]%/,
      );
  }
});
test("Lombard monitoring distinguishes archived calls from current headroom and respects privacy", () => {
  const Wealth = component("Wealth"),
    Office = component("Office");
  const render = (hidden) =>
    renderToStaticMarkup(
      React.createElement(Wealth, {
        phase: 0,
        hidden,
        view: "Lombard lending",
      }),
    );
  assert.match(render(false), /£450,000/);
  assert.match(render(false), /£250,000/);
  assert.doesNotMatch(render(false), /slider|range|£35,000/);
  assert.doesNotMatch(render(true), /£|[0-9]%|Within limits/);
  const note = (hidden) =>
    renderToStaticMarkup(
      React.createElement(Office, {
        phase: 0,
        hidden,
        topic: "Margin call · 8 Oct · Closed",
      }),
    );
  assert.match(note(false), /£35,000/);
  assert.match(note(false), /12:00 BST on 9 October/);
  assert.doesNotMatch(note(false), /£450,000/);
  assert.doesNotMatch(note(true), /Margin call|£35,000/);
});

test("The Document Centre has seven records and protects titles, references and downloads", () => {
  const Documents = component("Documents");
  const render = (hidden) =>
    renderToStaticMarkup(React.createElement(Documents, { phase: 2, hidden }));
  const html = render(false);
  assert.match(html, /7 documents/);
  assert.match(html, /Portfolio valuation/);
  assert.match(html, /Consolidated tax certificate/);
  assert.match(html, /Your December review/);
  assert.doesNotMatch(
    render(true),
    /Alexander|December|2026|Portfolio|certificate|download|AK-/,
  );
});
test("Eleanor’s document discussions retain the correct reporting date", () => {
  const Office = component("Office");
  const render = (hidden) =>
    renderToStaticMarkup(
      React.createElement(Office, {
        phase: 2,
        hidden,
        topic: "Portfolio valuation · AK-PV-1214",
      }),
    );
  assert.match(render(false), /Document Centre · 14 Dec 2026 · Close/);
  assert.doesNotMatch(render(true), /AK-PV|14 Dec 2026/);
});
test("Account, portfolio and conversation headers reserve space for the chosen sculpture", () => {
  for (const [name, props] of [
    ["BankingRoute", { view: "Current account" }],
    ["Wealth", { view: "Investment portfolio" }],
    ["Products", { view: "Debit card" }],
    ["Office", { topic: "General enquiries" }],
  ]) {
    const html = renderToStaticMarkup(
      React.createElement(component(name), {
        phase: 0,
        hidden: false,
        ...props,
      }),
    );
    assert.equal(html.match(/class="art-slot"/g)?.length, 1);
  }
});
test("Private Office tracks decision owners, dates and a rescheduled meeting", () => {
  const Office = component("Office");
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const data = {};
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (k) => data[k] ?? null },
  });
  try {
    const render = (topic = "", hidden = false) =>
      renderToStaticMarkup(
        React.createElement(Office, { topic, phase: 0, hidden }),
      );
    assert.match(render(), /3 awaiting your response/);
    assert.match(render("Actions & proposals"), /Confirm meeting/);
    assert.match(render("Capital call review"), /AK-ES-1215/);
    assert.match(render("Portfolio income report"), /AK-PV-1214/);
    data["ak.main.booking"] = JSON.stringify({
      time: "13:00",
      format: "In person",
      status: "Confirmed",
    });
    data["ak.main.officeDecisions"] = JSON.stringify({
      "AK-01": "Approved",
      "AK-02": "Changes requested",
    });
    assert.match(render(), /16 December · 13:00/);
    assert.match(render("Tomorrow’s meeting"), /Mayfair office/);
    assert.match(render("Tomorrow’s meeting"), /Reschedule/);
    const actions = render("Actions & proposals");
    assert.match(actions, /No decisions outstanding/);
    assert.match(actions, /Prepare cash comparison/);
    assert.match(actions, /Eleanor · Due 17 Dec/);
    assert.match(actions, /Revision due 22 Dec/);
    assert.doesNotMatch(render("Capital call review"), /Review approval/);
    data["ak.main.officeDecisions"] = JSON.stringify({ "AK-02": "Declined" });
    assert.match(render("Actions & proposals"), /Closed/);
    data["ak.main.booking"] = JSON.stringify({
      time: "13:00",
      format: "In person",
      status: "Cancelled",
    });
    assert.match(render(), /Book a meeting/);
    assert.doesNotMatch(render(), /13:00/);
    for (const topic of [
      "",
      "Actions & proposals",
      "Tomorrow’s meeting",
      "Capital call review",
    ])
      assert.doesNotMatch(
        render(topic, true),
        /booking|16 Dec|AK-01|Capital call|awaiting your response/,
      );
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
});
test("Proposal references open the specific supporting document", () => {
  const Documents = component("Documents");
  for (const [initial, title] of [
    ["AK-ES-1215", "Your December review"],
    ["AK-PV-1214", "Portfolio valuation"],
  ]) {
    const html = renderToStaticMarkup(
      React.createElement(Documents, { phase: 0, initial, hidden: false }),
    );
    assert.ok(html.includes("<h1>" + title + "</h1>"));
    assert.match(html, /Proposal/);
  }
});
test("Seni explains pending and received portfolio cash using the active demo phase", () => {
  const briefing = component("briefing", "seni.ts");
  const reply = (phase) =>
    briefing("Transfer to portfolio cash", phase).answer(
      "Where is my £50,000?",
    );
  assert.match(reply(0), /hasn’t started/);
  assert.match(reply(1), /in transit.*once/);
  assert.match(reply(2), /arrived.*No investments/);
});
test("Seni distinguishes a closed call, current buffer and available credit", () => {
  const { answer, suggestions } = component("briefing", "seni.ts")(
    "Margin call · 8 Oct · Closed",
    0,
  );
  assert.match(answer(suggestions[0]), /Closed notice.*£35,000/);
  assert.match(answer(suggestions[1]), /£450,000.*£250,000/);
  assert.match(
    answer("Should I borrow more against my collateral?"),
    /Eleanor/,
  );
});
test("Direct banker access, AI access and hidden chats", () => {
  const Banking = component("Banking");
  const buttons = renderToStaticMarkup(
    React.createElement(Banking, { phase: 0, hidden: false }),
  );
  assert.match(buttons, /Speak to Eleanor.*Speak to Seni/);
  const chat = renderToStaticMarkup(
    React.createElement(component("SeniChat"), {
      topic: "Current account",
      phase: 1,
      hidden: true,
    }),
  );
  assert.match(chat, /^<section class="seni"/);
  assert.doesNotMatch(chat, /Ask Seni|£|Current account|Continue with Eleanor/);
});
test("Six quick slots support replacing, swapping and clearing independently", () => {
  const { initial } = component("catalogue", "quick.ts")();
  const replace = component("replaceSlot", "quick.ts");
  assert.equal(new Set(initial).size, 6);
  const swapped = replace(initial, 1, initial[4]);
  assert.equal(swapped[4], initial[1]);
  assert.equal(swapped[1], initial[4]);
  const removed = replace(replace(swapped, 1, ""), 4, "");
  assert.equal(removed.filter(Boolean).length, 4);
  assert.equal(replace(removed, 4, initial[1])[1], "");
});
test("Quick access opens a particular holding and payee with no payment amount", () => {
  const Wealth = component("Wealth"),
    Payments = component("Payments");
  const detail = renderToStaticMarkup(
    React.createElement(Wealth, {
      phase: 0,
      view: "Fixed income",
      initialHolding: "January gilt",
    }),
  );
  assert.match(detail, /aria-expanded="true"[^>]*><span>January gilt/);
  const form = renderToStaticMarkup(
    React.createElement(Payments, {
      phase: 0,
      initial: "form",
      initialEnding: "4441",
    }),
  );
  assert.match(form, /value="4441" selected="">Westmere School/);
  assert.match(form, /placeholder="£0"[^>]*value=""/);
});
test("Notifications track transfer phases and respect muted categories", () => {
  const feed = component("notifications", "quick.ts");
  assert.equal(feed(1).find((n) => n.id === "transfer-1").target.view, "move");
  assert.equal(
    feed(2).some((n) => n.id === "transfer-1"),
    false,
  );
  assert.equal(
    feed(2, ["Wealth"]).some((n) => n.target.group === "Wealth"),
    false,
  );
  assert.deepEqual(feed(0, ["Wealth", "Banking", "Private Office"]), []);
});
test("Payment notifications link to the corresponding receipt", () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const moves = [
    { kind: "Save", amount: 100 },
    {
      kind: "Pay",
      payee: { ending: "4441", name: "Westmere School" },
      amount: 123,
      reference: "Demo payment",
    },
  ];
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) =>
        k === "ak.main.movements" ? JSON.stringify(moves) : null,
    },
  });
  try {
    const link = component(
      "notifications",
      "quick.ts",
    )(0).find((n) => n.title === "Payment sent").target;
    assert.equal(link.receipt, "AK-B2");
    const markup = renderToStaticMarkup(
      React.createElement(component("Payments"), {
        phase: 0,
        initial: "history",
        initialReceipt: link.receipt,
      }),
    );
    assert.match(
      markup,
      /Payment receipt.*Westmere School.*Demo payment.*AK-B2/,
    );
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
});
test("What changed separates cash from other changes and masks both", () => {
  const Changes = component("Changes");
  const render = (hidden) =>
    renderToStaticMarkup(
      React.createElement(Changes, { phase: 0, period: 0, hidden }),
    );
  assert.match(
    render(false),
    /58,391.*18,391.*Markets, currency.*40,000.*Net external cash/s,
  );
  assert.doesNotMatch(render(true), /£[0-9]/);
});
test("Purpose identifies shared collateral without leaking it behind the eye", () => {
  const Wealth = component("Wealth");
  const render = (view, hidden) =>
    renderToStaticMarkup(
      React.createElement(Wealth, { phase: 0, view, hidden }),
    );
  for (const view of ["Security", "Lifestyle"])
    assert.match(render(view, false), /570,000.*across both purposes/);
  assert.match(render("Growth", false), /1,430,000/);
  for (const view of ["Growth", "Security", "Lifestyle"])
    assert.doesNotMatch(render(view, true), /£[0-9]/);
});

test("The AI showcase opens an illustrative advice handoff only in example mode", () => {
  const Chat = component("SeniChat");
  const render = (example, hidden = false) =>
    renderToStaticMarkup(
      React.createElement(Chat, {
        topic: "Lombard lending · 15 Dec",
        phase: 0,
        hidden,
        example,
      }),
    );
  assert.match(
    render(true),
    /Should I borrow £350,000.*personal judgement.*Continue with Eleanor/,
  );
  assert.doesNotMatch(render(false), /Should I borrow/);
  assert.doesNotMatch(render(true, true), /Should I borrow|£350,000/);
});

test("Seni separates credit capacity from transfers, advice and urgent support", () => {
  const briefing = component("briefing", "seni.ts");
  for (const topic of ["General enquiries", "Lombard lending · 15 Dec"]) {
    const { answer } = briefing(topic, 0);
    for (const amount of ["£350,000", "350k", "350000"]) {
      assert.match(
        answer("Can I borrow " + amount + "?"),
        /250,000.*350,000.*100,000.*Credit/,
      );
    }
    assert.match(answer("How much can I borrow?"), /450,000.*250,000/);
    assert.match(answer("Should I borrow £350,000?"), /personal judgement/);
    assert.doesNotMatch(answer("Where is £350,000?"), /transfer/);
    assert.match(answer("Where is £50k?"), /transfer/);
    for (const message of [
      "I have lost my card",
      "I think I have been scammed",
      "Should I freeze my stolen credit card?",
    ]) {
      assert.match(answer(message), /Contact your bank now.*simulation/);
    }
  }
});

test("Referral and offer reflect the same early call forecast and protect internal notes", () => {
  const Assessment = component("Assessment", "banker/Finance.tsx");
  const Offer = component("Offer", "banker/Offer.tsx");
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const record = {
    stage: 3,
    completion: "2027-01-22",
    reply: "22 January",
    referral: "Internal only",
  };
  let phase = 0;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) =>
        key === "ak.main.finance.v1"
          ? JSON.stringify(record)
          : key === "ak.main.phase"
            ? String(phase)
            : null,
    },
  });
  try {
    for (const [state, gap] of [
      [0, "£64,250"],
      [1, "£114,250"],
    ]) {
      phase = state;
      record.stage = 3;
      const referral = renderToStaticMarkup(React.createElement(Assessment))
        .split("Private referral")[1]
        .split("</textarea>")[0];
      assert.ok(referral.includes("21 Jan") && referral.includes(gap));
      record.stage = 5;
      assert.match(
        renderToStaticMarkup(React.createElement(Assessment)),
        /Before drawdown.*early capital call/,
      );
      record.stage = 6;
      const offer = renderToStaticMarkup(React.createElement(Offer));
      assert.ok(offer.includes(gap) && offer.includes("21 Jan"));
      assert.match(
        offer,
        /Discuss the capital call with Eleanor.*Accept demo offer/,
      );
      assert.doesNotMatch(offer, /Internal only/);
    }
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
});

test("Project credit links to the creator across phone, desk and recap", () => {
  const credit = renderToStaticMarkup(React.createElement(component("Credit")));
  assert.match(
    credit,
    /Avi Ravisekara.*mailto:avi.sekarr@outlook.com.*linkedin.com.*github.com/,
  );
});
