# Alder Kai

**A private banking prototype by [Avi Ravisekara](https://www.linkedin.com/in/avi-ravisekara-99123784/) · Product Owner, Wealth Management**

[Open the client app](https://aksekarr.github.io/alder-kai/) · [Try the two-minute guided demo](https://aksekarr.github.io/alder-kai/?banker&intro) · [Explore the relationship manager’s desk](https://aksekarr.github.io/alder-kai/?banker)

## What should a private bank feel like between conversations with your banker?

A client rarely sees the work behind a lending decision. They remember whether their banker spotted a problem in time, explained it clearly and called back when they said they would.

I built Alder Kai to explore a product question. **Can the digital experience earn some of the trust clients place in their banker?** That starts with the small things, even what it feels like to open the app just to check a balance.

I set the product vision, designed the journeys and directed AI coding agents to build the working prototype. The client, banker and financial records are fictional.

## Start with the £350,000 request

In the [guided demo](https://aksekarr.github.io/alder-kai/?banker&intro), you play both Alexander Ashford and his relationship manager, Eleanor Shaw. Use the sample dates on your first run.

Alexander needs £350,000 to complete a property purchase on 22 January. He has £250,000 available under his current borrowing agreement. Eleanor needs to review a £100,000 increase, but the dates reveal a second problem.

| Date | What Eleanor spots |
| --- | --- |
| 21 January | A fund could ask Alexander to pay £185,000 he’s already committed. After scheduled payments, his current account would be £64,250 short. |
| 22 January | The property purchase completes. |
| 28 January | A government bond pays out £140,000, six days too late for completion. |

Switch the fund payment back to **4 February** to see why the timing matters. Seni, the scripted assistant, brings the dates together. Eleanor can ask about repayment, refer the request to Credit and send Alexander a separate update. He sees the offer, cost and risk on his phone. His acceptance leaves documents and checks outstanding. No money moves.

The guide switches perspectives in the same browser and keeps its enquiry separate from your own. For a closer look at Eleanor’s client book, reviews and commitments, [open her desk on desktop](https://aksekarr.github.io/alder-kai/?banker).

## Explore the client app

| Question | What to try |
| --- | --- |
| [Why did my wealth rise by £58,391?](https://aksekarr.github.io/alder-kai/#/wealth/changed) | Step through the curve. £40,000 came from a distribution. Markets, currency and fees explain the other £18,391. |
| [Where did my £50,000 go?](https://aksekarr.github.io/alder-kai/#/banking/portfolio-transfer) | Transfer cash into the portfolio. Cash updates immediately and investments retain their dated valuation. The amount in transit counts once, keeping total wealth steady. |
| [How much can I borrow?](https://aksekarr.github.io/alder-kai/#/wealth/lombard-lending) | Compare available credit with the value of pledged investments. Ask Seni about headroom, then take the question to Eleanor with the context attached. |
| [Who can see what?](https://aksekarr.github.io/alder-kai/#/wealth/family-atlas) | Inspect a family member’s access. Switch to [Purpose](https://aksekarr.github.io/alder-kai/#/wealth/purpose) to see how the same holdings support different goals. |

## Where motion earns its place

On Home, the Jellyfish, Atom and Lily are personal choices. None signals performance. Choose a sculpture, set up six shortcuts, pause motion or hide balances.

Elsewhere, movement helps explain a financial detail.

- **Tide** shows how much of a lending facility is in use.
- **Aurora** redraws the cash forecast for the selected payment date.
- **Eclipse** gives larger portfolio allocations longer arcs and faster particles. Select an arc to inspect its holdings.
- **Relay** tracks a request through Private Office. Approve the capital call comparison in Actions & proposals, then choose Next update to see Eleanor’s response.

[Read the design guide](Alder-Kai-Design.md) for the visual and interaction decisions.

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

## Scope and provenance

All financial data is synthetic. The scenario is dated 15 December 2026. Payments use whole pounds and exchanges use illustrative fixed rates. Seni uses scripted answers. No bank, AI service or messaging backend is connected. Changes, messages and preferences are kept in browser storage on this device. Only enter fictional information. The eye conceals information on screen and is not a security lock.

AI-assisted imagery includes the sculpture source studies and Eleanor’s portrait. Seni’s particle portrait uses data adapted from the earlier Seni prototype. The shipped artwork contains only the colour samples used by the renderer.

All rights reserved for the original project materials. The bundled fonts retain their own licences for [Albert Sans](src/fonts/Albert-LICENSE) and [Newsreader](src/fonts/Newsreader-LICENSE).
