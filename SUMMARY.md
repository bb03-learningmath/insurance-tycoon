# Summary

## What was built

A browser game about running a small general insurer in Johor, built from the handover document in 12 iterations plus a first version (version 1), then extended by the version 2 handover (`HANDOVER_V2.md`) from iteration 13. It runs from a local folder with no server and no internet. The game itself has no outside libraries; the test tools use Node.js and Playwright.

**The game**
- One turn is one month, from January 2027. Customers renew in monthly groups and react to price. Claims arrive at random (how often and how big depend on the product and customer group), many take months or years to settle, and the company must hold reserves for them, including claims not yet reported.
- 25 products (27 with the two takaful ones) on a 200-level ladder in 12 named chapters (iteration 17), each with a licence fee and a capital requirement, and reinsurance from level 35. Every level gives a reward: a licence, a district permit, a decision card, an office upgrade, a badge or a short boost. The four agriculture products (iteration 14: plantation, smallholder crop, livestock and fish farms, fishing boats) are sold only in their own districts. Six industry and logistics products (iteration 15) add factories, business interruption claims that arrive together with fire claims, warehouses in the Kulai logistics park, lorry loads, machinery, and trade credit that follows an economic cycle. Four liability and financial products (iteration 16: public liability, product liability, cyber, professional indemnity) add claims reported years late and a risk with no history.
- Investments (iteration 19): the float is invested in a Safe, Balanced or Bold style, with random monthly returns, a rare market crash, and a higher capital requirement for bolder styles. Investment income is kept apart from the insurance result and never earns Company Points.
- Audits and inspections (iteration 20): reserve strength (Cautious, Normal, Optimistic), a yearly audit that objects to optimistic reserves, and regulator inspections that bring warnings with deadlines and fines.
- Partnerships (iteration 21): co-insurance offers to lead or follow on very big risks, sales partners (car dealers, a bank, a comparison website), a yearly motor pool levy, and buying customers from a struggling insurer.
- Staff teams (iteration 22): claims handlers and underwriters with salaries and hiring delays, IT systems that make everyone more productive, and auto-staff on by default, on a new Operations screen (iteration 23). The Pricing desk shows a likely range for a real year. Reinsurance gets cheaper as the company grows, because it keeps more of each claim.
- Rivals, board goals and an office building (iteration 24): four fictional rival insurers in a league table on the Dashboard, whose prices react to yours; three goals from the board each January, with points in December and a better grade if all are met; and a building that grows from a shophouse to a landmark tower as the company levels up.
- Takaful (iteration 25): a participants' fund kept apart from the company's money, with the wakalah fee, surplus sharing, qard, retakaful and Shariah-compliant investments, and takaful car cover from 2037 at level 50.
- Takaful home and the Shariah committee (iteration 26): takaful home cover (after takaful car, level 62), three Shariah committee decision cards (non-compliant shares, late-payment charges, a hibah gift after floods), a Dashboard takaful card, and new Glossary entries.
- More luck (iteration 27): the market's mood (soft or hard markets), permanent jumps in one kind of claim cost (car parts, hospital bills, building materials), and good and bad years for each product, shown on the Pricing desk, in the news and in the annual report.
- Later chapters, trust that matters and "welcome back" (iteration 39): fourteen story cards for later levels, people who help you from three hearts or work against you, and a page that shows where you were after a break.
- A rival with a face and goals you pick (iteration 38): Madam Helena, a yearly race on the combined ratio, seven story cards and her comments; and a January list where you swap the board's goals or make them harder for double points.
- Rewards you pick and "Because you..." notes (iteration 37): a choice of three small rewards at about half of the levels, and short notes that link customers, claims and money to your own decisions.
- People who come back (iteration 36): five characters with faces, trust and stories told over 18 new decision cards that remember what you chose, a People screen, and more decisions in the first years.
- A living street and the month in pictures (iteration 35): your office on its street, with staff, customers, weather and festivals read from the game; four comic panels after each turn; and a moving picture for each kind of claim.
- Backup and the Claims desk (iteration 34): a backup file or backup text that moves a game to another device; about three big claims a year that need your signature (pay, investigate or offer less, with two clues each); and a story with every step for each claim.
- District pace (iteration 33): Muar, Mersing and Tangkak open only from level 60 (Kota Tinggi 84, Segamat 96), so the first three permits go to Pontian, Kluang and Batu Pahat.
- Phone layout (iteration 32): below 720 pixels the time buttons sit in a bottom bar, the menu folds behind ☰, cards stack in one column and wide tables scroll sideways. `tools/phone-check.js` checks every screen at Pixel 7 and iPhone 13 sizes.
- Reassurance (iteration 31): the game saves after every month and when closed, a "✓ Saved" note in the top bar (amber if saving failed), undo of the last month, and a double-check before buying a licence, opening a branch or ordering IT.
- Colour and less text (iteration 30): a colour and icon for each product family, cartoon faces on decision cards, long introductions cut to one sentence with "more", and drawings in empty spaces. Before and after pictures: `screenshots/batch-f-before-after/`.
- Breaking news and good news in bright comic style (iteration 29): 26 cartoons, a front-page pop-up with "What it means for you" for big shocks and big wins (at most one a month), corner news flashes for smaller stories, cartoons in the ticker, Inbox clippings, the annual report and the autopilot report, and a setting for how much pops up.
- A Johor map that slides in from the right on every screen (iteration 28): a satellite-style view with floods filling the districts they reach, this month's claims popping up, and a feed of the biggest claims.
- All 10 districts of Johor (iteration 13). Johor Bahru and Kulai are open from the start; the other eight open with district permits earned at levels 20–96. Each district has its own market size, everyday claim risk and flood risk; each flood reaches some districts and not others.
- Shocks: floods, a fraud ring, repair cost spikes, dengue, port storms, a construction collapse, haze, a rare pandemic, and for agriculture a dry spell, a farm disease outbreak, east-coast storms, a logistics park fire and a recession. Floods become slowly more likely over the years (climate change), and reinsurance gets dearer after flood years.
- 37 kinds of decision card, a regulator that writes letters, a map of the whole state drawn from real district boundaries (official open data, simplified), with a zoom into greater JB and a story for each claim, quarterly and year-end reports, Company Points and levels, and a 40-year career ending with a score.
- Game over when cash runs out, or when capital is below zero at two quarter-ends in a row.

