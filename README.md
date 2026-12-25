# Insurance Tycoon: Johor

A single-player game about running a small general insurer in Johor. You set premiums, pay claims, keep enough money aside for claims that haven't been paid yet, and grow from one product (private car cover) to twenty-seven (two of them takaful), and from Johor Bahru and Kulai into all 10 districts of the state. Along the way it teaches how general insurance works.

All companies, people, the regulator and every number in the game are made up for learning. None of it is real market data. Every invented number in the settings file (`js/config.js`) is marked `ASSUMED`.

## Starting the game

1. Download or clone this repository.
2. Double-click `index.html`. It opens in your web browser. It needs no internet and no installation.
3. Type a company name and press **Start new company**.

After each turn, **the month in pictures** shows who joined, two claims and the money. Choose under it how often it appears. The menu has a **Moving pictures** switch.

The game saves itself in your browser after every month, so you can close the tab and carry on later.

**On a phone** the same page rearranges itself: Next month and Next quarter sit at the bottom of the screen, and the menu opens from the ☰ button at the top left.

## How to play

**One turn is one month.** Press **Next month** (or the N key), or **Next quarter** (Q) to play three months at once. The **Johor map** tab on the right edge (or the M key) slides in a live map of the state on any screen. You start in January 2027 with RM 6 million and 3,000 private car customers.

**What you are trying to do.** Collect more in premiums than you pay out in claims and running costs, keep a safety cushion the regulator is happy with, and grow. The cushion is measured by the *solvency ratio*: your capital divided by the capital the regulator requires. Above 150% the regulator leaves you alone; below 150% it writes to you; below 100% you can't buy new licences. You can always see it at the top of the screen. After 40 years a newspaper front page gives you a career score and a rank. You can then start again or keep playing.

**How you lose.** The game ends if your cash runs out, or if your capital (cash minus the money you still owe claimants) is below zero at two quarter-ends in a row.

**Your office, in 3D.** **My office** shows your building and its rooms as they grow. Decorate them with coins from levels, goals and good quarters. It is a side quest: it never costs company money.

### Your first year

1. **Look at the Dashboard.** "To do now", under the street, lists what is waiting, each with a button. A "First steps" checklist walks you through the screens.
2. **Open the Pricing desk.** Each product has customer groups: for private cars, young drivers, family drivers and drivers over 50. For each group you set a yearly premium. The picture on the right shows what that price would do over the next 12 months: a face, how many customers stay or leave, and where every RM 100 goes. The orange part is claims (the expected *loss ratio*). Keep it inside the "aim" bracket, 60 to 70: lower usually means you are pricing customers away, higher means running costs will turn the profit into a loss.
3. **Play a few months.** Claims arrive at random. A bad month doesn't mean your prices are wrong; judge them on the first quarterly report at the end of March.
4. **Read the quarterly report.** It shows your profit, explains each ratio in one sentence, and awards *Company Points* for surviving, making a profit, growing and paying claims quickly. Some decision cards give points too. Points raise your level.
5. **Answer decision cards.** Every few months someone from your team brings you a choice, for example hiring extra staff after a flood or giving a big client a discount. Each option shows its cost.
6. **Buy your next licence.** Level 6 makes motorcycle cover available. You then pay a licence fee and need enough capital left over (Licences screen).
7. **Open a new district.** From level 20 you earn district permits. Each lets you open a branch office in one more district of Johor (Johor Map or Licences screen): more customers, an office fee and rent, a little more capital for the regulator, and that district's own flood risk.

### The screens

