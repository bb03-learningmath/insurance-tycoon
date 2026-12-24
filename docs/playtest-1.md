# Playtest 1: a swarm of 60 players (24 December 2026)

Played on iteration 39. The fixes are in iteration 40, and the players' wishes led to iterations 41 to 43.

## What ran

| Check | Amount | Result |
|---|---|---|
| Scripted bots in the real page, before and during the swarm | 110 games, 29,505 button presses, 2,507 months | no faults |
| Whole careers without the page, each saved and loaded again on the way | 170 careers, 31,569 months, 1,773 comparisons | no faults |
| AI players with 60 different personalities, on desktop and phone | 60 of 60 finished | 169 reports, 95 different ones |
| Checkers who tried to disprove every report | 1 merged the reports, 14 checked them | 24 confirmed, 33 meant to be so, 8 opinions, 30 wrong |
| On the final code: scripted bots, new seeds | 39 games, 10,029 presses, 884 months | no faults |
| On the final code: careers with new seeds | 130 careers, 22,237 months, 1,232 comparisons | no faults |

A fault planted on purpose in a copy of the game was caught by the career bots, so "no faults" is not just a blind test.

No player crashed the game or lost a save. One reported crash came from the test tool, not the game.

## Fixed in iteration 40

- Plantation price text contradicts its own numbers
- Awkward double-colon title on a decision letter
- Formal capital restoration notice gives no visible action
- Two explanations of the 60-70% band disagree
- Takaful surplus message contradicts the takaful fund panel
- Claim card closes on 'Decide later' with no visible consequence
- Management report column header 'CP' is not explained
- Management report calls a 100% combined ratio 'under 100%'
- Backup file name truncates the company name
- Healthy price label kept on a group with 114% actual loss ratio
- Regulator letter says 150% is below a 150% comfort level
- Investments 'this year so far' in January shows last calendar year
- Young drivers premium shows 823 but slider minimum moved to 848
- Muar flood risk label conflicts with office requirement
- Dashboard change arrows lack units
- Pop-ups stack over the claims list and block clicks
- Partners locked rows show RM 0 expected commission
- Inbox year headings repeat and go out of order
- Wakalah fee lock is only shown after the change
- Hari Raya headline repeats as 'next month' a year apart with no visible event
- Healthy price label shown at loss ratios outside the 60-70% band
- Typo 'businesss' in Public liability product header
- Refund percentage does not match the table it sits beside
- Customer satisfaction shown as 76 and 75 on the same dashboard

`tools/test-playtest.js` holds 19 checks for these faults. On iteration 39, 18 of them fail. The nineteenth only checks that the page has no errors.

Two of the fixes touch rules, very slightly: pressing -5% can no longer raise a price that was already below today's lowest price, and the takaful refund percentage now uses the same year as the table beside it. 200 simulated careers of 20 years give the same balance as before (1.5% bust, median combined ratio 91.1%).

## The ten reviewers

Drawn at random from the 60: a retired teacher, a shy beginner (phone), an accountant, an empire builder, a minimalist, a map lover on the bus (phone), a micromanager, a factory boss, a claims detective (phone) and a goal chaser.

Average marks out of 10: clear 5.6, good to look at 5.4, fun 4.7, easy to use 5.4. They gave these marks before iterations 41 to 43. Nobody has marked the new version yet.

| What they said | What was built |
|---|---|
| Pop-ups pile up and cover the screen (8 of 10) | Iteration 41: one note at a time, the rest behind a bell |
| The Pricing desk is a wall of text, and "Healthy price" misleads | Iteration 42: the price as a picture |
| The Dashboard is crowded, and nothing shows where the money goes | Iteration 43: "To do now", four tabs, the RM 100 picture |

### Wishes not built yet

- Licences: less text, and a small celebration when you buy one.
- Claims desk: picture cards instead of a table, and filters as buttons.
- A bigger map on the phone, and a small map on the Dashboard.
- Operations: pictures of staff, and a progress bar for IT systems.
- Management report: bars instead of only numbers.
- "Kulai" means the whole district on one map and only the town on the other. Different names would help.

## Questions for the owner (nothing changed)

- **Cheap prices hurt very fast.** One player fell from 322% to 19% solvency in four quarters of careless pricing. Another had a combined ratio of 237% in one flood quarter. Both follow the rules. Is that too harsh?
- **Inspections are rare:** about one in 14 years for a tidy company. More often?
- **Company Points can rise in a year with a loss,** because surviving the year and meeting goals also count. Keep it?
- **The forecast is for a calm year.** In our careers, a typical year's loss ratio was about 13 points higher. The screen now says so. Should the forecast itself include it?

