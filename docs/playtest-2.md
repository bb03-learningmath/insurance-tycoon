# Playtest 2: 60 more players (24 December 2026)

Played on iteration 43. The fixes and the players' wishes are in iterations 44 to 46.

## What ran

| Check | Amount | Result |
|---|---|---|
| Scripted bots on iteration 43 | 39 games, 10,029 button presses, 884 months | no faults |
| Whole careers on iteration 43, saved and loaded on the way | 130 careers, 22,237 months, 1,232 comparisons | no faults |
| AI players with 60 different personalities (31 desktop, 29 phone) | 60 of 60 finished | 174 reports, 109 different ones |
| Checkers who tried to disprove every report | 1 merged the reports, 14 checked them | 7 confirmed, 37 meant to be so, 20 opinions, 43 wrong, 2 could not be settled |
| Scripted bots on the new screens, first try | 16 games, 4,800 presses | **1 fault**, made in iteration 46 and fixed |
| Scripted bots, after that fix | 15 games, 3,969 presses, 369 months | no faults |
| Careers on the final rules | 28 careers, 6,180 months, 348 comparisons | no faults |
| Balance: 200 careers of 20 years | 1.5% bust, median combined ratio 91.1% | same as before |

No player crashed the game or lost a save.

## Fixed

- District captions on the phone map were too small to read.
- The regulator's letter in two saved example games said 150% is "below 150%".
- "Large claims" meant RM 50k in one place and RM 100k in another on the Claims desk.
- Board goals that nobody had started were labelled "Close". They now say "To do".
- The auditor sent a "Clean audit" letter to a company that owed more than it owned.
- "1 people" on the Operations screen.
- The auto-staff button told screen readers the opposite of its label.

Also changed, although it worked as designed: a typed price outside the limits is still moved to the limit, but the game now says so.

Two faults came in with the new screens and were caught before release: the big map and the side map shared internal names, and tapping a map filter closed the fold it was in.

`tools/test-playtest.js` has 8 new checks for these. All 8 fail on iteration 43 and pass now.

Not settled: a "Continue" button that did not react once on a phone, and a cash figure that differed between two looks. The checkers could not make either happen again.

## The twenty reviewers

Drawn at random from the 60. Average marks out of 10:

| | Round 1, iteration 39 (10 reviewers) | Round 2, iteration 43 (20 reviewers) |
|---|---|---|
| Clear | 5.6 | 5.9 |
| Good to look at | 5.4 | 5.5 |
| Fun | 4.6 | 4.5 |
| Easy to use | 5.3 | 5.7 |

The marks hardly moved, and fun not at all. The main complaint was the same: too much text. **Nobody has marked iterations 44 to 46 yet.**

| What they said | What was built |
|---|---|
| Licences is a wall of text, and buying one gives no reaction | Iteration 44: a shelf of pictures, and a celebration |
| Investments, Partners, Reinsurance, Operations explain before they let you choose | Iteration 44: the choices first, the explanation behind "How it works" |
| The Claims desk is a table (about 8 of 20) | Iteration 45: picture cards, the table behind a button |
| Letters, glossary and saves read like forms | Iteration 45: folded |
| The map is small and grey, and the flood rings are faint | Iteration 46: the map from above, flood risk in colour and drops |
| Tips, pricing notes and reports are long | Iteration 46: one line, the rest behind "more" |

## Words on each screen, before and after

Counted at level 50 by `tools/word-check.js`. "In view" is what you see without scrolling on a 1440 x 900 screen. Nothing was deleted from the rules or explanations; most of it moved behind a tap.

| Screen | In view, 43 | In view, 46 | Whole page, 43 | Whole page, 46 |
|---|---|---|---|---|
| Dashboard | 123 | 123 | 301 | 302 |
| Pricing desk | 240 | 211 | 275 | 243 |
| Claims desk | 255 | 65 | 859 | 65 |
| Operations | 242 | 86 | 325 | 86 |
| Johor map | 154 | 86 | 173 | 89 |
| People | 245 | 133 | 497 | 137 |
| Policy register | 96 | 66 | 268 | 66 |
| Management report | 150 | 57 | 187 | 83 |
| Licences | 397 | 48 | 1,532 | 102 |
| Reinsurance | 231 | 69 | 231 | 69 |
| Investments | 257 | 50 | 257 | 50 |
| Audit & regulator | 312 | 65 | 355 | 65 |
| Partners | 322 | 104 | 403 | 104 |
| Takaful | 260 | 49 | 260 | 49 |
| Inbox | 207 | 142 | 864 | 142 |
| Save & load | 131 | 55 | 131 | 55 |
| **All 16 screens** | **3,622** | **1,409** | **6,918** | **1,707** |

The check fails when a screen or pop-up goes over its limit, so the text cannot creep back.

### Wishes not built yet

- The street and the map should react more: people queueing after a flood, a branch opening on the map with its first customers.
- Weather on the farms for crop cover.
- A small picture and "see also" links in the Glossary.
- Companies as picture cards on Save & load.
- Investments: show what a choice does to solvency before you choose it.

## Questions for the owner (nothing changed)

- **Bold investing can hurt a lot.** One player lost about a quarter of their capital in one bad year. Is that too harsh?
- **Neglect is punished quickly.** One player who hardly changed prices fell from 322% to 125% solvency in three year-ends. This matches the question on cheap prices in round 1.
- **"Healthy price" can stand beside a last-year loss ratio of up to 80%.** The warning starts above that. Start it at 70%?
- The four questions of [round 1](playtest-1.md) are still open.

## Reports that were wrong or meant to be so