**Learning**
- A glossary in which every term starts with a simple picture, tips on the first visit to each screen, a first-steps checklist, and plain-language explanations in every report.

**Tools**
- A developer menu: fast-forward, time-machine saves, set values, unlock, trigger shocks, seed and exact replay, bug checks. Anything done there marks the save as a DEV RUN.
- A headless simulator, a preset builder, save and replay tests, a browser click-through test (keyboard included), and a screenshot tool.
- JSON save files with version migration, and autosave in the browser.

**Balance at the end of iteration 36** (sensible bot: auto-staff, Balanced investments, Normal reserves, the car dealers signed, every co-insurance offer followed, takaful at default settings): 400 games × 20 years give 2.0% bust and a median combined ratio of 91.4%; 100 games × 40 years give 2% bust and about 90%. Level 50 comes at about year 9, level 100 at about 18.8, takaful car at year 10 and takaful home at about 11.5, every product by year 32, and level 200 at about year 38 in 95 careers out of 100. The takaful fund shares a surplus in 86% of years and needs a qard in 14%. A 20-year game takes about 455 ms (520–550 ms on a slower day for the test machine, with the same code). A bot that never changes prices, or prices far below the market, goes bust in every game.

## What is assumed

Every number that shapes the game is in `js/config.js`. The made-up ones are marked `ASSUMED` (101 lines in `js/config.js` contain "ASSUMED"; one note can cover a block of numbers, such as the district table): claim frequencies and sizes, market prices, how often claims need your signature and how reliable the clues are, how often story cards come and what they cost, licence fees, capital rules, shock odds, the climate trend, reinsurance prices, decision costs, points, investment returns, audit and inspection odds and fines, partnership sizes and commissions, salaries and team sizes, rivals' sizes, growth and price moves, board goal targets and points, the takaful fee, cushion, refund effect and retakaful prices, the market moods, claim cost jumps and good and bad years, the level ladder (pace, office upgrades, badges, boosts), and every district number (market size, claim risk, flood chance and depth, office fees, rent, capital and permit levels). None is real market data. The regulator, the companies and the people in claim stories are fictional. The design choices behind the numbers are in `DECISIONS.md`.

