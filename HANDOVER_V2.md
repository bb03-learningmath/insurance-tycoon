# Insurance Tycoon: handover for version 2 (iterations 13–24)

This file is the brief for the next 12 iterations. It is written for a new Claude Code session that starts with this repository and none of the earlier conversation. Read it whole before changing anything.

## 1. Starting the session

- Work on the branch `claude/insurance-tycoon-v1`. It holds all of version 1 (iterations 1–12) and this file. `main` stops at iteration 9 unless the owner has updated it since; check with `git fetch origin main && git log --oneline -3 origin/main`.
- If the session's own instructions name a different branch to push to, follow them, and tell the owner the branch name in the first report.
- Read these first, in this order:
  1. `README.md`: how to play, the developer tools and the test commands.
  2. `SUMMARY.md`: what was built, what is assumed, known limits and the ideas list.
  3. `DESIGN.md`: the original structure.
  4. `DECISIONS.md` and the last three entries of `CHANGELOG.md`.
- Test tools: in a Claude Code cloud session, Playwright and Chromium are already installed, so don't install them again. Elsewhere, install Playwright as `README.md` describes, but outside the repository, so that no `package.json` lands in it. The accessibility check needs axe-core, installed the same way (instructions at the top of `tools/axe-check.js`).
- Run every check in section 4 once before changing anything. All should pass on a fresh clone. This setup is the start of iteration 13, not a separate step.

## 2. Who the owner is and how they work

- The owner is a beginner in insurance and not a programmer. The game is how they learn. Explain in plain language, with an everyday comparison first and the insurance term second. They read the reports in the Claude app, often on a phone.
- **Batches of 3.** Each message from the owner starts one batch of 3 iterations. Do the 3 iterations, then stop and report. Don't start the next batch until the owner asks.
- **Report after each batch, per iteration:** the new features, and the bugs caught (what went wrong, how it was found, and the fix). Give the balance numbers (bust rate, median combined ratio, level timing) and attach a few screenshots. Hand over a zip: `git archive --format=zip -o insurance-tycoon-iter-NN.zip HEAD`.
- **Starting a batch.** If the owner's message says to go (or names a batch), do its 3 iterations. If it asks a question or changes the plan, answer or update the plan first, and start only when they say so. Their latest message wins over this file.
- **Questions that come up mid-batch** (for example those in section 7): don't stop. Choose a sensible default, write it in `DECISIONS.md`, and ask the owner about it in the batch report.
- Where this file and `SUMMARY.md` disagree, this file wins. Update `SUMMARY.md` as features get built.
- **No big features beyond this file.** If an idea comes up while working, add it to the ideas list in `SUMMARY.md` and mention it in the report. Build it only once the owner agrees.
- Don't push to `main` or change GitHub settings without asking in that session.

## 3. Rules from version 1 that still hold

