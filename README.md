# Insurance Tycoon: Johor

A single-player game about running a small general insurer in Johor. You set premiums, pay claims, keep enough money aside for claims that haven't been paid yet, and grow from one product (private car cover) to fifteen, and from Johor Bahru and Kulai into all 10 districts of the state. Along the way it teaches how general insurance works.

All companies, people, the regulator and every number in the game are made up for learning. None of it is real market data. Every invented number in the settings file (`js/config.js`) is marked `ASSUMED`.

## Starting the game

1. Download or clone this repository.
2. Double-click `index.html`. It opens in your web browser. It needs no internet and no installation.
3. Type a company name and press **Start new company**.

The game saves itself in your browser every game quarter (every three turns), so you can close the tab and carry on later.

## How to play

**One turn is one month.** Press **Next month** (or the N key), or **Next quarter** (Q) to play three months at once. You start in January 2027 with RM 6 million and 3,000 private car customers.

**What you are trying to do.** Collect more in premiums than you pay out in claims and running costs, keep a safety cushion the regulator is happy with, and grow. The cushion is measured by the *solvency ratio*: your capital divided by the capital the regulator requires. Above 150% the regulator leaves you alone; below 150% it writes to you; below 100% you can't buy new licences. You can always see it at the top of the screen. After 20 years a newspaper front page gives you a career score and a rank. You can then start again or keep playing.

**How you lose.** The game ends if your cash runs out, or if your capital (cash minus the money you still owe claimants) is below zero at two quarter-ends in a row.

### Your first year

1. **Look at the Dashboard.** The coloured banner at the top always says the most urgent thing and has a button to deal with it. A "First steps" checklist walks you through the screens.
2. **Open the Pricing desk.** Each product has customer groups: for private cars, young drivers, family drivers and drivers over 50. For each group you set a yearly premium. The preview on the right shows what that price would do over the next 12 months: how many customers you would win or lose, and the expected *loss ratio* (claims as a share of premium). Keep it in the shaded 60–70% band: lower usually means you are pricing customers away, higher means running costs will turn the profit into a loss.
3. **Play a few months.** Claims arrive at random. A bad month doesn't mean your prices are wrong; judge them on the first quarterly report at the end of March.
4. **Read the quarterly report.** It shows your profit, explains each ratio in one sentence, and awards *Company Points* for surviving, making a profit, growing and paying claims quickly. Some decision cards give points too. Points raise your level.
5. **Answer decision cards.** Every few months someone from your team brings you a choice, for example hiring extra staff after a flood or giving a big client a discount. Each option shows its cost.
6. **Buy your next licence.** Level 2 makes motorcycle cover available. You then pay a licence fee and need enough capital left over (Licences screen).
7. **Open a new district.** From level 3 you earn district permits. Each lets you open a branch office in one more district of Johor (Johor Map or Licences screen): more customers, an office fee and rent, a little more capital for the regulator, and that district's own flood risk.

### The screens

| Screen | What it is for |
|---|---|
| Dashboard | Five key numbers (cash, reserves, premiums, claims paid, loss ratio), warning lights, next goal, decisions in effect and news |
| Pricing desk | Set premiums per customer group and see what each price would do |
| Claims desk | Every claim: where, what happened, how much, and its status |
| Johor map | The whole state with its 10 districts (open, ready to open, not yet), where your customers live and where claims happen, a story for each claim, a flood-risk layer, and a zoom into greater JB with its 14 areas |
| Policy register | Customers per group and when they renew, month by month |
| Management report | Quarter-by-quarter and year-by-year results, and which products make money |
| Licences | The product ladder (what you have, what is next and what it needs) and the districts you can open |
| Reinsurance | From level 5: pay a share of premium so a bigger company takes most of a huge loss |
| Inbox | Letters from the regulator, your decisions and licence notes |
| Glossary | Every term explained, starting with a simple picture |
| Save & load | Manual save, download a save file, load one, start a new company |

### Levels and products