## Where to find things

- How to play and how to use the tools: `README.md`.
- What changed in each iteration, the bugs found and the scores: `CHANGELOG.md`.
- Each iteration is tagged `iter-01` onwards (and `v1`). GitHub refuses tag pushes from this environment, so each tag also has a branch `claude/tag-iter-NN`.

## Known limits

- The Pricing desk's "expected loss ratio" leaves out seasons (about +10% for car) and shocks (about +13%), so real car claims run about 20–30% above it. The Pricing desk now says so. Changing the preview itself is waiting for the owner's answer (raised after iteration 14).
- The company still grows large over 40 years (median capital about RM 5 billion at the end, premium mostly from medical cards and business lines), but the combined ratio stays around 90% throughout (iteration 18). A 40-year game takes about 2 seconds to simulate.

- Saves grow with the company: a late-game save with every product holds thousands of open claims. Since iteration 16 claims are stored as compact rows, which halved the size (the level 12 preset went from 1.3 MB to 0.7 MB). The year-35 preset is about 1.6 MB. Autosave drops the oldest slot if browser storage fills.

- Home & fire is the hardest product: it pays out about 97% of premium before reinsurance over long games. That is intended (floods), but players need strong reinsurance to make it pay.
- Players who price at market climb slowly early on: capital can stay at RM 4–6m for several years. The Dashboard warns when capital shrinks.
- The map's individual claim pins can't be reached by keyboard (areas can). Charts are pictures; their numbers are also in tables or cards.

## Ideas not built (yet)

The plan for building these is in `HANDOVER_V2.md` (iterations 13–27). Where the two differ, the handover wins.

### Headcount, hiring and operations
*Raised by the owner after iteration 4. Not in the original handover; planned in `HANDOVER_V2.md` (iterations 19–20).*

**How it works today:** staff costs grow by themselves with the number of customers (`staffPerPolicyPerMonth` in config), and the claims desk grows by itself to 1.4× the expected number of claims. Operations exist, but the player has no say in them.

**The idea, kept light ("Operations lite"):** one Operations screen with three teams. The player sets each team's size and pays monthly salaries. Hiring takes 1–2 months and training a little longer. An **auto-staff** switch, on by default, keeps today's behaviour for beginners.

| Team | What it changes |
| --- | --- |
| Claims handlers | Desk capacity, so how fast claims are paid, so satisfaction, so renewals. Too few: backlog and complaints. Too many: wasted salary. |
| Underwriters / sales | How many new customers you can take on each month. Fraud caught at the door. |
| IT and systems (one-off investment) | Lowers the cost per policy over time: economies of scale. |

**Pros:**
- It teaches something real. The expense ratio is the half of the combined ratio that management controls. The cost-versus-service trade-off is a big part of running an insurer.
- It gives the existing claims-backlog → satisfaction → renewals chain a lever. Today that chain rarely matters because capacity grows by itself.
- Floods become operational crises (hire temporary staff or let the queue grow), not just a number on a report.
- Price stops being the only lever, so there are more interesting decisions in the mid-game.

**Cons:**
- More for a beginner to manage, and tycoon games easily slide into micromanagement. The auto-staff default is there to stop that.
- Every new number (JB salaries, claims per handler per month, hiring time) is invented and would have to be flagged ASSUMED.
- The game is tuned with automatic staffing. Player-driven staffing changes bust rates, so it needs another tuning pass with the simulator, and new bot rules.
- The save format changes (version 2 with a migration for old saves). Replay needs the new decisions in its journal.
- Scope: about 2 iterations' worth of work.

**Recommendation:** build it after iteration 12 as its own milestone, with auto-staff on by default. Then balance, saves and replay can be tested properly, without rushing it into a polish iteration.

### More products (towards 25) and about 200 levels
Raised by the owner. Districts were built in iteration 13. Agriculture was built in iteration 14, industry and logistics in iteration 15, liability and financial in iteration 16. Still to come: a ladder of about 200 levels in 12 chapters. Details in `HANDOVER_V2.md`, section 5.

