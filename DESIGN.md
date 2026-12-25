# Insurance Tycoon: Design Summary (Step 1, waiting for your OK)

## The idea in one picture
Think of the game as a **restaurant**. The **kitchen** (the "engine") does all the real work: it cooks the numbers for customers, claims, cash and levels. The **dining room** (the "UI", the screens you see) only shows the result nicely and takes your orders. Keeping them apart means I can run the kitchen thousands of times on its own to test and balance the game, with no screens involved.

## Proposed structure (two-sentence justification)
Plain HTML, CSS and ordinary JavaScript files with **no frameworks, no build step and no internet**, so you double-click `index.html` and it runs. The same engine files are also loaded by Node (a tool that runs JavaScript outside the browser) for the headless simulator, bot and preset generator, so what gets tested is exactly what you play.

Two technical constraints and how I handle them:
- Browsers refuse to read other files from your disk when a page is opened as a local file. So the config and the preset saves are `.js` files (not `.json`) that the page loads directly. Your own saves are still downloaded and uploaded as normal `.json` files.
- To play you need only a browser. Node is needed only for the developer scripts (simulation, presets, screenshots), which I run.

## File layout
```
insurance-tycoon/
  index.html               open this to play
  README.md                how to play, how to use developer tools
  CHANGELOG.md  DECISIONS.md  SUMMARY.md (at the end)
  css/styles.css           the one design system file
  js/
    config.js              ALL tunable numbers; every made-up number marked  // ASSUMED
    engine/
      rng.js               seeded random numbers (same seed = same game)
      products.js          the 12 products and their customer segments
      market.js            price -> new customers, people leaving at renewal
      claims.js            how many claims (frequency), how big (severity), delays, status
      reserves.js          money set aside for unpaid claims; solvency ratio
      reinsurance.js       pays part of very large losses, for a fee
      events.js            shocks: flood, fraud ring, repair cost spike, ...
      progression.js       Company Points, levels, licence fees, minimum capital
      turn.js              one month, step by step (the heart of the game)
      reports.js           quarterly and year-end figures, annual grade
      checks.js            automatic bug detector (impossible states, NaN, ...)
      save.js              save/load, version number + migrations, autosave slots
      bot.js               autopilot rules (used by fast-forward AND the simulator)
    ui/                    one file per screen: dashboard, claims desk, policy register,
                           pricing desk, management report, regulator letters, news
                           ticker, map, tips/glossary, developer menu, home-made charts
  presets/presets.js       generated "time machine" saves
  tools/
    simulate.js            node tools/simulate.js --games 1000 --years 20
    make-presets.js        regenerates all preset saves after balance changes
    screenshot.js          Playwright: every screen x every preset x 1440x900 and 1024x768
  screenshots/iter-XX/
```

## How one month (one turn) works
1. Calendar moves on; check seasonality (monsoon Nov–Jan, Hari Raya, Chinese New Year, school holidays) and roll for shock events.
2. **Customers:** for each product and segment, compare your price to the "fair" price. Cheaper than fair brings more new customers; dearer makes more people leave at their renewal month. Customers are grouped (e.g. "Family car drivers, renewing in March") rather than tracked one by one, so the game stays fast with many products.
3. **Premium** comes in (monthly instalments, which keeps cash flow simple).
4. **Claims:** number of claims drawn at random from each product's frequency, each claim's size drawn from its severity curve (mostly small, a rare huge one). Each claim gets a location in Johor, a status (Open, Investigating, Paid, Rejected) and a settlement delay: days for travel, years for engineering and workmen's comp.
5. **Reinsurance** (after level 5) pays its share of large claims.
6. **Expenses:** staff, rent, agent commission, claims handling. Each shown on its own line.
7. **Reserves** updated: money earmarked for claims you know about but haven't paid, plus an estimate for claims not yet reported.
8. **Solvency:** if cash goes below zero it's game over. If capital is thin compared with what the (fictional) regulator requires, a warning letter arrives.
9. End of quarter: mini-report, Company Points, autosave (last 8 kept). End of year: big report, grade A–E, unlocks.
10. The bug detector checks the new state and logs anything impossible.

## Progression
- **Company Points** come from surviving, profitable quarters (combined ratio under 100%), growing while profitable, paying claims fast, and healthy year-end solvency. Growth with loss-making prices earns little, and losses can cost points.
- **Unlocking a product** needs the level, plus paying a licence fee, plus holding the minimum capital. Your 12-row ladder is used as written.
- On unlock, a short plain-language tip explains how that insurance works.

## Developer tools (switched on/off from a menu; anything touched is stamped `devMode: true` in the save)
Fast-forward 1/2/4/8/20 quarters on autopilot (stops on shock, level-up, unlock or game over), time-machine presets, set level/cash/reserves, unlock anything, trigger any shock, jump to a month, show the seed, "replay this quarter", the bug-check panel, and the 1,000-game headless simulation.

## Small interpretations I've made (will go in DECISIONS.md)
- Your preset list says "Level 3 (motorcycle unlocked)", but in the ladder motorcycle is Level 2. I'll read each preset as "reached Level N, with everything up to N bought".
- The regulator is fictional ("Lembaga Penyeliaan Insurans") and so are all company names. No real insurers, logos or market data.
- Charts are drawn by my own small code rather than a library, so nothing needs the internet. Sounds are generated in the browser and on by default since iteration 50, with a mute button in the top bar.

## One practical question before I start
This session runs in a **temporary cloud computer** that gets wiped some time after it goes idle. Twelve iterations is a lot of work to lose. I recommend keeping it in a **private GitHub repository**: everything gets pushed after each tag (`v1`, `iter-01`, …) and you can download it from there whenever you like. Otherwise I can only hand you the files at the end of each message.
