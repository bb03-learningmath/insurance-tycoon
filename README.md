# Insurance Tycoon: Johor

A single-player management game about running a small general insurer in Johor Bahru. You set premiums, survive random claims, keep enough reserves, and grow into new products. It quietly teaches how general insurance works.

All companies, the regulator and every number in the game are made up for learning. None of it is real market data.

## How to play

1. Download or clone this folder.
2. Double-click `index.html`. It opens in your browser and needs no internet and no installation.
3. Name your company and press **Start new company**.
4. Each turn is one month. Press **Next month** (shortcut N) or **Next quarter** (shortcut Q).

Your main levers:

- **Pricing desk.** Set a yearly premium for each customer group. The preview shows what to expect over the next 12 months. Aim for an expected loss ratio of about 60–70%.
- **Licences.** Levelling up makes a new product *available*. You still pay a licence fee and need enough capital to sell it.
- **Reinsurance** (from level 5). Pay a slice of premium so the worst losses are shared.
- **Decision cards.** Every few months a member of your team brings you a choice: hire extra staff after a flood, give a big client a discount, buy an advertising campaign. Each option shows its cost. Effects in force are listed on the Dashboard under "Decisions in effect".

- **Johor map.** See where your customers live and where claims happen, with a one-line story for each claim. Turn on "Show flood risk" to see which areas flood most.

- **Your career.** The game starts in January 2027. After 20 years a newspaper front page gives your career score and rank; then you can start again or keep playing. Watch out: floods get a little more likely every year (climate change), reinsurance gets dearer after flood years, and a pandemic can strike.

Sounds are off by default. Switch them on with **Sounds** at the bottom of the menu.

You lose if cash runs out, or if capital (cash minus reserves) stays below zero at two quarter-ends in a row.

The **Glossary** explains every term with a simple picture first.

**Accessibility.**
- **Keyboard:** the whole game works without a mouse. Tab moves between buttons, Enter or Space presses them, Escape closes a pop-up, N plays a month and Q a quarter. The first Tab offers "Skip to main content".
- **Colour:** colours are chosen to work for colour-blind players. Warning lights show a symbol as well as a colour: ✓ fine, ! watch, ✕ act now. Map pins have a shape per product family.
- **Text:** no text is smaller than 12 px.
- **Motion:** animations are reduced if your computer asks for reduced motion.

## Saving

- The game autosaves every quarter in your browser and keeps the last 8.
- **Save & load** has a manual slot, plus **Download save file** / **Load save file** to keep saves safe or move them between computers.

## Developer tools

Tick **Developer menu** at the bottom left (or press Ctrl+Shift+D). Anything you do there stamps the save as **DEV RUN**, so it never mixes with a normal game.

- **Fast-forward** 1/2/4/8/20 quarters on autopilot. It stops early on a shock, level-up or game over, then shows a report.
- **Time machine.** Ready-made saves at key stages: the start, motorcycle bought, fleets and reinsurance, home and travel, everything unlocked, and near bankruptcy. Each shows its real level.
- **Set values:** level, cash, extra reserves, jump to a month.
- **Unlock** any product, **trigger** any shock event.
- **Seed and replay.** Rerun the current quarter with the same seed and the same decisions; the result is identical.
- **Bug checks.** After every month the game checks for impossible states and lists them.

You can also open a preset straight from the address bar: `index.html#preset=level8&screen=claims`.

## Changing the balance

Every tunable number is in `js/config.js`, and every made-up number is marked `ASSUMED`. After changing it, run these (they need [Node.js](https://nodejs.org)):

```
node tools/simulate.js --games 200 --years 20   # how often the bot goes bust, how fast levels come, bug flags
node tools/make-presets.js                       # rebuild the time-machine saves
node tools/test-saves.js                         # presets and old saves still load and play
node tools/test-replay.js                        # replay gives exactly the same result
node tools/smoke-ui.js                           # clicks through the real game in a headless browser
node tools/screenshot.js my-folder               # screenshots of every screen
```

## Files

| Path | What it is |
|---|---|
| `index.html` | Open this to play |
| `js/config.js` | All tunable numbers |
| `js/engine/` | Game rules: customers, claims, reserves, events, levels, saves. No screen code. |
| `js/ui/` | Screens, pop-ups, charts, glossary and tips |
| `presets/` | Generated time-machine saves |
| `tools/` | Simulator, preset generator, tests, screenshots |
| `CHANGELOG.md`, `DECISIONS.md` | What changed and why |