- Playtest tool cannot start a run: page.evaluate fails on null state
- Dashboard cash says 'no change' while cash rose RM 6.79m to 7.21m
- Reinsurance unlock level is shown as both L35 and L38 on the Licences page
- Old open claims sit in the queue for about a year with a stale close date
- Pricing desk shows a higher expected premium than the total of the groups
- Start-new-company pop-up stays open; click 3 and reload do not clear it
- Claim paid amounts above the estimate shown beside them
- Partner commission rate changes after ending the agreement
- Claim notice from Jul 2031 keeps floating on later screens
- Combined ratio 102% shown while loss ratio is 59% and cash grows
- Claims team overloaded after manual cuts, no warning in the quarter run
- Capital falls every year with no action, and solvency drops from 322% to 125%
- Loss ratio change shown as 18 points, but the report's quarters give about 17
- Show tips turned off after starting a new company
- Pricing screen does not open from the text commands
- Map district buttons have no names in the keyboard text view
- Dashboard headline says 'Healthy' and 'All five warning lights are green' at the start, yet the same screen after four quarters says 'Roughly breaking even' with combined ratio 98% and a red goal
- Stray unlabeled control '[3 4]' in the header
- Game over after one quarter-end with capital below zero, no warning between
- Product loss ratios do not reconcile with the overall loss ratio
- Show tips off still shows the tip-style explanations
- Menu button (☰) click never registers
- Solvency still shows 'fine' while the combined ratio is 179%
- Inbox is a very long single text list with no way to scan it
- 'Your first claims' tip shows in year five, and it is the dashboard tip used in the first days
- Game-over state does not block play
- Claims desk 'Your decisions have cost' total did not change after more paid decisions
- Garbled sentence on pricing desk
- Pricing labels say 'Healthy price' or 'Fine' while last year's loss ratio was far above the 60-70% band
- Monthly news pop-up eats several calls before play can start
- Run of four quarters ended in a different month than expected
- Missing punctuation in 'Good margin A little dear' and 'Office floor' lines
- Stale control numbers after toggling flood risk
- Medical card and third-party car loss ratios above the 60-70% band with no clear warning in text
- Held-back reward pick-ups only surface via a Choose button
- Save list shows only two saves despite the promise of eight quarters
- Two districts show the same customer count in Greater JB
- Missing colon in reward lines
- Random card answers ran a whole rescue with no player choice
- Public liability marked Healthy price at the top edge of the band
- New company missing from the saved list after switching back
- Set price command did not change the Young drivers price
- Stray space before full stop in company line
- Dashboard First steps still shows 0 of 6 done
- Unlabelled numbers in the premium cards
- Customers collapse at max price with no warning in the pricing numbers
- Retakaful Choose buttons show no selected marker
- Header cash and capital changed on switch with no turn played
- Click on Open-in-Kluang did not open the branch
- Floating claim notice covers the report chart
- Pricing legend is colour-only and tiny
- Lowest-allowed prices run at 139% loss ratio with no stop before the first renewal
- Map filter for claim families and time range use long text chips
- Next goal says Reach level 50 after the player is already level 56
- Company name accepts a negative number and shows it as the dashboard heading
- Madam Helena toast covers the branch-office purchase button on the Johor map
- Family drivers 'market' price moved between two views
- Takaful fund year table checks out, no arithmetic fault found
- Claims team recommendation contradicts its overload
- Next goal contradicts itself after licence unlocks
- Save timestamp uses US date format in a Malaysian game
- Dashboard office sign clipped by the Uncle Tan speech bubble
- Out-of-range premium typed into pricing boxes is silently clamped, with no message
- Management report figures reconcile (no bug found)
- Premiums set to market show a 70% expected loss ratio while the last year ran 106-111%
- Reinsurance shows Current on Strong cover but Licences still says Available
- Copy-as-text dialog says the page may not copy
- DEV RUN stamp overlaps the Industry and logistics heading
- No visible ending at level 200 of 200
- Claims desk says 'Nothing to sign' but lists claims waiting for a decision
- Board goal 'combined ratio' disagrees with the dashboard
- Board goal note contradicts itself
- Map legend and status line clipped by bottom NEWS bar
- Yearly grade does not follow the combined ratio
- Travel licence advice contradicts itself on the dashboard
- Next-goal capital does not match the header capital after the fee
- Claims desk backlog grows large with almost all new claims from Goods in transit
- Greater JB map labels sit under claim pins
- Dashboard 'Premiums in' is a monthly figure while the report shows quarters
- One Bold investment year can wipe out a quarter of capital and drop solvency into danger

## Opinions

- Quarters and levels race ahead with no pause
- Next-goal capital figure is unclear next to total capital
- Flood-risk rings barely visible on the map
- Claims list floods the phone with 50 rows of text
- Too much explanatory text on first screens
- Every screen opens with a tip box plus a tips counter
- Licences page is a wall of text
- Management report carries three explanation blocks before the table
- Partners screen is a long wall of text on a phone
- Too much text for a child on the Pricing and Dashboard screens
- Operations page packs IT systems table and chart text together
- Surplus line reads awkwardly when empty
- Pricing screen shows 27 products as a long list of buttons with numbers
- Explanation cards and the Got it / Turn tips off buttons are small text
- Jargon with no plain meaning on the report
- Save & load screen is text-heavy for a player who just wants to switch
- Glossary cards mention other terms with no visible links
- Johor map is pushed down the phone screen by tip text and a speech bubble
- Management report uses two terms for one figure: 'Costs' column vs 'Expense ratio'
- Solvency falls from 150% to 133% the moment the investment style changes, with no preview

## Not tested

- Real phones and other browsers: everything ran in Chromium, with phone sizes imitated.
- Real people. The marks come from AI players.
- Sound.
- A new round of AI players on iterations 44 to 46.