| Level | Points needed | New product | Licence fee | Capital needed after the fee | District permits |
|---|---|---|---|---|---|
| 1 | 0 | Private car | – | – | – |
| 2 | 90 | Motorcycle | RM 0.15m | RM 4m | – |
| 3 | 220 | Third-party car | RM 0.2m | RM 5.5m | 1 |
| 4 | 400 | Fleets | RM 0.4m | RM 6.5m | – |
| 5 | 620 | Reinsurance becomes available | – | – | 1 |
| 6 | 880 | Personal accident | RM 0.3m | RM 11m | – |
| 7 | 1,180 | Home & fire | RM 0.8m | RM 14m | 1 |
| 8 | 1,520 | Travel | RM 0.4m | RM 16m | – |
| 9 | 1,900 | Medical card | RM 1.2m | RM 20m | 1 |
| 10 | 2,320 | Marine cargo | RM 1.5m | RM 25m | 1 |
| 11 | 2,780 | Engineering | RM 2m | RM 30m | 2 |
| 12 | 3,280 | Workmen's comp | RM 2m | RM 34m | 1 |
| 12 | 3,280 | Plantation cover (needs a branch in Kluang, Kota Tinggi or Segamat) | RM 1.2m | RM 30m | |
| 12 | 3,280 | Smallholder crop cover (Pontian or Tangkak) | RM 0.5m | RM 25m | |
| 12 | 3,280 | Livestock and fish farms (Kluang, Pontian or Muar) | RM 0.8m | RM 27m | |
| 12 | 3,280 | Fishing boats (Mersing or Pontian) | RM 0.6m | RM 26m | |
| 12 | 3,280 | Industrial all risks | RM 2.5m | RM 40m | |
| 12 | 3,280 | Business interruption (needs industrial all risks or warehouse cover) | RM 1.5m | RM 42m | |
| 12 | 3,280 | Warehouse and stock (sold mainly in Kulai) | RM 1m | RM 32m | |
| 12 | 3,280 | Goods in transit | RM 0.5m | RM 26m | |
| 12 | 3,280 | Plant and machinery | RM 0.8m | RM 30m | |
| 12 | 3,280 | Trade credit | RM 1.5m | RM 38m | |
| 12 | 3,280 | Public liability | RM 0.8m | RM 28m | |
| 12 | 3,280 | Product liability | RM 1.2m | RM 34m | |
| 12 | 3,280 | Cyber | RM 1.5m | RM 40m | |
| 12 | 3,280 | Professional indemnity | RM 1m | RM 36m | |

The four agriculture, six industry and four liability products wait at level 12 until the longer ladder arrives (planned for iteration 17). Each is sold only in the districts it belongs to, so you need a branch office there first.

"Medical card" is the Malaysian name for individual health insurance that pays hospital bills. Each product behaves differently. Motorcycles claim often but cheaply. Fleets are a few big customers. Home & fire is quiet for months, then a flood brings hundreds of claims at once. Medical costs rise faster than prices. Engineering and workmen's comp claims take years to settle. The agriculture products teach *correlated risk*: one dry spell hits every crop farmer at once, a disease spreads from farm to farm, and the monsoon brings most fishing-boat claims in a few months. The industry products teach *linked* and *economic* risk: a factory fire brings a business interruption claim with it, one fire in the Kulai logistics park can reach several warehouses, and trade credit claims rise when the economy turns down. The liability products teach the *long tail*: a shopper's fall or a doctor's mistake can be claimed years later, so a year that looks profitable may turn out not to be. Cyber teaches *pricing without history*: in each career the true cost of cyber claims is different, and only your own claims tell you whether the market price is right.

### Districts

You start with customers in **Johor Bahru** and **Kulai**. The other eight districts (Pontian, Kluang, Batu Pahat, Muar, Mersing, Tangkak, Kota Tinggi and Segamat) open one at a time with district permits. You choose where to use each permit. Kota Tinggi (level 11) and Segamat (level 12) carry the worst flood risk and can't be opened earlier.

| What a district gives | What it costs |
|---|---|
| More new customers for your products (JB on its own stops growing after a while) | A one-off office fee and monthly rent |
| Country districts have fewer everyday claims than the city | More capital required by the regulator |
| Rivals avoid the flood-prone districts, so more customers look for cover there | Its own flood risk: Segamat and Kota Tinggi flood most often and worst |

A monsoon flood reaches some districts and not others. The more your customers are spread out, the smaller the share caught by any one flood. That is **spreading risk** (diversification). Piling into the flood-prone districts for their customers is **accumulation**. Both are in the Glossary.

### Things that happen to you

- **Shocks:** monsoon floods (each one reaches some districts and not others; the news says which), a motor fraud ring, repair cost spikes, dengue, port storms, a construction site collapse, haze, and (rarely) a pandemic. Agriculture brings a dry spell, a farm disease outbreak and east-coast storms. Industry brings a logistics park fire and a rare recession, and the economy moves in a slow cycle. Floods hit low-lying areas of Johor hardest.
- **Climate change:** floods become a little more likely and a little more costly every year. The market price shown on the Pricing desk (what competing insurers charge) doesn't include this, so following the market on home insurance slowly loses money.
- **Reinsurance prices** rise after a year with a flood and ease back in quiet years.
- **The regulator** writes when your solvency gets thin. Once you reach level 8 it also tests whether you would survive a very large flood and tells you the result. Failing the test brings no penalty, only a warning to buy more reinsurance or build capital.

### Sounds and tips

Sounds are off at the start; tick **Sounds** at the bottom of the menu. Short tips appear the first time you visit each screen; untick **Show tips** to hide them.

### Accessibility

- **Keyboard:** everything works without a mouse. Tab moves between buttons, Enter or Space presses them, Escape closes a pop-up, N plays a month and Q a quarter. The first Tab offers "Skip to main content".
- **Colour:** the colours were chosen to work for colour-blind players. Warning lights show a symbol as well as a colour: ✓ fine, ! watch, ✕ act now. Map pins have a different shape for each product family (motor circle, property square, people diamond, business triangle, agriculture plus sign, industry hexagon).
- **Text:** nothing is smaller than 12 px, and every text colour meets the WCAG AA contrast guideline (4.5:1).
- **Motion:** animations are toned down if your computer asks for reduced motion.