## Reports that turned out to be as intended

- Return percentage has no stated base
- Car product drifts into losses with no clear warning on the dashboard
- Autosave labelled Q3 2030 holds an Oct 2030 game
- Cost units inconsistent in decision letters
- Glossary has no clickable links, so link checking was not possible
- Dashboard says combined ratio 96% is making money while league table and products say losing
- Claims backlog: Dec '36 claims still open with due dates many months later and 724 open
- Dashboard says Healthy while the next quarter reports 118% combined ratio
- Home & fire loss ratio of 147% sits oddly beside a Claims desk reporting normal
- Goal-change pop-up says 'Worth 54 points' while the header shows 'Board goals' with 3 goals and no clear verdict preview
- Loss ratio period wording differs between dashboard and report
- Copy-as-text popup warns the copy may not work
- Claims team recommendation flips between 14 and 12 with no change in workload
- Kulai numbers differ between whole-state and Greater JB views
- Flood risk overlay has no text readout
- Investigations on old claims run for two years
- Map district tip blocks clicks on the map
- Premium typed below the allowed range is silently clamped
- Combined ratio swings wildly to 237% in one quarter
- Competitive points rise in a quarter with a large underwriting loss
- Slider ranges shift after a price change without explanation
- Partner commission terms changed between two looks with no visible reason
- Invested amount equals total cash exactly
- Family drivers marked 'Healthy price' despite 94% actual loss ratio
- Inspections table shows no inspection since 2038
- Moving pictures toggle: the picture caption still shows after switching off
- Paid amount does not match the claim card amount
- Dashboard goal text contradicts the headline
- Solvency collapses to 19% after four random quarters with little warning
- 'Healthy price' label shown while real-year loss ratio range tops out at 107%
- Claims team at 206% busy with no warning before the quarter ends
- Loss ratio of 147% sits outside the stated 'real year' band
- Rejected claims show RM 0 with no reason in the list

## Opinions

- Dashboard board-goal status wording is hard to read
- Claim popup says investigator found nothing wrong, yet the claim was paid
- Dashboard has too many overlapping status lines for the same thing
- Map is too small on a phone and pins crowd the labels
- Pricing desk is dense jargon for a beginner (loss ratio, combined ratio, reserves)
- Next-rewards line missing a colon before the choices
- Licences page is a long text wall
- Developer menu checkbox sits one row below the nav links, so it is easy to hit by mistake

## Reports that were wrong

Mostly the text version of the page that the players read, or two different periods being compared.

- Page error on load: CRASH IT is not defined
- IT system buy gives no visible confirmation
- Tip and popup dismissals need click numbers, not keys
- Pontian shows 0 customers and 0 claims but pins sit inside its area
- Camera film says other insurer pays but no recovery is shown
- Home & fire 147% loss ratio has no 'small' tag
- Signed partner status line reads awkwardly
- Next goal panel is stale: says reach level 24 when already at level 33
- Decision card 'Explain the price' gives no visible effect text on the card
- Rival names in league table get status text glued on
- Floating 'Loaded' notice blocks the page after Continue
- Map district buttons have no names in the text version
- Dashboard 'First steps' still tells player to Press Next month after months have been played
- Tip about first claims shows at year 37
- 'Surplus to share now: None' while the fund holds well above its 10% cushion
- Regulator inbox letters contradict the Audit & regulator page
- Start screen popup needed several attempts to dismiss
- Reinsurance appears twice in the licences list with different levels
- Office goal reads as a typo: "level 70A"
- Map edge label Indonesia (Riau Islands) runs into the frame
- No ending or verdict screen at level 200 of 200
- Missing spaces between labels and values in Company health
- Open command with a screen name did not open the screen
- Pricing desk lets cheap prices run to RM 137% loss ratio with no warning change
- Fixed bottom bar and NEWS ticker overlap the map legend
- Show tips toggle gives no visible change in the text output
- Customer satisfaction label contradicts its score
- Stray space before comma in 'Last backup' line
- Stray space before full stop in reserve and fines text
- Tip-toggle click numbers shift after each command

## Not tested

- Real phones and other browsers: everything ran in Chromium, with phone sizes imitated.
- Real people. The marks and wishes come from AI players.
- Sound.
- A second round of AI players on the new version. Only the scripted bots, the career bots and the automatic checks ran on it.

## Do it again

```
node playtest/bots.js 60 1000        # scripted bots, 60 seconds, starting at seed 1000
node playtest/careers.js 60 1000     # whole careers without the page
node playtest/server.js              # the table where AI players sit; they use playtest/play.js
node tools/test-playtest.js          # the faults found here stay fixed
```
