# Alder Kai

A mobile private banking concept with synthetic data. Open Alder-Kai.html directly in a browser for the offline demo. The project has no backend. Messages, theme, demo transfer state and preferences use browser-local storage. Use fictional information only.

## Development on Apple silicon

Use Node 22.13 or newer. The local workspace has dependencies installed. For a fresh checkout or extracted ZIP, run `npm ci` once and then `npm run dev`. Open the address Vite prints. The lockfile was generated on macOS arm64. If moving to another architecture, run `npm install` to resolve platform-specific optional binaries.

- `npm test` checks reconciliation, masking and transfer animation behaviour.
- `npm run build` checks TypeScript, writes the static site to dist and produces Alder-Kai.html for offline review.
- `npm run preview` serves the production build locally.
- For GitHub Pages the deployable folder is dist. Relative URLs support a repository subpath. No deployment is configured.

## Source

- src/main.tsx contains navigation, theme and privacy controls.
- src/Banking.tsx provides everyday account, payments and borrowing shortcuts.
- src/Wealth.tsx and src/model.ts handle financial details, the consolidated breakdown and the shared transfer flow.
- src/Office.tsx handles the contextual conversation with Eleanor.
- src/art/particles.js preserves the original WebGL sculptures, sampling src/art/study.png.
- src/art/transfer.js draws the two branches, travelling light and sparks.
- src/style.css and src/fonts contain the visual system and font licences.

## Walkthrough

Select the three sculptures on Home. Open Banking → Transfer → Portfolio cash. Confirm the demo transfer, then simulate receipt. With the original demo balances, total wealth remains £5,519,141. Reset the transfer from the receipt. Open Wealth, then Investment portfolio, then Global equities and Discuss with Eleanor. Check the subject, save a draft or send a local demo message. The eye hides financial figures and messages. Pause stops the artwork and skips the transfer animation.

## Product direction

Read [Alder-Kai-Design.md](Alder-Kai-Design.md) for the approved visual decisions, research synthesis, next build and year-in-review concept.

## Wealth by purpose

Choose Wealth, then Purpose. Explore Security, Lifestyle, Growth and Legacy. Fixed income is allocated across Security and Lifestyle. Borrowing is deducted once. During a transfer, Security still includes the pending cash until it arrives. Select a purpose and use Discuss with Eleanor to carry its name into Private Office.

Map uses the area of each particle world to show its share of gross assets. Select a world or its label to inspect the allocation. List shows the same breakdown in rows. Hiding amounts equalises all four worlds and removes the percentage indicators.

## Payments

Banking → Pay someone opens a synthetic sterling payment from the current account. Use fictional names and references only. The demo assigns payee identifiers locally. Immediate payments update account activity, statements, wealth attribution and the forecast. Payment history opens receipts linked to Eleanor’s conversation threads.

Choose a future date or a fixed weekly or monthly standing order within 16 December 2026 to 15 March 2027. Upcoming payments lets you skip a date or cancel an order. The simulated date stays at 15 December, so scheduled payments affect only the forecast.

## Currency accounts

Open Banking → Currency accounts or Transfer → Currency accounts. The euro and US dollar accounts start empty. Choose an account and enter a whole sterling amount to exchange from the current account. Reverse direction to sell the equivalent back. Fixed illustrative rates of €1.15 and US$1.25 per pound apply with no fee. Exchange history and current account entries share a receipt ID. Only sterling current account cash funds the 90-day forecast.

## Overseas payments and borrowing

Banking → Pay someone → International payments lets you send to three fictional beneficiaries and advance delivery manually. Sterling funding adds a £5 demo fee. A matching currency balance has no fee. The debit is recorded once on sending. Reopen tracking from History.

Banking → Lending facility shows a £500,000 illustrative limit, drawdowns and principal repayments. Daily interest is estimated at 5.25% per year over 365 days. It is excluded from actual balances and the forecast.

## Investment portfolio

In Wealth → Investment portfolio, expand an asset class and tap an investment to see its cost and unrealised gain or loss. Performance uses sampled fictional closing values with income retained and fees deducted. Drag the curve or use the arrow keys to inspect a date. There are no external portfolio flows within the history. The simulated transfer arrives after the final close. Income separates payments credited to portfolio cash from expected distributions.

## Lombard lending

Wealth → Lombard lending shows a separate £750,000 secured liability already outstanding at both comparison dates. The four pledged lots are part of the existing portfolio. Their £1.2m lending value leaves £450,000 collateral headroom, while the £1m facility caps additional borrowing at £250,000.

Notices contains the fictional October warning and resolved call. Each opens its own dated discussion with Eleanor. The latest position is a fixed bank snapshot. No live notifications, simulated market shocks or client-directed collateral changes are enabled.

## Documents and visual continuity

Private Office → Document Centre contains four statements, a close-of-day portfolio valuation, an illustrative tax certificate and Eleanor’s letter. Open a document to print or save it through the browser print dialogue. Statements also offer CSV exports. Discussions use the document reference and period.

The same WebGL canvas moves from the overview to the upper right of detail screens. It inherits the selected sculpture and pause state, and scrolls with the heading.

## Private Office

Choose a time and format for the 16 December review, reschedule it or cancel while retaining the agenda. Actions & proposals groups work by owner. Open a proposal to read its supporting document, discuss it with Eleanor, or review a decision. Approval assigns report preparation to Eleanor. A revision request and a decline have their own confirmation steps. Decisions and appointments are local demo records only. They never send instructions or invitations.