## Saving

- The game saves itself every game quarter and keeps the last 8 of these autosaves in your browser. They are listed on **Save & load**, each with a **Load** button.
- **Save & load** has one manual slot, plus **Download save file** and **Load save file** to keep a save safe or move it to another computer.
- Save files record which version of the save format they use, and older ones are upgraded when loaded.

## Developer tools

Tick **Developer menu** at the bottom left (or press Ctrl+Shift+D). Using any of these tools marks the game as a **DEV RUN** in its save file and in the top bar, so a game that was fast-forwarded or edited can't be mistaken for one that was played normally.

- **Fast-forward** 1, 2, 4, 8 or 20 quarters on autopilot. The autopilot keeps your prices, nudges them up when claims run hot, and answers decision cards. It stops at a level-up, at game over and at the start of a flood or pandemic (untick **Stop when a flood or pandemic starts** to skip those), then shows a summary.
- **Time machine:** ready-made saves made by the autopilot playing real games. A stage's products can arrive a level or two after its target level, so each save's name shows the level it actually reached.

  | ID | Stage |
  |---|---|
  | `start` | January 2027, a fresh company |
  | `level3` | Level 3 or above, motorcycle bought |
  | `level5` | Level 5 or above, fleets sold and reinsurance on |
  | `level8` | Level 8 or above, home and travel sold |
  | `level12` | Level 12, all 11 products sold |
  | `nearbust` | Prices far too low; the next quarter ends the game |
- **Set values:** level, cash, extra reserves (money set aside for claims), or jump to a month.
- **Unlock** any product, **open** any district and **trigger** any shock.
- **Seed and replay:** every game has a seed, a number that fixes all its random events; it is shown in the developer menu. Replay reruns the current quarter from its start with the same decisions. The message says "identical" when the result matches, which it always should; a different result means a bug.
- **Bug checks:** after every month the game checks for impossible states (for example, money that doesn't add up) and lists any it finds here.

A time-machine save can also be opened from the address bar, which is handy for testing one screen:

```
index.html#preset=level12&screen=claims
```

The preset IDs are in the table above. Screens are `dashboard`, `pricing`, `claims`, `map`, `policies`, `reports`, `licences`, `reinsurance`, `inbox`, `learn` (Glossary), `saves` and `dev`.

## Testing and changing the balance

Every number that shapes the game (prices, claim sizes, shock odds, licence fees, points) is in `js/config.js`. After changing it, run these. They need [Node.js](https://nodejs.org). The last two also need Playwright and its Chromium browser: `npm install playwright` then `npx playwright install chromium`.

```
node tools/simulate.js --games 200 --years 20   # how often a sensible bot goes bust, how fast levels and districts come, bug flags
                                                 # (add --no-districts to compare a company that never expands)
node tools/make-presets.js                       # rebuild the time-machine saves
node tools/test-saves.js                         # every preset and an old save (tests/fixtures/) still load and play
node tools/test-replay.js                        # replaying a quarter gives exactly the same result
node tools/check-reserves.js                     # reserves for claims not yet reported, against the claims that really were
node tools/smoke-ui.js                           # clicks through the real game in a hidden browser, keyboard included
node tools/screenshot.js my-folder               # pictures of every screen, plus any JavaScript errors
node tools/axe-check.js                          # accessibility check (needs axe-core: see the top of the file)
```

The simulator uses the same autopilot as Fast-forward. With the current settings, this sensible bot survives 20 years in nearly every game (0–2% go bust, depending on the seeds) and reaches level 12 after about 15 years. It opens districts in the order Pontian, Kluang, Batu Pahat, Muar, Mersing, Tangkak, Kota Tinggi, Segamat, one at a time and only with capital to spare. A bot that never changes its prices, or prices far below the market, goes bust in every game.

## Files

| Path | What it is |
|---|---|
| `index.html` | Open this to play |
| `js/config.js` | All the numbers that shape the game |
| `js/engine/` | The game rules: customers, claims, reserves, districts, shocks, levels, decisions, saving. No screen code. |
| `js/ui/` | Screens, pop-ups, charts, map (with its outlines in `geo.js`), glossary, tips, sounds |
| `css/styles.css` | The look |
| `presets/` | Generated time-machine saves |
| `tools/` | Simulator, preset builder, tests, screenshots, accessibility check |
| `screenshots/` | Pictures of every screen after each iteration of development |
| `CHANGELOG.md` | What changed in each version, with the bugs found |
| `DECISIONS.md` | Design choices and the reasons for them |
| `SUMMARY.md` | Summary of the project and ideas not built yet |

## Map data

The Johor map is drawn from real outlines, simplified (`js/ui/geo.js`, built by `tools/make-map.js`):
- District and state boundaries: Department of Statistics Malaysia (DOSM) open data, from its `dosm-malaysia/data-open` repository on GitHub. Malaysian government open data is shared on condition that the source is named.
- Singapore, the Indonesian islands and the main roads: [Natural Earth](https://www.naturalearthdata.com/), public domain.

The 14 areas of greater JB sit at their rough real positions. Everything else in the game (companies, people, numbers) is still made up.