- The game runs by opening `index.html` from a local folder: no server, no internet, no frameworks, no build step. The code is classic scripts on the global `IT` namespace, not ES modules, because modules don't load from `file://`.
- Every tunable number lives in `js/config.js`. **Every invented number is marked `// ASSUMED`** (one note may cover a block of numbers). `SUMMARY.md` gives the count of lines in `js/config.js` that contain "ASSUMED"; keep it up to date. Never present an invented number as real market data.
- Real places and real history (district names, the 2006–07 floods, Muar's furniture trade) may be used as flavour. Prices, claim rates and fees stay invented and marked.
- No real insurer names, logos or real people. The regulator is the fictional "Lembaga Penyeliaan Insurans".
- The engine (`js/engine/`) never touches the page; the screens (`js/ui/`) never change game numbers directly. The same engine files run in Node for the simulator.
- Anything done from the developer menu stamps the save as a DEV RUN.
- **Old saves must keep loading.** Any change to the save shape bumps the save version in `js/engine/save.js` and adds a migration. Add the old save to `tests/fixtures/`.
- Same seed, same game: replays must stay exact. New random draws go through `state.rng`, and new player choices go into the replay journal.
- The game must stay accessible: the accessibility checker (axe-core) reports 0 problems, the game can be played by keyboard, and colour is never the only signal (map pins have shapes as well as colours).

## 4. Every iteration

1. Write down the problem the iteration solves, then build it.
2. Run all checks:
   - `node tools/make-presets.js` (rebuild the time-machine saves);
   - `node tools/simulate.js --games 200 --years 20` (and longer runs once careers grow past 20 years);
   - `node tools/test-saves.js` and `node tools/test-replay.js`;
   - `node tools/smoke-ui.js` (browser click-through, keyboard included);
   - `node tools/screenshot.js iter-NN` (it writes to `screenshots/iter-NN/`). Look at the shots, don't only count them.
   - `node tools/axe-check.js` (accessibility check of every screen and the main pop-ups; needs axe-core, see section 1).
3. Score each screen 1–10 for clarity, professional look, ease and fun, as in `CHANGELOG.md`.
4. Write the `CHANGELOG.md` entry (problems, changes, bugs caught, scores, checks) and any design choices in `DECISIONS.md`. Keep `README.md` true to the game.
5. Commit, tag `iter-NN`, and push the branch. GitHub refuses tag pushes from these sessions, so also push a branch copy: `git branch -f claude/tag-iter-NN iter-NN` then `git push -u origin claude/insurance-tycoon-v1 claude/tag-iter-NN`.

**Balance targets** (sensible bot, `js/engine/bot.js`):
- 3% or fewer games go bust;
- median combined ratio between 88% and 96%;
- the "hold" and "reckless" bots still go bust most of the time.

Opening a district or a product should pay on average, but some should be clearly riskier than others.

## 5. The revamps

### 5.1 All 10 districts of Johor

**Today:** the map shows 14 areas, all in greater Johor Bahru: 12 in Johor Bahru district plus Kulai and Senai in Kulai district (`areas` in `js/config.js`). Customers are spread across them by fixed shares from day one. The player can't expand, so every game, test run and screenshot plays out in the same place.

**Revamp:**
- **The map becomes the whole state.** The 10 districts are Johor Bahru, Kulai, Pontian, Kota Tinggi, Kluang, Batu Pahat, Muar, Tangkak, Segamat and Mersing. The existing 14 areas become a zoomed-in view of greater JB. The drawing stays original and stylised, not a traced real map.
- **Opening a district.** Every game starts with Johor Bahru and Kulai open, because today's map already has customers in Kulai and Senai, and the balance relies on them. Each other district unlocks at a level and opening it costs a one-off office fee. It also raises the capital you must hold, because you take on more risk. All of these numbers are ASSUMED.
- **What a district gives:** more customers (JB alone stops growing after a while), its own flood risk and claim pattern, and access to the products that belong there (5.2).
- **What it teaches:** spreading the business across regions so that one flood can't sink the company, and the opposite risk of piling into flood-prone districts for premium.
- **Engine:** keep it fast. Hold a district share per product, not a full split of every renewal group by district. Simulating a 20-year game takes about 175–250 ms now and should stay under 500 ms. Flood events pick the districts they hit. Claims carry a district as well as an area.
- **Old saves:** they load with Johor Bahru and Kulai open, like a new game, so nothing they had disappears.

Starting character for each district. This is flavour only; the numbers are for the implementer to invent and mark:

| District | Character used in the game | Products it opens or favours |
|---|---|---|
| Johor Bahru | The city, the Causeway, ports and industry at Pasir Gudang and Tanjung Pelepas | All current products; industry and logistics |
| Kulai | Senai airport, logistics parks, oil palm | Warehouse and stock, goods in transit |
| Pontian | Pineapple farms, fishing villages, low coast | Crop cover, fishing boats |
| Kota Tinggi | Rivers and serious floods (2006–07), Desaru resorts | Plantation cover; a high flood risk |
| Kluang | Inland farming town, oil palm and rubber | Plantation cover, livestock |
| Batu Pahat | Small factories and traders | Product liability, trade credit |
| Muar | Furniture makers and exporters | Product liability, industrial cover |
| Tangkak | Textile shops, farmland | Crop cover, small business |
| Segamat | Inland, serious floods (2006–07), farming | Plantation cover; the highest flood risk |
| Mersing | East-coast monsoon, islands, fishing, tourism | Fishing boats, travel |

**District permits** (agreed with the owner). Each of the levels below gives one district permit. The player chooses which open district to expand into. Kota Tinggi and Segamat can't be chosen before their own levels, because they carry the worst flood risk. The order below is the default, and the bot follows it. The levels are starting suggestions, marked ASSUMED, and the simulator may move them.

| Level | Default district | Why at this point |
|---|---|---|
| 1 | Johor Bahru and Kulai | Open from the start |
| 20 | Pontian | Next to JB, moderate risk: a gentle first expansion |
| 34 | Kluang | Inland and central: spreads risk away from the coast |
| 48 | Batu Pahat | Small factories, ready for business products |
| 60 | Muar | Furniture makers; product liability comes later |
| 66 | Mersing | East-coast monsoon; just before fishing boat cover (68) |
| 76 | Tangkak | Farmland and small shops |
| 84 (earliest) | Kota Tinggi | Serious flood risk; just before plantation cover (86), after reinsurance |
| 96 (earliest) | Segamat | The worst flood risk, for a company that can survive it |

Until the 200-level ladder exists (iteration 17), iteration 13 gives permits at the old levels instead: one at each of levels 3, 5, 7, 9, 10, 11, 11, 12, with Kota Tinggi and Segamat last.

### 5.2 From 11 to 25 products

**Today** (with the level each unlocks at):

| Level | Product |
|---|---|
| 1 | Private car |
| 2 | Motorcycle |
| 3 | Third-party car |
| 4 | Fleets |
| 5 | Reinsurance (no new product) |
| 6 | Personal accident |
| 7 | Home and fire |
| 8 | Travel |
| 9 | Medical card |
| 10 | Marine cargo |
| 11 | Engineering |
| 12 | Workmen's compensation |

**Revamp:** add 14 products in three new families. Each new family gets its own pin colour and shape on the map.

| Product no. | Product | Family | What it covers | What it teaches |
|---|---|---|---|---|
| 12 | Plantation cover | Agriculture | Fire, flood and wind damage to oil palm and rubber estates | Big policies, weather risk |
| 13 | Smallholder crop cover | Agriculture | Pineapple, durian and vegetable farms | One bad season hits every farmer at once. Commercial crop insurance is rare in Malaysia and mostly government-backed; the game shows why. |
| 14 | Livestock and aquaculture | Agriculture | Poultry, fish and prawn farms | Disease outbreaks spread between farms |
| 15 | Fishing boat cover | Agriculture | Boats and nets | Monsoon-season claims cluster |
| 16 | Industrial all risks | Industry and logistics | Factories and plants | A few customers, very large claims |
| 17 | Business interruption | Industry and logistics | Profit lost while a factory is shut after a fire or flood | Sold together with property cover; one event, two claims |
| 18 | Warehouse and stock | Industry and logistics | Logistics hubs and their contents | Many customers in one place |
| 19 | Goods in transit | Industry and logistics | Lorries on the highways and over the Causeway | Many small claims, theft and accidents |
| 20 | Plant and machinery | Industry and logistics | Cranes and excavators | Expensive, irregular claims |
| 21 | Trade credit | Industry and logistics | A customer of yours goes bust and can't pay | Claims follow the economy, not the weather |
| 22 | Public liability | Liability and financial | Injuries at shops, malls and events | Claims reported years later (a long tail) |
| 23 | Product liability | Liability and financial | Faulty goods from makers and exporters | A long tail plus rare huge claims |
| 24 | Cyber | Liability and financial | Hacking, ransomware, data leaks | Pricing something with almost no claims history |
| 25 | Professional indemnity | Liability and financial | Mistakes by clinics, engineers and accountants | Long tail, few large claims |

Each product needs:
- a claim pattern (how often, how big, how slow to report and settle);
- customer groups;
- a level and its district links;
- a licence fee and a capital requirement;
- an unlock tip in plain language;
- glossary entries;
- shocks where they fit, for example livestock disease, a ransomware wave or a recession for trade credit;
- claim stories for the map.

All numbers are ASSUMED.

**Unlock levels before the new ladder.** Iterations 14–16 come before the 200-level ladder (iteration 17). Until then, each new product unlocks at level 12 (the old top level) and also needs its linked district open. Iteration 17 spreads them across the new chapters.

The pricing desk and dashboard must stay readable with 25 products: group by family and collapse families the player doesn't hold.

**Product schedule on the 200-level ladder** (agreed with the owner). Products come faster early on, when they are simple, and slower later, when they are big milestones. All levels are starting suggestions, marked ASSUMED.

| Stage | Levels | Products (unlock level) |
|---|---|---|
| Learning the basics | 1–30, a product about every 6 levels | Car (1), Motorcycle (6), Third-party car (12), Fleets (18), Goods in transit (24), Personal accident (30) |
| Growing up | 35–80, every 6–8 levels | Reinsurance (35), Warehouse and stock (38), Home and fire (44), Travel (50), Smallholder crop cover (56), Medical card (62), Fishing boat cover (68), Public liability (74), Marine cargo (80) |
| Big business | 86–138, every 7–8 levels | Plantation cover (86), Livestock and aquaculture (93), Engineering (100), Plant and machinery (107), Product liability (114), Workmen's compensation (122), Industrial all risks (130), Business interruption (138) |
| Specialist lines | 148–175, every 12–15 levels | Professional indemnity (148), Trade credit (160), Cyber (175) |
| Mastery | 176–200 | No new products: office upgrades, badges, harder board goals |

Order rules to keep when balancing moves the numbers:
- Reinsurance comes before home and fire.
- Business interruption comes after industrial all risks.
- Cyber is last.
- A product tied to a district is still sold only in districts the player has opened. For example, fishing boat cover needs Mersing or Pontian.

Takaful is outside this ladder and unlocks by time (5.6).

### 5.3 From 12 to about 200 levels

**Today:** 12 levels on Company Points thresholds (`levelThresholds` in `js/config.js`). Almost every level unlocks a product. The sensible bot reaches level 12 after about 15 game years, and the career ends with a score at 20 years.

**Revamp:**
- **12 chapters** matching today's ladder, with about 16–17 small levels inside each, about 200 levels in all. Products, reinsurance and other big unlocks sit at the start of a chapter.
- **Every small level gives something.** Examples:
  - a district to open;
  - a new decision card;
  - a pricing or reinsurance option;
  - an office upgrade (5.5);
  - a staff team (5.4);
  - a one-off bonus;
  - a cosmetic such as a new office look or a company badge.
  
  No empty levels.
- **Pacing:** faster early on, about one level every 2–3 game months on average. Targets: level 50 around year 8–10, level 100 around year 18–20, all 25 products by about year 33, level 200 around year 38–40. The career becomes 40 years, then optional open-ended play.
- **Points:** rework the thresholds into a smooth curve. Points still come from profitable, solvent, well-run quarters, never from growth alone.
- **Old saves:** old level L becomes the first level of chapter L.
- **Presets:** `tools/make-presets.js` builds time-machine saves named `level3`, `level5`, `level8`, `level12`, `start` and `nearbust`, and `.gitignore` keeps only some of their screenshots by name. Rename them after the new ladder (for example by chapter), add a late-career preset around year 35, and update `.gitignore`, `README.md` and `tools/screenshot.js` to match.
- **Screens:** the level-up pop-up stays short. A "Next rewards" strip on the dashboard shows the next 3 levels.

### 5.4 Operations lite (staff teams)

This idea is described in full in `SUMMARY.md`, under "Headcount, hiring and operations". In short:
- **Three teams:**
  - claims handlers (affects claim speed, satisfaction and renewals);
  - underwriters and sales (how many new customers a month, and fraud caught at the door);
  - IT and systems (a one-off investment that lowers cost per policy).
- Hiring takes 1–2 months.
- An **auto-staff** switch is on by default, so beginners can ignore it.
- The bot needs staffing rules, the replay journal needs the new choices, and the save format changes.

### 5.5 More liveliness

- **Rival insurers:** 3–4 fictional companies whose prices react to yours and to the market. They appear on a league table and in the news ticker.
- **Office growth:** the company's office changes as it grows, from a shoplot in Johor Bahru to a tower. It shows on the dashboard and some upgrades are level rewards.
- **Board of directors' yearly goals:** at the start of each year the board sets 2–3 goals, such as "keep the combined ratio under 95%" or "open one new district". Meeting them gives points and a better year-end grade.

### 5.6 Takaful (Islamic insurance)

Described in full in `SUMMARY.md`, under "Takaful". In short:
- A takaful licence becomes available about 10 years into the game (around 2037), not at a fixed level.
- **The core lesson:** the customers' shared pot (the participants' risk fund) is not the company's money. The company runs it for a fee (wakalah).
- **Levers:**
  - the wakalah fee;
  - the share of surplus returned to customers;
  - an interest-free loan (qard) to the pot when floods empty it;
  - retakaful instead of reinsurance;
  - Shariah committee decision cards.
