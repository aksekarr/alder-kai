import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
function component(name) {
  const code = buildSync({
    entryPoints: ["src/" + name + ".tsx"],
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
test("Wealth renders transfer, portfolio and holding details", () => {
  const Wealth = component("Wealth");
  const render = (view, phase = 0, hidden = false) =>
    renderToStaticMarkup(React.createElement(Wealth, { view, phase, hidden }));
  assert.match(render("overview"), /Move money/);
  assert.match(render("Investment portfolio"), /Global equities/);
  assert.match(render("Global equities"), /Discuss with Eleanor/);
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
  assert.match(render(false), /950,000/);
  assert.equal(render(false).split("£50,000").length, 2);
  assert.match(render(false), /Discuss with Eleanor/);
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
  assert.match(render(false), /60,000/);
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
        React.createElement(Wealth, { view, hidden, phase: 2 }),
      );
    assert.match(render(false), /Search transactions/);
    assert.match(render(false), /Statements/);
    assert.doesNotMatch(
      render(true),
      /£\d|1234|AK-|Statements|Download|Sterling deposit|Internal transfer/,
    );
  }
});