| Screen | What it is for |
|---|---|
| Dashboard | Your street, "To do now", five key numbers (cash, reserves, premiums, claims paid, loss ratio), warning lights, and four tabs with the rest: goals, the Johor league as a car race, products, decisions in effect and news |
| Bell (top of every screen) | Notes you missed. One note shows at a time; the others wait here |
| Pricing desk | Set premiums per customer group and see where every RM 100 would go in a calm year. "Show all the numbers" adds the details and the likely range for a real year. Products are grouped by family. A note says when the market is soft or hard, or a kind of claim has just become dearer |
| Claims desk | The big claim that needs you, a few numbers, and the newest claims as pictures; tap one for its story. "See all claims as a list" opens the table with filters |
| Johor map | The whole state with its 10 districts (open, ready to open, not yet), where your customers live and where claims happen, a story for each claim, a flood-risk layer, buttons to show or hide each product family's pins, and a zoom into greater JB with its 14 areas |
| People | Everyone you have met: how much they trust you, and your story with them |
| Look | Each product family has a colour and an icon (the same as its map pins); decision cards show who is asking; long explanations open with "more" |
| Breaking news | Big shocks and big wins open as a comic front page (red BREAKING NEWS or green GOOD NEWS) with "What it means for you"; smaller stories appear as a News flash in the corner. Set how much pops up under the menu: Big events, All news or No pop-ups. Past cartoons are in Inbox > News clippings |
| Map panel (any screen) | The "Johor map" tab on the right edge, or M: Johor from above, with floods filling the districts they reach, this month's claims popping up as pins and a feed of the six biggest. Click a district to open it on the Johor map screen |
| Policy register | Customers per group and when they renew, month by month |
| Management report | Quarter-by-quarter and year-by-year results, and which products (or, with many products, which families) make money |
| Licences | A shelf of pictures: what you can buy now, what comes next, the districts you can open, and what you sell |
| Investments | Choose how the money waiting to pay claims is invested: Safe, or from level 25 Balanced or Bold (more return on average, bigger swings, more capital needed) |
| Operations | Your claims handlers and underwriters: how busy they are, hiring (or leave it to auto-staff), and IT systems that make everyone more productive |
| Partners | Sign sales partners (car dealers, a bank, a comparison website), see your shared risks (co-insurance), the motor pool levy and customers bought from other insurers |
| Takaful | From 2037 and level 50: the participants' fund for Islamic insurance. Set the wakalah fee, how much of a surplus goes back to customers, and retakaful; see the fund year by year |
| Audit & regulator | Choose how carefully to reserve (Cautious, Normal, Optimistic); see yearly audits, regulator inspections, open warnings with deadlines, and fines |
| Reinsurance | From level 35: pay a bigger company to take most of any huge claim or disaster. The price follows your products: factories and liability cost far more to reinsure than motorcycles |
| Inbox | Letters from the regulator and the board, your decisions and licence notes |
| Glossary | Every term explained, starting with a simple picture |
| Save & load | Manual save, a backup file or backup text, load either one, start a new company |

### Levels and products

There are **200 levels**, grouped into 12 chapters with a name each ("Opening the doors", "Beyond private cars" … "Mastery"). Every level gives something: a new licence, a district permit, reinsurance, a new decision card, or else a small reward. Every 10th level upgrades your office (claims handled 2% faster each time), every 5th gives a badge, and the others give a short boost such as "8% more new customers for 6 months". The Dashboard shows the next three rewards, and the Licences screen shows your office and badges.

A sensible player reaches level 50 after about 9 years, level 100 after about 19, every product by about year 33 (level 175) and level 200 near the end of a 40-year career.

| Level | Points needed | New product | Licence fee | Capital needed after the fee |
|---|---|---|---|---|
| 1 | 0 | Private car | – | – |
| 6 | 215 | Motorcycle | RM 0.15m | RM 3.5m |
| 12 | 480 | Third-party car | RM 0.2m | RM 4.5m |
| 18 | 740 | Fleets | RM 0.4m | RM 5m |
| 24 | 1,000 | Goods in transit | RM 0.5m | RM 5.5m |
| 30 | 1,260 | Personal accident | RM 0.3m | RM 6m |
| 35 | 1,470 | Reinsurance (basic cover; strong cover from level 40) | – | – |
| 38 | 1,595 | Warehouse and stock (sold mainly in Kulai) | RM 1m | RM 7m |
| 44 | 1,850 | Home & fire | RM 0.8m | RM 8m |
| 50 | 2,100 | Travel | RM 0.4m | RM 9m |
| 50, and from 2037 | – | Takaful car (Islamic car cover) | RM 1m | RM 15m |
| 56 | 2,435 | Smallholder crop cover (needs a branch in Pontian or Tangkak) | RM 0.5m | RM 10m |
| 62 | 2,765 | Medical card | RM 1.2m | RM 12m |
| 62 | – | Takaful home (needs takaful car) | RM 0.8m | RM 18m |
| 68 | 3,100 | Fishing boats (Mersing or Pontian) | RM 0.6m | RM 13m |
| 74 | 3,435 | Public liability | RM 0.8m | RM 14m |
| 80 | 3,770 | Marine cargo | RM 1.5m | RM 16m |
| 86 | 4,100 | Plantation cover (Kluang, Kota Tinggi or Segamat) | RM 1.2m | RM 18m |
| 93 | 4,490 | Livestock and fish farms (Kluang, Pontian or Muar) | RM 0.8m | RM 20m |
| 100 | 4,880 | Engineering | RM 2m | RM 22m |
| 107 | 5,235 | Plant and machinery | RM 0.8m | RM 24m |
| 114 | 5,595 | Product liability | RM 1.2m | RM 26m |
| 122 | 6,000 | Workmen's comp | RM 2m | RM 28m |
| 130 | 6,410 | Industrial all risks | RM 2.5m | RM 30m |
| 138 | 6,815 | Business interruption (needs industrial all risks or warehouse cover) | RM 1.5m | RM 32m |
| 148 | 7,325 | Professional indemnity | RM 1m | RM 34m |
| 160 | 7,935 | Trade credit | RM 1.5m | RM 36m |
| 175 | 8,700 | Cyber | RM 1.5m | RM 40m |

