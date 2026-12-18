# Changelog

## Iteration 1: visual foundation (tag `iter-01`)

**Problems found (looking first):**
1. At 1024 px wide the top bar wrapped onto two rows.
2. The fixed news ticker covered the bottom of the sidebar (the tips toggle was cut off) and of each screen.
3. Charts: y-axis labels were clipped ("M 25.0m"), x-axis labels overlapped at the right end, ticks landed on odd values (6.25m, 18.8m), and text shrank in narrow cards.
4. The design system wasn't fully tokenised: hard-coded colours, different button heights, text sizes not on a scale.
5. The top bar said "month 133", which means little to a player.

**What changed:**
- One design system in `css/styles.css`: a type scale (`--fs-*`), control heights (`--ctl`), status colour tokens including amber, a focus ring token, and consistent buttons, chips and inputs.
- The top bar stays on one row at 1024 px; the company name shortens with "…" and secondary labels hide on small screens.
- The layout reserves room for the news ticker, so nothing hides behind it.
- Charts use round ticks (RM 2m / 4m / 6m, 50% / 100%), have a wider label gutter, space x-axis labels so they never overlap, and cap their height.
- The top bar shows "year 12 of play" instead of "month 133".
- Sidebar labels no longer wrap.
- Screenshots are now JPEG. Only the start, level 8 and level 12 sets are committed, to keep the repository small.

**Bugs caught:** none in the game. The UI smoke test read the wrong pop-up once tips started queueing; the test is fixed.

**Scores (clarity / looks professional / easy to use / fun, out of 10, before -> after):**
| Screen | Before | After |
|---|---|---|
| Dashboard | 7 / 7 / 7 / 6 | 8 / 8 / 7 / 6 |
| Management report | 6 / 6 / 7 / 5 | 8 / 8 / 7 / 5 |
| Licences | 7 / 7 / 7 / 6 | 7 / 8 / 7 / 6 |
| Pricing desk | 6 / 6 / 6 / 6 | 6 / 7 / 6 / 6 |
| Claims desk, Policy register | 7 / 7 / 7 / 5 | 7 / 7 / 7 / 5 |
No screen got worse.

**Decisions taken without you:** JPEG screenshots, and only 3 of the 6 presets committed.

**Known issues left:** the pricing table scrolls sideways at 1024 px (iteration 4). Warning lights rely on colour alone (iteration 11).

**Checks:** simulator 200 games: 0 busts, 0 bug flags. All presets and the V1 fixture save load and play. UI smoke test passes. No JavaScript errors.

## Version 1 (tag `v1`)

**What changed.** The first complete version of the game:
- the monthly engine (customers react to price, claims by frequency and severity with long tails, reserves and IBNR, reinsurance, shock events, Company Points, levels, licences with fees and minimum capital, game over, seed, save/load with migrations, autosave every quarter);
- a headless simulator and bot;
- the preset generator;
- the developer menu (fast-forward, time machine, set values, unlock, trigger events, jump, replay, bug checks);
- 10 screens plus quarterly and year-end reports, regulator letters, a news ticker, a glossary and just-in-time tips.

**How to run.** Double-click `index.html`. Testing tools are listed in the README.

**Bugs caught while building:**
- Floods could strike twice in one monsoon and cost 5–6 months of premium each. 12% of bot games went bust. Floods are now milder, with at most one per season.
- Claims-desk capacity grew with policy count, but fleets and workmen's comp claim far more often per policy. Late game, some claims waited 35 months. Capacity now follows expected claim volume.
- Long-tail settlement had no upper limit (one claim took 111 months). It is now capped at 4× the product's normal time.
- Saves were about 700 KB because of unrounded numbers, close to the browser's storage limit for 8 autosaves. Numbers are now rounded and old detail trimmed (largest preset now about 490 KB), and autosave clears old slots if storage fills.
- Just-in-time tips stacked on top of each other and covered the "Next quarter" button. Tips now show one at a time.

**Checks.** Simulator (200 games × 20 years): 0 bug flags. All presets load and play a year cleanly. UI smoke test: all steps pass with no JavaScript errors.
