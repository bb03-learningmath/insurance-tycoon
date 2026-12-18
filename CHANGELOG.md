# Changelog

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