District permits come at levels 20, 34, 48, 60, 66, 76, 84 and 96. Some products are sold only in the districts they belong to, so you need a branch office there first.

"Medical card" is the Malaysian name for individual health insurance that pays hospital bills. Each product behaves differently. Motorcycles claim often but cheaply. Fleets are a few big customers. Home & fire is quiet for months, then a flood brings hundreds of claims at once. Medical costs rise faster than prices. Engineering and workmen's comp claims take years to settle. The agriculture products teach *correlated risk*: one dry spell hits every crop farmer at once, a disease spreads from farm to farm, and the monsoon brings most fishing-boat claims in a few months. The industry products teach *linked* and *economic* risk: a factory fire brings a business interruption claim with it, one fire in the Kulai logistics park can reach several warehouses, and trade credit claims rise when the economy turns down. The liability products teach the *long tail*: a shopper's fall or a doctor's mistake can be claimed years later, so a year that looks profitable may turn out not to be. Cyber teaches *pricing without history*: in each career the true cost of cyber claims is different, and only your own claims tell you whether the market price is right.

### Districts

You start with customers in **Johor Bahru** and **Kulai**. The other eight districts (Pontian, Kluang, Batu Pahat, Muar, Mersing, Tangkak, Kota Tinggi and Segamat) open one at a time with district permits. You choose where to use each permit. Muar, Mersing and Tangkak, the furthest from Johor Bahru, open from level 60. Kota Tinggi (level 84) and Segamat (level 96) carry the worst flood risk and can't be opened earlier.

| What a district gives | What it costs |
|---|---|
| More new customers for your products (JB on its own stops growing after a while) | A one-off office fee and monthly rent |
| Country districts have fewer everyday claims than the city | More capital required by the regulator |
| Rivals avoid the flood-prone districts, so more customers look for cover there | Its own flood risk: Segamat and Kota Tinggi flood most often and worst |

A monsoon flood reaches some districts and not others. The more your customers are spread out, the smaller the share caught by any one flood. That is **spreading risk** (diversification). Piling into the flood-prone districts for their customers is **accumulation**. Both are in the Glossary.

### Staff and operations

Two teams run the company day to day. Claims handlers pay claims: too few and a queue builds, customers wait, and some leave at renewal. Underwriters and sales take on new customers: too few and interested customers go elsewhere. New people take a month or two to start. Auto-staff is on by default and keeps both teams about right; turn it off on the Operations screen to run them yourself. IT systems cost a lot up front but make everyone more productive, which pays off for a big company. As the company's capital grows, it keeps more of each claim itself, so reinsurance costs less.

### Rivals, the board and your office

Four other Johor insurers compete with you: Seri Mahkota General, Tanjung Assurance, Permata Selatan Insurance and Delima Insurance Berhad (all made up). They start bigger than you and grow every year. The league table on the Dashboard ranks everyone by premium over the last 12 months, with market share and last year's combined ratio. Each January a rival may cut its prices to win customers (more likely if you took market share from them) or raise them after a bad year. A rival that cuts prices takes a few of your new customers; one that raises prices sends a few your way. A sensible player usually passes Delima in year 5 or 6 and the biggest, Seri Mahkota, in their twenties. A rival that is losing money may offer to sell you its customers, and the co-insurance deals you join are led by rivals. Rivals do not go out of business.

