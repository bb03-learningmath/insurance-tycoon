# Decisions taken without asking

Choices made where the handover left room. Each one is easy to change.

## Fonts (iteration 51)
- **Two fonts, not one.** Source Serif 4 has the character, but thin serif letters are harder to read in small labels and tables.
- **Fonts are written into the stylesheet** instead of separate files, because some browsers restrict font files when a page is opened from disk.

## Music and sounds (iteration 50)
- **On by default, music at 45%.** Hidden sounds were never found. The mute button is always in view.
- **All music is new and written for this game.** No folk songs or known tunes, so nobody's rights are touched.
- **One festival layer for every festival.** Imitating each community's music with a few computer tones would sound like a caricature.
- **No music of its own for Takaful,** so that nothing sounds like imitated religious music.
- **A flood changes the music for the month after it,** a pandemic does not: it can last a year, and a year of worried music wears people out.
- **Pressing through screens quickly keeps the music;** it changes only when you stay for half a second.

## The office and the shop (iterations 47 to 49)
- **Decorating is only decoration.** It changes no money, prices, customers or chance, so nobody has to do it to play well. A test checks this.
- **Coins, not ringgit.** Company money for sofas would punish players who like to decorate. The amounts are in `js/config-office.js`: 25 to start, 5 a level, 30 for a new office, 10 for a board goal, 3 to 6 for a good quarter.
- **Full price back** when you return a thing, so trying is free.
- **Only the current office can be decorated.** Older and later ones are to look at.
- **three.js (MIT licence) is in the repository** as `js/lib/three.min.js`, version 0.160.1, because the game must work without internet. It adds about 670 KB and loads only when you open the office. It is the last version that ships as an ordinary script; newer ones need a web server.
- **After game over the company cannot be changed,** but the office can still be decorated.
- **December's motor pool levy still comes after the quarter closes,** so solvency can differ by a point or two between the table and the top of the screen. Moving it would change the balance.

## Less text (iterations 44 to 46)
- **Moved, not deleted.** Explanations stay in the game, behind "more", "How it works" or a fold, because the game is also for learning.
- **A limit instead of a good intention.** `tools/word-check.js` allows 135 words in view on a screen and 75 in a pop-up. Pricing (215), the Inbox (150), and the month, quarter, year, decision and sign-off pop-ups have their own limits, because their labels, letter titles or story need more.
- **Numbers and words inside pictures are not counted.**
- **Flood risk has colours and drops,** so colour is never the only sign.

## The swarm and what the players asked for (iterations 40 to 43)
- **Only confirmed faults were fixed.** Reports about balance are questions in `docs/playtest-1.md`; nothing was changed for them.
- **The three iterations follow what most of the ten reviewers named,** not the list of ideas in SUMMARY.md.
- **The smiling face follows the forecast and last year together,** so a group that lost money last year does not get a plain "good".
- **The RM 100 bar can pass 100.** A black line marks RM 100, and everything beyond it is money you add yourself.
- **Numbers were folded away, not removed.** One switch or fold brings them back.
- **Notes wait behind the bell** instead of disappearing, so a slow reader loses nothing.
- **No tag branches for these iterations.** This session may push only to its own branch.

## Later chapters, trust and "welcome back" (iteration 39)
- **Kindness should pay a little, not win the game.** The target was a gain you notice over years. Prices still decide.
- **A loyal friend brings better customers, not only more.** Good drivers are worth more to an insurer than many drivers.
- **When Uncle Tan retires, his help ends** and Mei Ling starts from zero hearts. You earn hers yourself.
- **"Welcome back" needs a break of four hours.** Shorter breaks would make it a nuisance. It reads the time of the save on the device, and changes nothing in the game.
- **The computer that decides claims** is there because the real question is not speed but whether it can explain a "no". It names no product or authority.

## A rival with a face, and goals you pick (iteration 38)
- **Madam Helena is invented**, like her company. She is proud and funny, never cruel, and can become a friend of sorts.
- **The race uses her company's own result from the league table.** I made that company better run (90.5% instead of 93%) instead of bending her number for the race.
- **Winning and losing change little** (+3% or -2% new customers for six months), so one bad year does not lead to the next.
- **Her comments use the month, not dice**, so replays stay exact.
- **The combined ratio goal cannot be swapped.** It is the number the game teaches.
- **Goals close when January is played.** Otherwise a player could wait and pick what already happened.
- **The dinner card teaches that agreeing on prices is unlawful.** It does not name a real law or authority.

