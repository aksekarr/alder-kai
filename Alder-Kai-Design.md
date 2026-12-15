# Alder Kai
## Product and design guide

Alexander opens the app for five seconds on a train. He can see how much he has, how current that figure is and whether Eleanor needs anything from him. Later, at home, he can spend a minute simply watching the atom turn. Both visits should feel worthwhile.

This private banking concept uses fictional data. It explores whether the care a client expects from an exceptional private banker can be felt between conversations. A beautiful interface earns attention. Accurate figures, discretion and continuity earn trust.

### Decisions to carry forward

- Keep four destinations. Home shows consolidated net wealth. Banking covers available cash, payments and personal borrowing. Wealth covers investments, portfolio-backed lending, purposes and family interests. The demo treats the existing facility as personal borrowing. Private Office keeps the people and the history of each decision close.
- Keep Home quiet. A balance, its freshness, one timely note and personal art are enough. Let the client choose how deep to go.
- Keep the approved Jellyfish, Atom and Lily. No nebula. Two procedural 3D atom studies lost the quality Avi preferred in the original. Preserve the image-sampled WebGL particles, colour, silhouette and collective movement. The sculpture is personal and never signals financial rank or deteriorates during a loss.
- Use Newsreader for the name and editorial text, Albert Sans with lining numerals for figures. Keep amounts still and readable through transitions. Carry the selected theme into secondary pages through a small sculpture and restrained accents.
- Honour the eye and pause controls, including on new screens. Mask derived amounts and sensitive narrative as well as headline balances. Keep important state legible without motion or colour.
- Preserve the £50,000 transfer. Source and destination particles stay in place. Light follows the original moving filament with sparse sparks. The second branch stays dim until receipt. No travelling white swirl. Receipt credits portfolio cash and places no trade.
- Let a client ask Eleanor about the exact item they are looking at. Keep the subject visible. Private Office separates messages and drafts by subject. Add a subject to the meeting agenda to revisit it from Eleanor’s brief. Meeting confirmations and messages stay on this device.

### Research and product judgement

The four-page *Next-Era Wealth Management Design Brief* is strongest on purpose, time horizons, explanation and scenario design. The seven-page *The ultimate private bank app* is strongest on valuation dates, partial failures, ownership, delegated access and continuity with the banker. Both are working research inputs. Their claims about industry-wide absence need checking before publication.

Existing comparators include Coutts mobile messaging, J.P. Morgan external account linking, Kubera Fast Forward and Addepar Navigator. The opportunity to test is whether someone can see a change, understand its consequences, ask the right person and return to what was agreed without reconstructing the context. Avoid presenting secure messaging or forecasting alone as industry firsts.

### Current demonstration

Alexander Ashford, 15 December 2026. Eleanor Shaw is his private banker. Investment prices, trust and company interests reflect the 14 December close. Cash and borrowing use current demo balances. The trust and company figures are attributed interests. They do not imply the client can withdraw that money. The £250,000 facility and £4,250 card balance are each deducted once. Unused credit is excluded.

The source of truth is `src/model.ts`. The original approved reference is the Light prototype. The React baseline is commit `3232496`. Check the actual React build on a phone before changing its styling. Comparing drawing commands alone cannot tell us whether the pace or layout feels right.

## Next build • One balance, two ways to see it

**Client question**  
“What is this money for, and where is it held?”

First check the React baseline at a 430 × 932 CSS viewport and on an iPhone 14 Pro Max when available. Test all sculptures, pause, privacy, transfer, receipt and a message from a holding. Record any differences from the approved prototype. Keep the first design pass inside Wealth.

**Interaction**  
Keep the existing total and valuation line fixed. Below them, offer Accounts and Purpose. Accounts opens by default. On switching to Purpose, use the theme colour to follow one selected amount into its new group. Keep the whole list immediately available with reduced motion. Tap Security to see its underlying positions, then tap a position to return to its existing detail screen. Let Alexander discuss Security with Eleanor. Preserve the subject when he opens Private Office.

**Proposed allocation for this fictional client**  
These are editable design assumptions for a future build. Alexander and Eleanor would agree the purpose of each amount. Asset type alone cannot establish intent.

| Purpose | Underlying amounts before transfer | Total |
|---|---|---:|
| Security | Current £150,000 + Flexi Saver £25,000 + portfolio cash £150,000 + fixed income £650,000 | £975,000 |
| Lifestyle | Remaining fixed income | £600,000 |
| Growth | Global equities £2,700,000 + alternatives £400,000 + Rowan Holdings £728,391 | £3,828,391 |
| Legacy | Attributed Ashford Family Trust interest | £1,120,000 |
| Gross assets | | £6,523,391 |
| Borrowing | Lending facility and credit card | −£254,250 |
| Net wealth | | £6,269,141 |