Each January your board of directors writes with three goals for the year: always a combined ratio target, plus two of customer growth, satisfaction, solvency, a new district, a new product or a higher place in the league table. Targets fit the company's size. The Dashboard shows how each goal is going (on track, close, behind). In December the board gives its verdict in the annual report: points for each goal met, and if you meet them all, the year grade goes up one step.

Level-ups bring office upgrades, and the building on the Dashboard grows with them: shophouse, office floor (level 10), own building (level 70), tower (level 110) and landmark tower (level 176). Each stage brings 1% more new customers, because people trust a bigger name.

### Takaful (Islamic insurance)

From 2037 (year 11 of play) a company at level 50 can apply for a takaful licence. Takaful customers pay a *contribution* into a fund that belongs to them; the company looks after it for a fee (the wakalah fee) and pays its agents and staff out of that fee. The fund pays the claims and its retakaful (takaful's reinsurance), and earns a little from sukuk. If it runs short, the company must lend it money with no interest (a qard). Each December a surplus first repays any qard, then is shared between the customers (a refund that wins and keeps customers) and the company. A high fee earns more now but leaves the fund thin. Takaful home cover follows takaful car (level 62). The company's Shariah committee sometimes asks for a decision: selling shares that are no longer allowed, what to do with a late-payment charge, or a gift (hibah) from the fund after a flood. The game uses a simplified version: rules vary between takaful operators and Shariah scholars.

### Partners

Big business brings co-insurance offers: a very big risk is shared between several insurers. You can lead (biggest share, plus a fee), follow (a smaller share) or pass. Sales partners sell your policies for a bigger cut: more new customers, higher commission on what they sell. Every motor insurer pays a small yearly levy into the industry motor pool. From level 40, a struggling insurer may offer to sell you its customers.

### Audits and inspections

Reserves are your estimate of claims you owe but have not paid. On the Audit & regulator screen you choose how carefully to estimate: Cautious holds 10% extra, Normal holds the best estimate, Optimistic holds 12% less. Optimistic makes profit look better for a while, but every December an outside auditor checks, and the longer you stay optimistic the likelier they object. From the fourth year the regulator's inspectors visit now and then. They check reserves, how well claims are handled and whether any prices are dangerously low. A first problem brings a warning with six months to fix it; a repeat brings a fine.

### Investing the float

Customers pay upfront and claims are paid later, so there is always money waiting: the *float*. It is invested in the style you choose on the Investments screen, which can change once a quarter. Safe earns about 3% a year with almost no swings. Balanced (from level 25) earns about 5% on average and Bold about 7%. But they can lose money in a bad year, a market crash takes a big bite, and the regulator wants more capital when you hold shares. Investment income shows on its own line. The combined ratio, year grades and Company Points count only the insurance result.

### Things that happen to you

- **Shocks:** monsoon floods (each one reaches some districts and not others; the news says which), a motor fraud ring, repair cost spikes, dengue, port storms, a construction site collapse, haze, and (rarely) a pandemic. Agriculture brings a dry spell, a farm disease outbreak and east-coast storms. Industry brings a logistics park fire and a rare recession, and the economy moves in a slow cycle. A rare market crash hits Balanced and Bold investments. Floods hit low-lying areas of Johor hardest.
- **Climate change:** floods become a little more likely and a little more costly every year. The market price shown on the Pricing desk (what competing insurers charge) doesn't include this, so following the market on home insurance slowly loses money.
- **Disaster reinsurance** gets dearer after a year with a flood and eases back in quiet years.
- **The market's mood** changes every few years. In a *soft market* rival insurers cut prices to win customers (about 5% below normal), so at the same price you win fewer new customers. In a *hard market*, often after floods, everyone charges about 7% more. The Pricing desk says which mood you are in.
- **Claim cost jumps:** about once every 7 years one kind of claim suddenly costs 5–14% more for good: imported car parts when the ringgit weakens, hospital bills, or building materials. Rival insurers raise their prices over the following year, so the company that reprices first loses least: check your prices when the news reports a jump.
- **Good and bad years:** each product's claims come up to 13% less or 15% more often than usual in any one year, by chance. Nobody can see it coming; the annual report says which products were lucky. Many products together smooth this out.
- **The regulator** writes when your solvency gets thin. Once you reach level 50 it also tests whether you would survive a very large flood and tells you the result. Failing the test brings no penalty, only a warning to buy more reinsurance or build capital.

### Sounds and tips

Music and sound effects are on at the start and begin with your first click. The loudspeaker in the top bar mutes everything; **Settings**, at the bottom of the menu, has a slider for the music and one for the effects. The music changes with the scene. It is all made by the game itself, without sound files. Short tips appear the first time you visit each screen; untick **Show tips** to hide them.

### Accessibility

- **Keyboard:** everything works without a mouse. Tab moves between buttons, Enter or Space presses them, Escape closes a pop-up, N plays a month and Q a quarter. The first Tab offers "Skip to main content".
- **Colour:** the colours were chosen to work for colour-blind players. Warning lights show a symbol as well as a colour: ✓ fine, ! watch, ✕ act now. Map pins have a different shape for each product family (motor circle, property square, people diamond, business triangle, agriculture plus sign, industry hexagon, liability star).
- **Text:** nothing is smaller than 12 px, and every text colour meets the WCAG AA contrast guideline (4.5:1).
- **Motion:** animations are toned down if your computer asks for reduced motion.

## Saving

The game saves itself in your browser after every month and when you close it; the "✓ Saved" note in the top bar shows when. If it turns amber, download a backup from Save & load. **Undo** (or U) takes back the last Next month or Next quarter, once.

- At the end of every game quarter it also keeps a copy, and holds the last 8 of these autosaves in your browser. They are listed on **Save & load**, each with a **Load** button.
- **Save & load** has one manual slot, plus a **Backup** box: **Save a backup file** or **Copy as text** (paste it into a note or an email), and **Load a backup file** or **Paste backup text** to carry on, also on another device.
- Starting a new company or loading a backup keeps the game you were in as **Before the last switch**.
- Save files record which version of the save format they use, and older ones are upgraded when loaded.

## Developer tools

Tick **Developer menu** at the bottom left (or press Ctrl+Shift+D). Using any of these tools marks the game as a **DEV RUN** in its save file and in the top bar, so a game that was fast-forwarded or edited can't be mistaken for one that was played normally.

- **Fast-forward** 1, 2, 4, 8 or 20 quarters on autopilot. The autopilot keeps your prices, nudges them up when claims run hot, and answers decision cards. It stops at a level-up, at game over and at the start of a flood or pandemic (untick **Stop when a flood or pandemic starts** to skip those), then shows a summary.
- **Time machine:** ready-made saves made by the autopilot playing real games. A stage can end a few levels away from its target, so each save's name shows the level it actually reached.

  | ID | Stage |
  |---|---|
  | `start` | January 2027, a fresh company |
  | `level20` | About level 20, year 4: three motor products, first district permit coming |
  | `level50` | Level 50, year 9: eight products and reinsurance |
  | `level100` | Level 100, year 18: sixteen products, all 10 districts |
  | `year35` | Year 35 of a career (about level 190): all 27 products |
  | `nearbust` | Prices far too low; the next quarter ends the game |
- **Set values:** level, cash, extra reserves (money set aside for claims), or jump to a month.
- **Unlock** any product, **open** any district and **trigger** any shock.
- **Seed and replay:** every game has a seed, a number that fixes all its random events; it is shown in the developer menu. Replay reruns the current quarter from its start with the same decisions. The message says "identical" when the result matches, which it always should; a different result means a bug.
- **Bug checks:** after every month the game checks for impossible states (for example, money that doesn't add up) and lists any it finds here.

A time-machine save can also be opened from the address bar, which is handy for testing one screen:

```
index.html#preset=year35&screen=claims
```

The preset IDs are in the table above. Screens are `dashboard`, `pricing`, `claims`, `map`, `people`, `policies`, `reports`, `licences`, `reinsurance`, `invest`, `oversight` (Audit & regulator), `partners`, `ops` (Operations), `inbox`, `learn` (Glossary), `saves` and `dev`.

## Testing and changing the balance

Every number that shapes the game (prices, claim sizes, shock odds, licence fees, points) is in `js/config.js`. After changing it, run these. They need [Node.js](https://nodejs.org). Everything that opens the page also needs Playwright and its Chromium browser: `npm install playwright` then `npx playwright install chromium`.

```
node tools/simulate.js --games 200 --years 20   # how often a sensible bot goes bust, how fast levels and districts come, bug flags
                                                 # (add --invest safe|balanced|bold to compare investment styles; the bot uses balanced)
                                                 # (add --reserves cautious|normal|optimistic to compare reserve strengths; the bot uses normal)
                                                 # (add --partner dealers|bank|online|none to compare sales partners; the bot signs the dealers)
                                                 # (add --staff auto|lean|generous to compare staffing, --it no to never buy IT systems)
                                                 # (add --no-districts to compare a company that never expands)
                                                 # (add --luck off to switch off market moods, claim cost jumps and good/bad years)
node tools/make-presets.js                       # rebuild the time-machine saves
node tools/test-saves.js                         # every preset and an old save (tests/fixtures/) still load and play
node tools/test-replay.js                        # replaying a quarter gives exactly the same result
node tools/test-playtest.js                      # faults found by the swarm playtest stay fixed
node playtest/bots.js 60                         # scripted bots press buttons in the real page for 60 seconds
node playtest/careers.js 60                      # random careers, each compared with a saved and loaded copy
node tools/check-reserves.js                     # reserves for claims not yet reported, against the claims that really were
node tools/smoke-ui.js                           # clicks through the real game in a hidden browser, keyboard included
node tools/screenshot.js my-folder               # pictures of every screen and the map panel, plus any JavaScript errors
node tools/phone-check.js my-folder              # every screen as a phone shows it; reports anything wider than the screen
node tools/axe-check.js                          # accessibility check (needs axe-core: see the top of the file)
```

The simulator uses the same autopilot as Fast-forward. With the current settings, this sensible bot survives 20 years in nearly every game (0–2% go bust, depending on the seeds), reaches level 50 after about 9 years and level 100 after about 18. Add `--years 40` for a whole career. It opens districts in the order Pontian, Kluang, Batu Pahat, Muar, Mersing, Tangkak, Kota Tinggi, Segamat, one at a time and only with capital to spare. A bot that never changes its prices, or prices far below the market, goes bust in every game.

## Files

| Path | What it is |
|---|---|
| `index.html` | Open this to play |
| `js/config.js` | All the numbers that shape the game |
| `js/config-office.js` | The office: rooms, furniture, prices in coins, wishes |
| `js/lib/` | three.js for the 3D office (MIT licence, see the file beside it) |
| `js/engine/` | The game rules: customers, claims, reserves, districts, shocks, levels, decisions, saving. No screen code. |
| `js/ui/` | Screens, pop-ups, charts, map (with its outlines in `geo.js`), the slide-in map panel (`mappanel.js`), news comics (`comics.js`, `news.js`), small figures and claim scenes (`art.js`), the street (`street.js`), music and sounds (`sound.js`), the month in pictures (`month.js`), family icons, faces and "more" (`look.js`), glossary, tips, sounds |
| `css/styles.css` | The look |
| `presets/` | Generated time-machine saves |
| `tools/` | Simulator, preset builder, tests, screenshots, accessibility check, and the word check (`node tools/word-check.js`), which fails when a screen shows too much text |
| `playtest/` | Robot players: scripted bots, whole careers, and a table for AI players |
| `docs/` | Playtest reports |
| `screenshots/` | Pictures of every screen after each iteration of development |
| `CHANGELOG.md` | What changed in each version, with the bugs found |
| `DECISIONS.md` | Design choices and the reasons for them |
| `SUMMARY.md` | Summary of the project and ideas not built yet |

## Map data

The Johor map is drawn from real outlines, simplified (`js/ui/geo.js`, built by `tools/make-map.js`):
- District and state boundaries: Department of Statistics Malaysia (DOSM) open data, from its `dosm-malaysia/data-open` repository on GitHub. Malaysian government open data is shared on condition that the source is named. The game names it on the map screen and at the bottom of the Glossary.
- Singapore, the Indonesian islands and the main roads: [Natural Earth](https://www.naturalearthdata.com/), public domain.

The 14 areas of greater JB sit at their rough real positions. Everything else in the game (companies, people, numbers) is still made up.

