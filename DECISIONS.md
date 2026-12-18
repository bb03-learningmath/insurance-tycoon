# Decisions taken without asking

Choices made where the handover left room. Each one is easy to change.

## Design
- **Plain script files, no modules.** Browsers block ES modules and `fetch` when a page is opened from a local file, so every file adds itself to one global `IT` object. For the same reason, the config and presets are `.js` files, not `.json`.
- **Preset levels.** The brief says "Level 3 (motorcycle unlocked)", but motorcycle is level 2 in the ladder. Each preset means "reached level N, with the products up to N bought". The bot needs capital to buy licences, so a preset can be one or two levels above its name.
- **11 products, 12 levels.** Level 5 unlocks reinsurance, not a product.
- **Fictional regulator** named "Lembaga Penyeliaan Insurans (LPI)". Letters are clearly marked as fictional.

## Rules
- **Monthly premiums.** Customers pay monthly, which keeps cash flow simple. There is no unearned premium reserve.
- **Prices change at renewal.** Customers are kept in 12 renewal-month groups. A new price applies to new customers at once and to existing ones when they renew, so a price change takes a year to reach everyone.
- **Game over.** Cash below zero (as in the brief), or capital below zero at two quarter-ends in a row ("licence revoked"). Without the second rule a company could stay technically insolvent forever while cash lasted.
- **Solvency.** Required capital = max(RM 2m, 20% of yearly premium + 15% of reserves). Below 150% the regulator sends a warning, below 120% a formal notice, below 100% no new licences.
- **Reinsurance** has three fixed options (none / basic / strong). Each has per-claim cover plus disaster cover for a whole event such as a flood. The reinsurer's share is worked out when a claim is created, so reserves are held net of reinsurance.
- **Reinsurance cost** counts as a running cost in the expense ratio, which keeps the ratios easy to read.
- **Claims desk capacity** is sized for 140% of a normal month's claims. Surges such as floods create a backlog, slower payments and lower satisfaction.
- **IBNR** (claims not yet reported) = expected monthly claims × the product's average reporting delay.
- **Floods**: at most one per monsoon season, so the game is hard but survivable.
- **Hari Raya** moves about 11 days earlier each year, so its month drifts across the calendar. Chinese New Year is treated as February.
- **Levels never go down**, but points can, so bad quarters delay the next level.
- **Autopilot** adjusts prices only. It never buys licences or reinsurance, because those are your decisions. The simulator's bot does buy them.
- **Replay quarter** restores the state at the start of the current quarter, then replays to now with the same seed and the same decisions (prices, reinsurance, licences), using a journal. A developer action restarts the replay point, because developer changes can't be replayed. (Changed in iteration 3; before that, mid-quarter decisions were lost.)
- **Price-change log** keeps the last 80 changes, including autopilot nudges.

## Balance (V1 baseline, tuned properly in iteration 9)
- Market prices are worked out from expected claims ÷ a market loss ratio, so changing claim frequency or size keeps prices sensible.
- First tuning: the sensible bot's yearly combined ratio is about 92%, with roughly 0–1% busts in 20 years. A reckless bot pricing 28% under market goes bust within about 3 years.

## Onboarding (iteration 6)
- **No shocks in the first 4 months** (`eventGraceMonths`). The game starts in January, mid-monsoon, and a flood in week 2 taught nothing except "this game is unfair". This is a design choice, not a real-world number.
- **The starting car book is priced 8% above market** (`start.priceVsMarket`, ASSUMED: "the previous owner priced cautiously"). At market price, a small company's high fixed costs meant a hands-off first year lost about 5%. Now the median hands-off first year is about break-even, and the first quarter (monsoon plus Chinese New Year) is still often a small loss, which the first report explains.
- First-steps progress is kept in the save's existing `tipsSeen` list, so the save format doesn't change.

## Decision cards (iteration 7)
- Added at the owner's request (not in the handover), as the most useful way to make the game less "watching dashboards".
- Costs scale with the company (a fixed sum plus a share of last month's premium), so a card matters at level 2 and level 10 alike. All costs and effects are ASSUMED and live in `config.js` under `dilemmas`.
- No option is a trap or a sure win. Over 100 fifteen-year games, always taking the first, last, default or a random option all gave 0% busts, with combined ratios within about 2 points of each other. Choices change the flavour of a run, not whether it survives.
- Unanswered cards (simulator, autopilot, an old save) take the card's default option at the start of the next month, so games without a player still work. Answers go in the replay journal.
- A flood always brings the "claims are piling up" card, so a flood becomes a decision, not only a bill.

## Climate, pandemic and career (iteration 9)
- Added at the owner's request. All numbers are ASSUMED and in `config.js` under `climate`, `reinsuranceCycle`, `career` and the `pandemic` event.
- **Climate growth is small (2% a year more likely, 1% more severe).** At 3% and 1.5%, about 3 in 100 bot games went bust and median capital fell by about 70%. The point is a slow squeeze you can see and plan for, not a game you can't win.
- **Competitors don't price climate in.** So the player can't simply follow the market on home insurance late in the game. This is the lesson.
- **The reinsurance price index** rises after flood years and eases in quiet years, capped at +40%. Without a cap it ratcheted up for good after a run of floods.
- **The pandemic is a shock, not a product.** It changes claims and sales across products for about 8 months, at most once in 15 years.
- **Career score** = yearly grades + 50 per level + up to 600 for final capital (growing with the square root of capital, so huge capital doesn't drown out the rest). It appears once, after 20 years; you can keep playing.
- **The sensible bot** buys strong reinsurance only once it sells home insurance, never just because capital is thin. **Autopilot decisions** pick the cheapest option when solvency is below 150%.
- **Target difficulty:** 1–3% busts for a sensible but simple bot over 20 years, 100% for careless pricing.

## Late game (iteration 10)
- **Competitors reprice once claim costs get more than 10% ahead of their prices** (`marketRepricing.maxClaimsGap`, ASSUMED). Without a limit the drift never stopped: medical cards and travel became unwinnable late in the game, which taught nothing.
- **The climate trend is not repriced by competitors** (iteration 9 decision kept): home insurance stays the hardest product, by design.
- **History thinning:** per-product detail kept for 3 years of quarters and 3 years of months; months older than 10 years keep only chart fields. The full yearly records are always kept.
- **The inbox badge counts only regulator letters.** Decision results and licence notes are records, not tasks.
- **The "capital has shrunk" warning** needs a 10% fall over 3 years. A gentler rule ("not growing") fired for years in every game during the normal early wait for capital, so it was noise.
- **Dev fast-forward stops only at floods and pandemics** by default. Stopping at every shock made it useless late in the game.

## Accessibility (iteration 11)
- Target: WCAG 2.1 AA text contrast (4.5:1), checked with axe-core during development. axe-core is not part of the game, which stays dependency-free.
- **Colour plus something else wherever colour carries meaning:** lights get symbols, map pins get shapes, and changes carry signs and arrows. Chart lines rely on the colour-blind-safe palette; some also differ by thickness or dashes (the combined ratio is thicker, running costs are dashed).
- **Minimum text size 12 px.** Icons (the help "?" and one-letter claim status symbols) are the only exceptions.
- The top bar says "points", not "CP"; the full name is on hover and in the Glossary.

## Process
- **Tags on GitHub.** This environment's GitHub connection refuses tag pushes, so each tag also gets a branch with the same content: `claude/tag-v1`, `claude/tag-iter-01`, and so on. The real git tags exist in the local repository and in the zip.
- **Screenshots** are JPEG (quality 72). The tool takes all 6 presets × 11 screens × 2 sizes, but only start, level 8 and level 12 are committed.