### More liveliness
Suggested during iteration planning. Decision cards, the map, claim stories, the climate trend and the career ending came in iterations 7–9; rivals, the office building and board goals in iteration 24. Not built yet:
- rivals that can go out of business, merge, or try to buy you;
- a rival's price cut that hits only the product it cut (today it is a small overall effect);
- a celebration pop-up when you overtake a rival (today it is a news line);
- board goals you can choose from a short list, with a bigger reward for a harder goal.

### Suggested in December 2026, liked by the owner, not built yet

### Takaful (Islamic insurance)
Built in iterations 25 and 26 (see the feature list above). The original plan, kept for reference:
- **When it appears:** a takaful licence becomes available about 10 years into the game (around 2037), not at a fixed level.
- **What it teaches:** the customers' shared pot (participants' risk fund) is not the company's money. The company runs it for a fee (wakalah).
- **New levers:**
  - the wakalah fee, as the pricing lever;
  - how much surplus to share back with customers;
  - an interest-free loan (qard) to the pot when floods empty it;
  - retakaful instead of reinsurance;
  - Shariah committee decision cards.
- **Products:** start with takaful car cover, then takaful home cover.
- **Cost:** the biggest change yet. It needs a second fund next to the company's own money, in reports, saves and bug checks. It would be labelled as a simplified version, because the rules vary between operators and scholars.

### Reassurance ideas not built yet (owner to decide)
- A "Learner" safety net: if the company goes bust in the first 5 years, offer a restart from the last safe quarter, clearly marked like DEV RUN.
- The street outside your office changes with the district (beach, factories, city), instead of always the same row of shops.
- A clear countdown before game over ("If the next quarter looks like this one, your licence is revoked") with a "Show me how to fix it" button.
- "This is normal" notes on bad news caused by bad luck (the luck system knows which swings were luck).
- A visible "Year 9 of 40 · Chapter 3 of 12" progress line.

### Small ideas from Batch F (iterations 28–30)
- The map panel could zoom into greater JB too, and show a little animated rain cloud over flood districts before a flood is announced (a hint from the weather service).
- Keep the news clippings in the save, so a 40-year career has a scrapbook to look back on at the end.
- A short sound for each front page (a newspaper thump, a cheer), when Sounds is on.
- Comic pictures for the decision cards themselves, not only faces.
- More family colour: the Management report's product table and the Policy register could use the family icons too.

### Small ideas from Batch E (iterations 25–27)
- A rival that starts a price war in the soft market (named in the news) and a small chance it goes bust in the following hard market.
- A "fund health" warning on the Takaful screen before December when a qard looks likely.
- Let the player give a one-off price rise to all products after a claim cost jump with one button.
- Show the market mood as a small chip in the top bar.

### Small ideas from Batch C (iterations 19–21)
- Let the player renew a shared risk at the end of its year instead of waiting for a new offer.
- A Dashboard card for the Partners screen (open shared risks and signed partners).
- Show the motor pool levy as its own line in the year-end report.

### Small ideas from Batch B (iterations 16–18)
- Let the player choose their own reinsurance retention (the amount kept on each claim) instead of two fixed options, now that the price follows the risk.
- A "Show seasons and shocks" switch on the Pricing desk that adds the usual allowance to the preview (waiting for the owner's answer on the preview).
- Move very old closed months of history into a yearly summary to keep late-game saves under 1 MB.

### Expanding beyond Johor (owner's idea, December 2026; on the back burner after Batch D)
After the 40-year career, the company could expand to other states, unlocking one about every 30 levels. That needs levels past 200 (or a second ladder), a map and districts for each state, its own market sizes and flood risks, and rivals there. It is too big for a batch's spare room. Plan it after Batch E, or as part of version 3.

### Version 3 ideas (decided by the owner: not in version 2)
- Shareholders: raising capital by selling part of the company, and paying dividends.
- Company tax on profit.
- Customer complaints and a financial ombudsman as their own system.
- Interest rates that rise and fall over the years and drive investment returns.