- **Products:** takaful car cover first, then takaful home cover.
- It needs a second fund next to the company's own money, in the engine, reports, saves and bug checks. Label it in the game as a simplified version, because rules differ between operators and scholars.

## 6. Iteration plan

Four batches of three. The owner starts each batch with a message and may reorder or change it then.

**Batch A: districts and the first new products**
- **13. Districts.** Whole-state map with the JB zoom, district opening, per-district flood risk, save migration, bot rules, balance.
- **14. Agriculture.** Products 12–15 with their district links, the agriculture pin shape, new shocks and stories.
- **15. Industry and logistics.** Products 16–21, including business interruption linked to property claims and trade credit linked to an economy cycle.

**Batch B: the rest of the products and the new level ladder**
- **16. Liability and financial.** Products 22–25, with long-tail claims checked against the reserve and claims-not-yet-reported logic.
- **17. 200 levels.** Chapters, rewards for every level, the points curve, a 40-year career, save migration, level-up and "Next rewards" screens.
- **18. Balance and readability with 25 products.** Pricing desk, dashboard, report and map grouped by family; 40-year simulator runs; a check of the learning tips for all new terms.

**Batch C: operations and liveliness**
- **19. Staff teams in the engine.** Teams, hiring delay, auto-staff, bot rules, replay journal, save migration.
- **20. Staff teams on screen.** The Operations screen, the link from claims backlog to satisfaction, balance with and without auto-staff.
- **21. Rivals, office growth and board goals.**

**Batch D: takaful and the final polish**
- **22. The takaful fund.** The second fund, wakalah fee, surplus sharing, qard, retakaful, reports and bug checks.
- **23. Takaful products and learning.** Takaful car and home cover, Shariah committee cards, glossary and tips, the year-10 unlock.
- **24. Final polish.** Consistency, clutter, `README.md` and `SUMMARY.md` brought up to date, a newcomer read of the README, and a full check run.

## 7. Questions to raise with the owner when they come up

- After the 40-year career: stop with a score, or continue open-ended?
- Should the takaful licence unlock purely by time (year 10) or also need a minimum level?
- Should rivals be able to go bust, or buy out the player?
- If a batch runs short of time or tokens, which iteration should move to the next batch?