The £1.25m fixed income position serves two purposes. Allocate at the underlying position level, never add a portfolio subtotal and its holdings together. A purpose is distinct from ownership, liquidity and authority to act.

**Acceptance checks**

1. Accounts and Purpose reconcile to £6,269,141 before, during and after transfer. A change of custody alone never changes purpose.
2. Security shows £100,000 current, £50,000 in transit, £25,000 in savings, £150,000 portfolio cash and £650,000 fixed income while pending. On receipt, portfolio cash becomes £200,000 and transit disappears. Security remains £975,000.
3. Selecting a purpose reveals its components, valuation dates and any allocation split. Show unavailable data as unavailable. Keep the last known value dated if one exists.
4. Masking hides totals, component values and amounts in explanatory text. Pausing leaves the same information accessible. No added content on Home.
5. The same subject reaches Eleanor from either view. Test the flow on a narrow screen and with larger text.

## Subsequent journeys

| Client question | Experience to explore |
|---|---|
| What changed since we spoke? | Attribute movement to cash flows, market returns, currency and fees in pounds. Separate measured contributions from possible explanations. |
| Can I meet my next commitments? | A 90-day timeline distinguishes confirmed cash, expected flows and restricted assets. Explore a capital call arriving before a bond maturity. |
| Who owns what and who can see it? | Family Atlas maps people, trusts and companies. Preview and revoke each role’s access. Keep beneficial interest separate from permission to transact. |
| What did we agree? | Private Office threads, meeting preparation, proposals, documents, responsibility and due dates. Introduce specialists only where a decision calls for them. |
| What if plans change? | Send Eleanor a scenario with its assumptions, dates and comparison intact. Distinguish projections from current values. |
| Can I ask in plain English? | Ground an answer in dated holdings and documents. Hand the question to Eleanor when individual advice is needed. |

### Your year with Alder Kai

An optional private December retrospective. Open on the client's chosen sculpture. The particles trace a year of dated moments, pausing on the milestones the client has marked as meaningful. One possible opening line is “In March, you made the first gift from the family trust.” A tap returns to the underlying record.

Follow with one decision made with Eleanor, one plain-English explanation of what changed financially, and one thing to revisit together in January. Allow clients to omit a moment, skip, replay or read a still version. Default to private viewing. Avoid rankings, forced celebrations and performance comparisons. A difficult year deserves the same care as a prosperous one.

Start collecting fictional dated events when building the next journey. Give each event a stable ID, date, entity, purpose, optional amount, source record, privacy scope and optional related conversation. Keep the two sides of an internal transfer under one ID. Record it as a movement, never a gain. The retrospective should draw from the same records as Wealth and Private Office.

### Brand direction chosen

The [card and annual review](brand/identity.png) are the reference for the identity. From the [three studies](brand/exploration.png), combine 02’s shared-stem AK monogram with 01’s high-contrast serif Alder Kai lettering. Leave the orbit symbol out. The monogram stays consistent across all three personal themes.

Use the monogram on the icon, card and review cover. Use the full name on the welcome screen and in the Home header. Fine lines in the card engraving and particles on the cover echo the motion of the digital sculptures. Keep the existing lining numerals for balances.

The [mobile study](brand/mobile-study.png) explores brushed glacial blue, midnight ink and warm ivory in context. These images guide art direction. Production vector artwork, small-size legibility checks and the simulated unlock interaction are still to come. Keep the existing live sculpture assets.

### Lettering proof 01
The first editable lettering is in src/marks. The A flows into the l. The lower arm of the K stops short of the a. The dot over the i stays circular. The small version adds weight and space on the right to keep the name legible at header sizes. Regenerate the compact artwork after adjusting the main outlines with `node scripts/marks.mjs`, then inspect both sizes again.

The welcome view uses the client's selected sculpture and the full display mark. Enter opens the existing prototype. The name in the header returns to this view. This is a visual introduction without authentication. Check lettering on physical devices before treating the drawings as final.

### Locked visual identity • Fine
Use the fine Orbit-derived lettering in src/marks/Alder-Kai.svg and Alder-Kai-Compact.svg. The reference is brand/mobile-study.png. This supersedes the heavier first proof. Keep the slender stems, fine crossbars, wide word spacing and understated header. Use the shared-stem AK unchanged on glacial blue. Preserve Newsreader for editorial passages, Albert Sans for financial figures, the three original sculptures and the travelling light. The demo uses Enter, with no biometric claims.
