# Alder Kai

[Open the interactive prototype](https://aksekarr.github.io/alder-kai/) · Fictional data · Designed for mobile

What should a private bank feel like between conversations with your banker?

Alder Kai is a mobile private banking concept built around one fictional client, Alexander Ashford, and his banker, Eleanor Shaw. The same portfolio can be explored by account, purpose or family interest. A change in wealth can be traced to the movements behind it. A question about a holding can follow the client into a conversation with Eleanor.

## Run the prototype

Use Node.js 22.13 or newer. From a fresh checkout, run the following commands.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. The client experience is designed for a phone. Choose Relationship Manager View on desktop or Guided demo on the mobile welcome screen.

- `npm test` runs the model and component tests.
- With the dev server running, open `/tests/browser.html` for the interaction checks. They use an isolated in-memory store and leave your saved demo untouched.
- `npm run build` checks TypeScript, creates the static site in `dist/` and generates `Alder-Kai.html` for offline viewing. Open that file in a modern browser. The generated file is excluded from source control.
- `npm run preview` serves the production build. The GitHub workflow checks changes and packages the offline file. GitHub Pages serves the standalone build from `docs/index.html`. Refresh it with `npm run pages` before publishing changes.

## Follow a lending enquiry

[Follow a client request](https://aksekarr.github.io/alder-kai/?banker&intro) for a two-minute guided tour. The tour uses a separate enquiry so replaying it preserves your independent case. Choose Start guided demo on Eleanor’s desk to replay it.

[Open Eleanor’s desk](https://aksekarr.github.io/alder-kai/?banker) on desktop and choose Property finance. Ask for details, then continue as Alexander. Send the sample reply and return to the banker view in the same browser. Compare the two dates for the capital call and check the repayment timing. Eleanor can ask when funds are expected to clear, refer the case and release a simulated Credit decision. Alexander can review and accept the offer from Home. Acceptance leaves documentation, collateral checks and activation outstanding. No funds move.

The demo stores fictional records in the browser. Restart enquiry on the banker sidebar replays the case. Seni’s prompts and calculations are scripted. Use sample data only.

## Three moments to try

**What changed?** Open Wealth and choose What changed? The £58,391 increase includes an incoming £40,000 distribution. Tap the curve’s categories to see how markets, currency and fees account for the remaining £18,391. The curve connects contributions in sequence. Its horizontal axis represents categories.

**Money in motion.** From Banking, choose Transfer and then Portfolio cash. The illustration moves £50,000 from the current account. Cash updates immediately while investments retain their dated valuation. The amount in transit counts once throughout, keeping initial net wealth at £5,519,141. Simulate receipt, then use the reset control to replay it.

**A question with context.** In Wealth, open Lombard lending. Ask Seni about headroom and continue with Eleanor. Review the editable draft in its own thread. The same question can go straight to Eleanor. In Family Atlas, inspect what a family member is allowed to see.

## Reading the motion

- **Tide** shows how much of the Lombard facility is in use. The figures alongside it explain the remaining headroom.
- **Aurora** lets you compare cash flow when a capital call moves forward. Only the selected date appears on the curve.
- **Eclipse** shows portfolio weights. Larger allocations have longer arcs and faster particles. Tap an arc to inspect its holdings.
- **Relay** follows a request through Private Office. Open Actions & proposals, approve the capital call comparison and choose Next update to see Eleanor’s response.

## Design and product decisions

A bank can show a precise number even when the data behind it arrives at different times. Alder Kai displays those times, separates money paid in from changes in value, and distinguishes wealth from cash available to spend. Pledged assets still count as wealth. A shared bond pledge is shown once because the model has no per-purpose split.

The three moving sculptures are personal choices. Their appearance has no relationship to account size or investment outcomes. Home offers quick access to six customisable destinations, motion controls, a privacy switch and a short note from Eleanor.

To share a view, append `#/wealth/changed`, `#/wealth/family-atlas`, `#/wealth/purpose` or `#/wealth/lombard-lending` to the running app’s base address. Personal drafts, payment details and private conversation subjects stay out of links.

## Scope and provenance

All financial data is synthetic. The scenario is dated 15 December 2026. Payments use whole pounds and exchanges use illustrative fixed rates. Seni uses scripted answers. No bank, AI service or messaging backend is connected. Changes, messages and preferences are kept in browser storage on this device. Only enter fictional information. The eye conceals information on screen and is not a security lock.

AI-assisted imagery includes the sculpture source studies and Eleanor’s portrait. Seni’s particle portrait uses data adapted from the earlier Seni prototype. The shipped artwork contains only the colour samples used by the renderer. See [the design guide](Alder-Kai-Design.md) for implementation choices.

All rights reserved for the original project materials. The bundled fonts retain their own licences for [Albert Sans](src/fonts/Albert-LICENSE) and [Newsreader](src/fonts/Newsreader-LICENSE).