## Rewards you pick and "Because you..." (iteration 37)
- **Only the small rewards became a choice.** Licences, permits, offices and badges still come at their level, so the pace of the game does not change.
- **The first option is always the reward the game used to give**, and the test player takes it, so results can be compared with earlier versions. `simulate.js --pick 0|1|2|mixed` tries the others.
- **Rewards wait instead of expiring** (at most four; then the oldest takes its first option). A choice under time pressure would punish people who play fast.
- **The three options depend on the level, not on dice**, so replays and test careers stay comparable.
- **A price change is marked as a trade-off, never as good or bad.** Losing 60 customers and earning more from the rest is a judgement for the player.

## People and early decisions (iteration 36)
- **All five people are invented.** Their names are common first names or titles; no real person is meant.
- **Kind choices usually cost a little money and are not always the best business.** In 8-year test careers, three ways of answering (the usual choice, always the last one, always the other one) ended within a few percent of each other, so you can play the person you want to be.
- **No level limit on the stories**, so games already under way (level 13 or level 150) meet everyone too.
- **When a story card and another card could both come, the story comes 60% of the time** (ASSUMED), so the older cards still appear.
- **Trust has one small effect in the rules** (Aishah's answer to the rival). More effects are easy to add if the owner wants trust to matter more.

## The street and the month in pictures (iteration 35)
- **The street replaces the "Your office" card** and comes first on the Dashboard. When the company is in danger, the warning goes above it.
- **Nothing in the pictures is new information.** Each part is read from numbers the game already has, and the caption says the same in words.
- **The pictures show after every turn by default**, because the owner asked for more to look at. Four panels at once, not a film: you can take them in within a few seconds, and N skips them.
- **Two claims, two different pictures.** The two biggest claims of different kinds are chosen.
- **The season decorations are approximate**, like the game's festival months: Merdeka in August and September, Deepavali in October.

## Backup and the Claims desk (iteration 34)
- **Two kinds of backup.** A file is safest; text works where files are blocked and is easy on a phone. The text is the same save, zipped. An early game is about 25,000 letters, a year-35 game several hundred thousand, so the pop-up warns when it is too long for a chat app.
- **Two clues, never the truth.** Each clue looks odd on 75% of false claims and on 20% of honest ones (ASSUMED). Two odd clues are wrong more than half the time; one odd clue usually means nothing. That is the lesson: one missing receipt is not fraud.
- **The three choices are worth about the same over a career**, so no button is always right. In 8-year test careers, always paying, always offering less and following the clues all ended within a few percent of each other.
- **"Decide later" is allowed**, unlike on decision cards, so that the desk is a place you return to. Playing on hands the claim to the claims manager, who investigates only when both clues are odd.
- **The claims manager also decides for the simulator's test players.**
- **The Claude link was not updated.** The owner was promised that it stays as it is until they have a backup.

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

## Districts (iteration 13)
- **District share table, not split groups.** Each product keeps one small table of what share of its customers live in each district. Newcomers join in proportion to the open districts' market size; leavers are taken evenly from everywhere. This keeps a 20-year game at about 200 ms.
- **JB and Kulai count as today's game.** New business is multiplied by (market size of open districts) / (market size of JB + Kulai), so a game that never expands plays like version 1.
- **Floods reach districts.** Each monsoon flood draws the districts it reaches (each has its own chance) and how deep the water is there. Every flood reaches Johor Bahru at its old strength, and Kulai on average at its old strength, so the balance of a JB-only company is unchanged. A first try that let floods miss JB too (0.8 x 1.25) made early floods lumpier and the bust rate rose from 0% to 2.5%.
- **Everyday claim risk** differs a little by district (country roads are quieter; the east coast has a stronger monsoon), and competitors' prices don't follow it: opening a quiet district is a little more profitable. Flood risk is the big difference between districts.
- **Rivals avoid flood-prone districts,** so Kota Tinggi, Segamat and Mersing bring extra new customers per head. This is the temptation the game teaches about.
- **Opening a district** needs a free permit, the level for Kota Tinggi (11) and Segamat (12), the office fee, and capital left after the fee (like a licence). Once open, it adds monthly rent and a fixed amount to the capital the regulator requires.
- **Permits are counted from the level,** not stored: permits = number of permit levels reached, minus districts opened. Nothing to migrate or get out of step.
- **Claims outside greater JB** carry a district instead of a map area; claims in JB and Kulai keep their area. Old claims need no change.
- **The bot** opens districts in the default order, one at a time, only when capital after the fee is at least 1.2 times the district's minimum and solvency is at least 200%. With a lower bar it opened Pontian in year 1 with thin capital and busts rose.
- **Old saves** (version 1) are upgraded to save version 2 with Johor Bahru and Kulai open and every product's customers split between them as in a new game.

## Agriculture (iteration 14)
- **Products tied to districts** list the districts that allow them (`needs`: at least one must be open) and a market weight per district (`where`). Their new customers per month are counted per 1.0 of district weight, not relative to Johor Bahru, because most of them sell nothing in JB.
- **Unlock level 12** for all four, as the handover says, until the 200-level ladder (iteration 17). The bot skips a product whose districts aren't open yet instead of waiting for it, so it doesn't block the products after it.
- **Market loss ratios** were set so the bot's long-run loss ratio lands near the motor book's (about 64–66%). Crop cover is left the hardest (about 75%), as in real life, where crop insurance mostly needs government support.
- **Correlated shocks:** a dry spell (dry months, crop cover and plantations), a farm disease outbreak (livestock and fish farms) and an east-coast storm (fishing boats). Floods also hit all four products, more so where they sit in flood-prone districts.
- **Pin shape:** agriculture uses a plus sign in brown, so it differs from the circle, square, diamond and triangle by shape as well as colour.
- **Products added after a save was made** are added to the save on loading, unsold. No save-version change is needed because nothing old changes. The save test now unlocks every product and opens every district in every old save.

## Industry and logistics (iteration 15)
- **Business interruption is sold only alongside** industrial all risks or warehouse cover (`needsProduct`), as in real life. Its linked claims come from the big claims of those two products at the same customer (`link` in config: at least RM 50k, about 60% of the property claim, at most an 80% chance).
- **Linked claims are priced in.** The market price and the expected claims of a product with linked claims include the average linked cost, worked out from the property products' claim sizes. Without it, business interruption lost about twice its premium.
- **Most warehouses sit in Kulai** (the biggest `where` weight), so the logistics park fire hits one district; smaller warehouses in other open districts still claim in the usual way. Kulai is open from the start, so no permit is needed.
- **The economy** is a slow wave (`economy.periodMonths` 96, `swing` 0.4, ASSUMED) that moves trade credit claims up to 40% above or below normal. Its starting point comes from the game's seed, so replays match. A recession (rare, not before year 3, at most every 7 years) triples credit claims for a year.
- **Pin shape:** industry uses a slate-grey hexagon.

## Liability and financial (iteration 16)
- **Long tail through the reporting delay.** Each product's `reportLagMonths` is the average wait before a claim is reported (random, so some take many years). The existing reserve for claims not yet reported (expected monthly claims × average wait) handles it. `tools/check-reserves.js` shows it lands within 0.8–1.4 times the real amount.
- **Cyber's true risk comes from the seed**, not the random number stream, so replays match and the player can't change it. The pricing desk shows the market's view, not the true one: the player has to learn from the claims.
- **The court ruling raises open claims too**, so the player sees reserves that were too low ("reserve deterioration") in one month's result.
- **Products with `itemCauses`** pick a cause that fits the business. Their stories name the business (the item) instead of a random firm.
- **Compact saves:** claims are saved as rows, with the cause as its position in the product's list. The game still uses objects in memory. Version 2 saves still hold objects, and loading accepts both.
- **Pin:** liability uses a crimson star.

## 200-level ladder (iteration 17)
- **Pace:** points needed are set from five pace marks (level 30 at 1,190 points, 50 at 1,980, 100 at 4,850, 175 at 9,050, 200 at 10,750) and filled in between, rounded to 5. With a sensible player this gives level 50 at about year 9, level 100 at about year 18, every product at about year 32 and level 200 at about year 38.
- **12 chapters** of about 17 levels each, with a name each. They have no rules of their own; they are there so 200 levels feel like a story and the top bar says where you are.
- **Every level gives something.** Products, reinsurance, district permits and decision cards take the levels in the schedule. Every other level gets a filler: an office upgrade every 10th level (claims handled 2% faster each, 25 offices), a badge every 5th (33 names, for show only) and otherwise a short boost (four kinds, from "8% more new customers for 6 months" to "customer satisfaction +2"). Above level 175 only offices and badges, so the end game isn't padded with boosts. Boost sizes are ASSUMED and small; iteration 18 checks whether they add up to too much.
- **Products spread over levels 1–175**, roughly one every 6–8 levels, in teaching order: motor first, then goods and people, property, agriculture, liability, industry, and cyber last. The capital needed for each licence was redrawn to fit (RM 3.5m to RM 40m), because the old numbers assumed level 12 came after 15 years.
- **Reinsurance at level 35 (strong cover at 40)**, before the first flood-prone products. District permits at 20, 34, 48, 60, 66, 76, 84 and 96; Kota Tinggi no earlier than 84 and Segamat no earlier than 96.
- **How many new customers a level brings** was cut from 12% per level to 0.66% per level, so that 200 levels give about the same total as 12 used to (see the bug in the CHANGELOG).
- **Old saves:** an old level L becomes the first level of the matching chapter, and points are raised to match, so no one goes backwards. The rewards between are granted (offices and badges; time-limited boosts are not, since they would have run out).
- **Career length 40 years**, with rank thresholds scaled up (Legendary CEO 5,600 points, Respected 4,400, Steady hand 3,100).
- **Board goals** that turn levels into targets are left for iteration 24, as the handover says.

## Owner's choices for Batch F (December 2026)
The owner found the game "still very corporate-y with blocks of text" and asked for a more graphic look. Mock-ups are in `mockups/batch-f/`.
- **The map panel slides in from the right** (chosen over a strip from the bottom): a satellite-style painted map of Johor ("Johor from above") with forest-green land, deep-blue sea and drifting clouds, a live claims list under it, and a handle on the right edge so it can be opened from any screen. It is drawn in code, not from satellite photos, so the game still works offline.
- **Breaking news in the bright, flat comic style** (chosen over ink-drawn editorial cartoons): thick outlines, comic-book dots, speech bubbles. It plays as in the demos:
  - a red BREAKING NEWS ribbon for shocks, or a green GOOD NEWS ribbon for big wins;
  - a cartoon with the headline and a "What it means for you" box;
  - "See it on the map" for shocks, then a thumbnail in the news ticker.

## District pace (iteration 33)
- **Muar, Mersing and Tangkak wait for level 60** (the owner's request: "put three of them to only unlock at level 60"). These three were chosen because they are the furthest from Johor Bahru. Pontian, Kluang and Batu Pahat stay early, because the plantation, crop and fishing products need one of them.
- **The permit levels themselves are unchanged** (20, 34, 48, 60, 66, 76, 84, 96). Each permit before level 60 now has exactly one obvious place to go.

## Phone layout (iteration 32)
- **One page that rearranges itself below 720 pixels**, not a separate phone version: every screen, rule and save stays the same, so nothing can drift apart.
- **The time buttons move, they are not copied**: the same buttons sit in the bottom bar on a phone, so keyboard shortcuts, tests and screen readers see one set.
- **Tables scroll sideways rather than turning into cards.** The claims list and register are read across a row; a sideways scroll keeps that.
- **The map tab on the screen's edge is hidden on phones.** The map is in the menu, and the M key and the news "See it on the map" button still open the panel.

## Saving and undo (iteration 31)
- **One step of undo, not many.** It is enough to fix a slip, and keeps the game's choices meaningful. Undo puts the dice back, so it cannot be used to re-roll a flood.
- **No undo out of a game over.** That would be the "Learner" safety net, which changes how hard the game is; it is on the ideas list for the owner to decide.
- **Undo is not a developer action**, so it does not mark the save as a DEV RUN: it only returns the game to a position the player really reached.
- **The double-check appears for every licence, branch and IT order,** not only expensive ones. These happen a few dozen times in a whole career and cannot be reversed, so one extra click is worth it. Decision-card choices are not double-checked, because the cost is already printed on each choice.
- **The latest save beats old backups for storage space.** A year-35 game is about 1.9 MB and browsers allow about 5 MB, so late in a career only two or three copies fit.

## Colour and less text (iteration 30)
- **Family colours = map pin colours**, so the colour means the same thing everywhere. Colour is never the only signal: every family also has its own icon and its name.
- **Decision cards keep their full text.** Shortening them would hide part of what the player needs to decide; only explanations that can wait get a "more".
- **Faces are drawn from the role's name**, so the claims manager always looks the same. They are made-up people, not portraits.

## Breaking news (iteration 29)
- **Which shocks are "big":** flood, pandemic, fraud ring, construction collapse, logistics park fire, recession, market crash, court ruling, east-coast storm and ransomware: the ones that cost the most or change the game for months. Repair spikes, dengue, port storms, haze, dry spells and farm disease are flashes. The list is in `js/ui/news.js` (it changes no game number, so it is not in the config).
- **A claim-cost jump gets a front page only if it hits a product you sell**, because only then is there something to do (reprice).
- **Good news only for big moments**, as agreed: a better league position, a takaful surplus, a bigger office. Level-ups keep their own celebration.
- **The setting is a browser setting** (like Sounds), not part of the save.
- **"No pop-ups" also hides the corner flashes:** the news stays in the ticker and the Inbox clippings.
- **The paper is made up:** "The Tebrau Tribune". No real newspaper names.
- **The clippings come from the news ticker's memory** (the last 40 news lines), so older clippings drop off. Keeping more would need a save change; not worth it yet.

## Map panel (iteration 28)
- **Closed by default.** A new player first sees the Dashboard as before, with the tab inviting a click. Once opened, the panel stays open between visits (a browser setting, like Sounds), not part of the save.
- **It covers the right of the screen rather than squeezing it.** At 1024 pixels wide, squeezing would leave the screens too narrow. The screens get a little extra right margin so the closed tab never hides a button.
- **The live show plays once per month.** Floods filling and pins popping on every click would soon annoy; the panel redraws silently otherwise.
- **The whole-state view only.** The greater-JB zoom stays on the full map screen; a panel this narrow is too small for 14 areas.
- **Shortcut M.** N and Q already play a month and a quarter; M for map is easy to remember.

- **Three kinds of luck, as the owner chose:** the market's mood (price cycle), claim cost jumps, and good and bad years per product. All three are drawn each January from the game's own dice, so replays stay exact.
- **Soft −5%, hard +7%.** At −7% the soft market added busts without teaching more. The mood moves one point a month so it is never a sudden cliff.
- **Jumps hit new claims only, from year 6, and rivals follow within 12 months.** Raising open claims too, with no catch-up and from year 3, almost tripled the bust rate (see CHANGELOG). The lesson "reprice when costs jump" survives: for a year the company that waits is underpriced.
- **Year luck is independent per product, ±13–15%.** A company with many products barely notices it overall, a young one does: that is diversification, and the annual report points it out.
- **The autopilot reacts to a jump** at its next quarterly review, like a sensible player reading the Pricing desk note. Without that, the bot would make the jumps look harsher than they are for a real player.
- **The pricing preview widens a little** (the year-luck spread added to its "A real year" range) but still does not show moods or jumps in advance: nobody knows them.
- **Balance after the change:** 1,200 games × 20 years: 1.3% bust, median combined ratio 91.2%, level 50 at year 9.0, level 100 at 18.5. 100 games × 40 years: 1% bust, 90.1%, level 200 at year 38.0 (90 careers), every product by year 32. The middle 80% of yearly combined ratios spread from 84.9–102.7% (no luck) to 84.5–104.0%.

## Takaful home and the Shariah committee (iteration 26)
- **Takaful home needs Takaful car first** (and level 62), so the player meets the fund with one simple product before a flood-exposed one.
- **Takaful home's market loss ratio is 56%** (Home & fire: 57%, with a fee taken out first), so a fund with standard retakaful still shares a surplus in most years after floods. Over 20 years the fund shared a surplus in 87% of years and lent a qard in 15%.
- **The Shariah cards cost reputation, not fines.** A real committee cannot fine the company; the risk is customers and the regulator hearing of it. The cards change new takaful customers and renewals, never the conventional products.
- **The hibah card comes after a flood (an even chance), only with Takaful home,** and its default answer is "keep the fund for claims", so an auto-playing company never gives away the fund's money.
- **Cooldowns: 5 years for the shares card, 10 for the late-charge card,** so each is a rare event, not a routine.

## The takaful fund (iteration 25)
- **A simplified wakalah model**, the most common one in Malaysia. Real operators mix wakalah with other contracts (mudharabah for investment profit, for example), and scholars differ on details such as whether the operator may take any of a surplus. The game says it is simplified wherever takaful appears.
- **The fund's money is not the company's.** Its cash, claims and reserves are kept out of the company's cash, reserves, combined ratio, solvency and audit. The company's income from takaful is the wakalah fee (counted as premium) plus its share of a surplus. A qard lent is a cost when it is lent and income when it is repaid. That is stricter than real accounts, which can hold a qard as an asset, but it makes the risk visible to a beginner.
- **The company pays the agents' commission and all running costs out of the fee**, as a wakalah operator does.
- **Default fee 25% and 70% of a surplus to customers.** In simulation over 20 takaful years, a 25% fee earns the company about RM 99m, a 35% fee slightly less (the fund rarely has a surplus and the company lends qard in 28% of years), and 15% about RM 76m with twice the refunds. The best fee is not the highest one.
- **The cushion before sharing is 10% of a year's contributions**, so the fund does not share money it will need for claims already on the way.
- **A refund brings customers:** new takaful customers go up by twice the refund rate (at most 15%), renewals by half of it (at most 4%), for 12 months.
- **The licence needs both the year (2037, year 11 of play) and level 50.** Level 50 comes at about year 9, so for a sensible player the year is usually what decides.
- **Takaful car is a separate market** of 40 new customers a month (car: 95). Takaful customers want a Shariah-compliant product, so it does not take customers from Car.
- **Takaful car came in iteration 25, not 26,** so the fund had real business to test with. Iteration 26 added takaful home cover.

## Owner's answers after Batch D (December 2026)
1. **"Increase the stochasticity" means more randomness in the game itself**, not only the range shown on the Pricing desk. The range stays; more randomness in results is to be planned for the next batch.
2. **Rivals keep the defaults:** they never go out of business and never try to buy the player.
3. **Auto-staff stays on by default** for now.
4. **Expanding to other states goes on the back burner.** It stays in the SUMMARY ideas list, not planned.
6. **More randomness: the three biggest factors** go into iteration 27: market price cycles (soft and hard markets), claim cost jumps, and good and bad years per product. Old claims coming back and lumpier sales are left out.
5. **The takaful licence needs both a minimum year and a minimum level** (proposed: year 10 and level 50, which arrive at about the same time).

## Rivals, board goals and the office (iteration 24)
- **Four rivals, all fictional:** Seri Mahkota General, Tanjung Assurance, Permata Selatan Insurance and Delima Insurance Berhad. They start at RM 60m, 45m, 30m and 12m of yearly premium (the player starts near RM 4m). Their growth is fast early and slower later, tuned so a sensible player passes Delima in year 5–6 and Seri Mahkota around year 23. Their results are not simulated claim by claim: each January they pick a price stance and a planned combined ratio with some luck, and a flood year adds to it. This keeps the game fast (no change in simulation time).
- **Rivals react to you, gently.** If you took market share last year, each rival is more likely to cut prices. A rival losing money is likely to raise them. The effect on your new customers is weighted by size and stays within ±5%. It is meant to be felt in the news and the league table, not to swing results.
- **Rivals never go out of business** (default; the owner is asked in the Batch D report). A rival with two loss years in a row grows more slowly instead. The rival losing the most money is the one that offers to sell its customers, and selling shrinks it.
- **Co-insurance deals are led by the rivals.** "Gemilang Insurans" in the co-insurer list is replaced by Delima.
- **The board always sets a combined ratio goal**, at last year's ratio plus 1 point, between 88% and 97%. The first year's goal is 98%, because a new company carries the same rent and staff on little premium. The other two goals are picked at random from those that fit: growth (10% while small, 4% late), satisfaction (today's level), solvency (today's level, 160–250%), a district (only when a permit is free), a licence (only when the next product is within 3 levels), a league place (only when the next insurer is at most 1.6x your size). The sensible bot meets about half of all goals and all three in about 15% of years.
- **Points: 8–12 per goal met**, so a good year earns 25–35 more points. To keep levels on time, every level now needs 6% more points. Without that, level 100 came at year 17.8 and level 200 at 36.5.
- **All goals met lifts the year grade one step** (C to B); an A stays an A.
- **The office building has 5 stages** reached by office upgrades (levels 10, 70, 110, 176). Each stage brings 1% more new customers. The handover said this boost was optional; it is kept because it is small and makes the building mean something.
- **Overtaking a rival is a news line**, not a pop-up, so the monthly flow is not interrupted.

## Owner's answers after Batch C (December 2026)
- **Balanced and Bold investing stay at level 25.**
- **Pricing preview:** the owner wants more randomness shown. Default chosen: the preview shows a likely range (seasons and shocks) next to the calm average (iteration 23). **Asked in the report whether this is what was meant.**
- **After 40 years:** the owner suggests expanding to other states, unlocking one every ~30 levels. That needs levels past 200 and new maps, so it is in the `SUMMARY.md` ideas list, to be planned after Batch E or for version 3.
- **Map data:** credit the source in the game and the README (iteration 23).
- **Reinsurance late in the game:** tone it down (iteration 22, below).
- **Co-insurance and partner sizes:** unchanged. **Regulator review card:** kept next to inspections.

## Operations screen and the pricing range (iteration 23)
- **Team buttons only show with auto-staff off,** so a beginner can't half-manage a team that auto-staff would then undo.
- **The pricing range is a range for one real year, two years in three.** It was fitted to simulated careers, not invented. The calm-year number stays the headline, because it is what a price is "worth" on average.
- **The owner's "increase the stochasticity" was read as "show the randomness".** The game itself is no more random. **Asked in the report.**

## Staff teams (iteration 22)
- **Two teams, not three.** IT and systems is a one-off purchase with four levels, not a team, as the handover describes it.
- **Work is weighted by size.** A factory claim takes a loss adjuster far longer than a scratched car, and a factory policy takes far longer to underwrite. Without weights, staff costs were almost nothing in the late game.
- **Auto-staff plans ahead** (60% spare for claims, 30% for sales) because new people take 1–2 months to start. It lets people go only when a team is 25% too big, so it doesn't hire and fire every month.
- **The early game was kept as it was** by lowering the core team and admin cost. Early bankruptcies are the most frustrating ones.
- **Reinsurance retention grows with capital** (0.05% of capital, in steps from RM 250k to RM 20m, reviewed each quarter). This is how real insurers buy less reinsurance as they grow. The claims they keep cost the same on average, but the company no longer pays the reinsurer's margin on them.
- **Bot rules:** auto-staff on; buy the next IT system when it costs under 3% of capital and solvency is above 180%.

## Partnerships (iteration 21)
- **Co-insurance sizes follow your capital:** the whole risk is 4–10 times your capital (at least RM 20m, at most RM 3bn). A leader's share therefore matters but cannot sink you alone. The largest single loss is 8% of the whole risk, so 2.4% of the cover for a leader. **Question for the owner:** bigger or smaller?
- **Prices are fair, not generous.** The price assumes a 62% loss ratio, and each risk is secretly 35% better or worse on average. Following is roughly break-even after commission. Leading earns the fee and carries more risk.
- **Shared claims go through the normal claims process** (reinsurance, reserves, the claims queue) but not into the Pricing desk's loss ratios.
- **Sales partners' extra commission applies only to their own sales.** In the game that is the extra share of customers they bring: 1 minus 1 ÷ the new-customer boost.
- **The car dealers open at level 25, not earlier.** See the bug note in the changelog. **Question for the owner:** how big should a partner be compared with your own business?
- **The motor pool is flavour:** small, yearly, and kept out of the combined ratio, like other one-off costs.
- **Buying customers uses a fictional seller.** Rivals arrive in Batch D (iteration 24), and the card can move over to them then.
- **Bot rules:** follow every co-insurance offer, sign the car dealers, agree when a partner asks for more, and decline to buy customers. `simulate.js --partner dealers|bank|online|none` compares them.

## Audits and inspections (iteration 20)
- **Reserve strength is one choice with three steps** (110%, 100%, 88% of the best estimate). It applies to case estimates and IBNR together. Changing it moves profit at once, like a real reserve strengthening or release.
- **Only Optimistic is ever audited against.** Cautious reserves are allowed: real auditors rarely object to prudence, and the cost (lower profit now) is its own lesson.
- **The objection chance grows with every year on Optimistic** (30%, 50%, 70%…), so it can pay for a year or two but not as a habit.
- **The older "regulator plans a review" decision card stays.** It is a lighter, planned review; the new inspections are surprise visits that look at what you actually did. I kept both because they teach different things (preparing vs. being caught), but they could be merged. **Question for the owner.**
- **Fines are 1% of a year's premium, at least RM 100,000.** Big enough to hurt a small company, small for a giant one; the points penalty does the rest.
- **The pricing check uses 85% of the market price**, the same floor the decision card offers to apply in one click. Pricing too cheaply to be safe is something real regulators watch.
- **The bot stays on Normal**; `simulate.js --reserves cautious|normal|optimistic` compares the three. Optimistic left the bot with less money after 20 years (RM 378m vs RM 430m) because of top-ups, warnings and fines.

## Investments (iteration 19)
- **Balanced and Bold open at level 25** (a level reward), Safe from the start. The handover left this to the owner; I chose a level so that a beginner can't put everything in shares on day one. **Question for the owner.**
- **All cash counts as invested.** Claims are paid from it as they fall due. No separate "cash at bank" line, to keep it to one choice.
- **Returns are a bell curve around the style's average**, drawn every month (with Safe too, so every game uses the same random numbers whatever the style). A crash takes 8% (Balanced) or 22% (Bold) at once.
- **The extra capital (4% and 10% of the money invested)** stands in for the regulator's charge on risky assets. It is labelled as simplified on the screen.
- **Points and grades ignore investment income.** The quarterly report and the report screen show it next to the insurance result, never inside it.
- **The bot uses Balanced**; `simulate.js --invest safe|balanced|bold` compares the styles.

## Balance and readability (iteration 18)
- **Reinsurance price = expected recoveries × 1.1 + a disaster charge.** The expected payback is worked out from each product's claim-size pattern and today's claim inflation, so it follows your product mix and grows as claims get dearer. A real reinsurer prices a working layer in much the same way. The price cycle (dearer after floods) now applies only to the disaster part. The margin and disaster rates are ASSUMED.
- **The autopilot still buys strong cover.** Basic, strong and none all now give similar results over a career, with "none" a little riskier, so this is a real player choice.
- **Boosts of the same kind replace each other** instead of stacking.
- **Pace re-fitted** from the points a sensible autopilot earns each year (measured over 40 careers). Ranks re-fitted so that the autopilot usually ends "Respected CEO" and "Legendary" needs better play.
- **Family view above 12 products** on the Dashboard and in the report, with a button for every product. The Pricing desk always groups by family once there are more than 6 products. The map filter hides pins only; district numbers and stories still count every claim.
- **The Pricing desk preview is not changed** to include seasons and shocks (about +10% and +13% for car). This is still a question for the owner; for now the note says how far real results usually run above it.
- **Save size** is not reduced further: a year-35 save is about 1.6 MB, mostly 16,000 open claims (liability claims stay open for years). Autosave drops its oldest slot when browser storage fills.

## Real map (between batches)
- **Map data:** official district boundaries (Department of Statistics Malaysia open data, on GitHub), plus Natural Earth for Singapore, Indonesia and roads. OpenStreetMap itself isn't reachable from this build environment. The DOSM boundaries are the official ones, which is what a district map needs. The source is named in the README and in `geo.js`. The DOSM repository has no licence file, so I relied on the Malaysian government open data terms (use allowed with the source named). Please check if that matters to you.
- **Simplified** to corners about 200 m apart. Small islands under about 5 km² are left out.
- **Area positions** in greater JB are rough real positions (town centres), not exact boundaries. They are geography, not game numbers, so they aren't marked ASSUMED.

## Process
- **Tags on GitHub.** This environment's GitHub connection refuses tag pushes, so each tag also gets a branch with the same content: `claude/tag-v1`, `claude/tag-iter-01`, and so on. The real git tags exist in the local repository and in the zip.
- **Screenshots** are JPEG (quality 72). The tool takes all 6 presets × 11 screens × 2 sizes, but only start, level 50 and year 35 are committed (iteration 17).
