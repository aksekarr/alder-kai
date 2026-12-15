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
test("The Office receives a holding and masks messages", () => {
  const Office = component("Office");
  const render = (hidden) =>
    renderToStaticMarkup(
      React.createElement(Office, {
        phase: 0,
        topic: "Global equities",
        draft: "Review tomorrow",
        hidden,
      }),
    );
  assert.match(render(false), /Global equities/);
  assert.match(render(false), /Review tomorrow/);
  assert.doesNotMatch(render(true), /Review tomorrow/);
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
