# Changelog

## Iteration 51: new fonts

**Problem:** the game used whatever font the computer had, so it looked plain and different on every device.

**What changed:**
- **Source Serif 4 for titles, headings, letters and newspaper pages,** for a more corporate look.
- **IBM Plex Sans for numbers, tables, buttons and small text,** so figures stay easy to read.
- The lettering in the comics and on the street is unchanged.
- Both fonts are inside the game (`css/fonts.css`, about 210 kB), so it looks the same everywhere and still works offline. They are free to use under the SIL Open Font License (`css/fonts-licence.txt`).

## Iteration 50: music and sounds

**Problem:** the game had seven small sounds, off by default and hidden under Settings, and no music.

**What changed:**
- **Background music that follows the scene:** ten pieces, all new. The company has its own tune: a small band plays it in the shophouse, a full band in your own building, an orchestra in the tower, and a lone piano after closing. The desks, the map, the people, decorating, a flood and danger have their own pieces. In a festival month a hand drum, claps and a bell join in on the street.
- **27 sound effects,** from a button click to a level-up. Moving a price up makes the note go up.
- **A mute button in the top bar,** and separate sliders for music and effects under Settings.
- **Music and sounds are now on by default.** They start with your first click, pause when you leave the tab, and keep a mute you chose earlier.
- **No sound files:** the instruments are made in `js/ui/sound.js`, so the game still works offline and there are no music licences.

## Iteration 49: something to chase, and a calmer frame

**Problem:** twenty reviewers gave motivation 5.4 and the interface 5.7 out of 10. Most wrote that they had nothing to chase, could not see what a month had changed, or found notes lying on the buttons.

**What changed:**
- **"Within reach" on the Dashboard:** the next level, the next rival and the next wish for your office, each with a bar.
- **"What changed" after every turn:** customers, capital, solvency, claims and your place in Johor, with the most important reason.
- **Board goals that are behind have a button** to the screen that helps.
- **Notes move to the top,** leave when you touch the page, and never lie on a pop-up.
- **The menu is grouped, with small pictures.** Settings are folded. The five big numbers moved to the Money tab.
- **"Bigger text"** under Settings.
- **The small "?" opens with a tap.** The claims list on a phone is one small card for each claim.
- **Thirteen faults from the third playtest fixed** (see [the report](docs/playtest-3.md)).

**Checks:** all UI steps pass, no accessibility problems, 192 phone views, every screen within its word limit, no JavaScript errors. 200 x 20 years: 1.5% bust, median combined ratio 91.1%. Old saves from every version load.

## Iteration 48: a shop for your office

- **45 things to buy** in six groups, from a fern to a tiger statue, plus paint for the walls and floor. Put them where you like: drag, arrows or keyboard. The shop takes everything back at the full price.
- **You pay in coins, never company money.** Levels, board goals, good quarters (more for several in a row) and a new office bring coins.
- **Nine wishes** from the people you know: Teacher Siti wants plants, Uncle Tan a corner for kopi. Each pays coins. All of it is optional.
- **Your own things move with you** to every new office.

## Iteration 47: your office in 3D

- **New tab: My office.** Turn it, tilt it, zoom in. All five offices, from the shophouse to the landmark, inside and from the street, each with its own designed room.
- **Every office upgrade shows,** in the room or on the building, and your staff sit at the desks.
- **Look ahead:** visit the offices you have not reached yet.
- **Without 3D in the browser** you get a floor plan from above that works the same way.
- **Save version 17.** Old saves load; the office is furnished and the coins for your levels are added.

## Iteration 46: the map from above, and a limit on words

**Problem:** the owner was "astounded by how much text was flooding me", and 20 reviewers said the same.

**What changed:**
- **The Johor map is now seen from above,** like the side map. Flood risk colours each district and adds one to four drops. The key and filters are folded.
- **Tips are one line.** Pricing, reports, the policy register, the start screen and the pop-ups lost their long notes; "more", "What they mean" or "All the figures" brings them back.
- **The Management report starts with a face and one bar;** the tables open with a button.
- **A typed price outside the limits tells you the limit.**
- **Folds stay open** while you work on a screen.
- **New check:** `tools/word-check.js` counts the words in view and fails when a screen goes over its limit. At level 50, all screens together went from 3,622 to 1,409 words in view.
- **Seven faults from the second playtest fixed** (see [the report](docs/playtest-2.md)).

**Checks:** all UI steps pass, no accessibility problems, 186 phone views, no JavaScript errors. 200 x 20 years: 1.5% bust, median combined ratio 91.1%. The save format is unchanged.

## Iteration 45: claims and letters as pictures

- **Claims desk:** the claim that needs you, six numbers and the eight newest stories as picture cards. The full list opens with a button.
- **Inbox:** eight letters at a time, one line each. Only a new, serious letter opens by itself.
- **Glossary, People and Save & load:** short lines that open when you tap them.

## Iteration 44: a shelf of licences

- **Licences is a shelf of pictures:** what you can buy now, what comes next, the districts, and what you sell.
- **Buying a licence is celebrated,** with "Set the price" as the next step.
- **Reinsurance, Investments, Partners, Operations, Takaful and Audit show the choices first.** The explanation waits under "How it works".

## Iteration 43: a Dashboard that says what to do, and a quarter in one picture

**Problem:** the reviewers found the Dashboard crowded, and no picture showed where the money goes.

**What changed:**
- **"To do now."** Under the street, small cards with a picture and one button: a claim to sign, goals to choose, rewards to pick, a free district permit, unread letters.
- **Four tabs** below it, so the page is shorter. When every warning light is green they fold into one line.
- **The league table is a car race.** Each insurer is a car; the lead shows at a glance.
- **The quarterly report starts with a face and one bar:** of every RM 100 customers paid, how much went to claims, to running costs, and to you. A "What next?" card follows. The long table folds under "All the figures".
- **Solvency has a small bar** at the top of every screen, with a mark at the 150% comfort level.

**Checks:** all UI steps pass, no accessibility problems, 186 phone views, no JavaScript errors. 200 x 20 years: 1.5% bust, median combined ratio 91.1%.

## Iteration 42: a price you can see

**Problem:** the Pricing desk was a wall of numbers.

**What changed:**
- **A face, one short verdict and the RM 100 bar** for each customer group: what goes to claims, to agents and staff, and what stays. A bracket marks where to aim, and an arrow shows last year.
- **Ten little people** show how many customers stay or leave.
- **"Show all the numbers"** brings the old details back, and the game remembers it.

## Iteration 41: one note at a time

**Problem:** 8 of 10 reviewers said pop-ups pile up and cover the screen.

**What changed:**
- **One note at a time,** for seven seconds, and none while a pop-up is open. Everything else waits behind a bell at the top.
- **Tips sit inside the page** instead of floating over it.
- **Several signed claims** are reported in one card.

## Iteration 40: sixty players and 24 fixes

**Problem:** nobody had tried to break the game in sixty different ways at once.

**What changed:**
- **A playtest rig** in `playtest/`: scripted bots, whole careers, and a table where AI players with different personalities press the real buttons.
- **24 confirmed faults fixed**, most of them wrong or contradicting words: "Healthy price" on a group that loses money, "below 150%" at 150%, a Hari Raya headline in the wrong month, "businesss", a pressed -5% that raised the price. The full list is in `docs/playtest-1.md`.
- **You hear what Aishah did** with a claim you left on the desk.
- **The points table in the README** had 25 old numbers. Corrected.

## Iteration 39: later chapters, trust that matters, and "welcome back" (tag `iter-39`)

**Problem:** the people's stories ended around level 40, trust was mostly a row of hearts, and opening a saved game after some days meant remembering everything yourself.

**What changed:**
- **Fourteen new story cards** for the later years. Mei Ling takes over Uncle Tan's table (an app, a video star, a bored father, forty agents). Ravi has thirty vans, then a hundred. Makcik Rokiah has five shops and a cookbook. Teacher Siti becomes head teacher. Aishah trains a second in command and tests a computer that says yes or no.
- **Trust that matters.** From three hearts a person quietly helps you for as long as it lasts; if they are really cross, they do the opposite. A loyal Uncle Tan sends his careful drivers (car claims cost 1.5% less). The People page says in one line what each person does, or how many hearts are missing.
- **"Welcome back."** Continue a game after four hours or more, and one page shows how long ago you played, where you were, your last story choice, and buttons for what is waiting.
- Save format 16.

**Bugs caught:**
- Being kind cost money. In early test careers the kindest answers left the company with less capital than cold ones, because the first version of the helpers was too weak. After making them stronger, kind careers end year 18 with about 15% more capital than cold ones (36 careers each).
- A waiting-list button with two lines of text overflowed its box on a phone.
- The accessibility check sometimes measured text in the middle of a fade. It now waits until the fade is finished.

**Robot playthroughs:** eight robots (careful, cheap and random players, phone and PC, about 5,700 random clicks), every character card with every answer (166), and 15 awkward situations such as full or damaged storage. No new faults.

**Balance:** 200 x 20 years: 1.0% bust, median combined ratio 90.9%, level 50 at year 9.0, level 100 at 18.5. 100 x 40 years: 2 bust, about 90%, level 200 at year 38 in 89 careers. Hold and reckless still go bust every time.

## Iteration 38: a rival with a face, and goals you pick (tag `iter-38`)

**Problem:** the rivals were names in a table, and the board's goals simply arrived.

**What changed:**
- **Madam Helena** runs Seri Mahkota General, the biggest insurer in the league table. She turns up from your seventh month with a box of oranges and a bet. Seven story cards follow over the years: a billboard, an offer to Uncle Tan, wet shoes after a storm, a dinner with an unlawful suggestion (agreeing on prices), a letter to buy your company, and what happens when you overtake her.
- **The yearly race.** Each December, who kept more of every RM 100? That is the combined ratio in one sentence. The annual report shows the podium. Winning brings 3% more new customers for six months, losing 2% fewer. The score is on the league table card and her page.
- **She comments** on what you just did: a price cut, a price rise, a bad or very good quarter, a flood, a queue of claims. At most once in five months, as a corner flash (none if news pop-ups are off). Her tone warms as she comes to respect you.
- **Goals you pick.** Each January a list of up to seven goals opens with the board's three ticked. The combined ratio stays; swap the other two if you like. "Make it harder" gives double points. Closing the list keeps the board's choice. After January it is fixed.
- Seri Mahkota's usual combined ratio is 90.5% (was 93%), so she is hard to beat.
- Save format 15.

**Balance:** 200 x 20 years: 1.5% bust, median combined ratio 91.4%, level 50 at year 9.0, level 100 at 18.8. 100 x 40 years: none bust, about 90%, level 200 at year 38 in 88 careers. The test player wins the race in about 67% of years. Goals: picking the ones easiest to meet gets 69% met and level 100 half a year earlier (18.3); making all of them harder gets 39% met and 18.5. The board's own list gets 56%. Hold and reckless still go bust every time.

## Iteration 37: pick your reward, and "Because you..." (tag `iter-37`)

**Problem:** about half of the levels gave a small reward the player never chose, and numbers moved without saying which decision had moved them.

**What changed:**
- **Pick your reward.** At each level without a bigger reward you choose one of three pictures: a newspaper feature, a service award, an agents' conference, a thank-you letter, a licence voucher (10% off), a claims course, a road safety week, a training grant or a cheaper deal with your agents. "Decide later" is fine: up to four choices wait on the Dashboard.
- **"Because you..." notes** in the quarterly report (up to three) and under the month in pictures (one). They cover prices you changed, decision cards and rewards at work, reinsurance, claims you had investigated, new products and your investment style. Example: "Because you raised Motorcycle prices for "Delivery riders" by 5%, about 60 customers went elsewhere. Those who stayed or joined pay RM 20k more a year."
- The notes only read the game. For a price, they compare what happened with what your old price would have brought under the game's own rules, so customer numbers are estimates and say so.
- Save format 14 (rewards waiting to be picked).

**Bugs caught:**
- A cracked windscreen could cost RM 20,800, because cause and size were drawn separately. A car claim above RM 6,000 (in today's money) is now a collision.

**Balance:** 200 x 20 years: 1.0% bust, median combined ratio 91.4%, level 50 at year 9.0, level 100 at 18.8. 175 x 40 years: level 200 at year 38 (median), reached by 83% within 40 years. Four ways of choosing rewards (always the first, second or third, or mixed; 60 careers each) gave combined ratios of 91.1-91.6% and 0-2 failures, so no choice is a trap. Hold and reckless still go bust every time.

## Iteration 36: people who come back (tag `iter-36`)

**Problem:** the early levels had few decisions, and the ones that came were brought by "Claims manager" or "Head of sales". The owner wanted the story to feel "more in person".

**What changed:**
- **Five people with faces and stories:** Aishah (your claims manager), Uncle Tan (an agent with a table in a coffee shop), Makcik Rokiah (sells nasi lemak from her car), Ravi (nineteen, first car, big plans) and Teacher Siti (careful, asks good questions).
- **18 new decision cards**, each with a picture. Sixteen are chapters in someone's story; two can come back. A later chapter remembers what you chose: if you lent Makcik Rokiah a car, she says so on video.
- **Each story teaches one thing about insurance:** why an ended policy can't pay, why young drivers pay more, why checking a kitchen is cheaper than paying for a fire, what a no-claim reward is for, why nobody reads page 14.
- **Trust.** Hearts show what each person thinks of you. Trust is mostly for the story; it also makes Aishah more likely to stay when a rival calls.
- **A People screen** with everyone you have met, their hearts and your story so far.
- **On the street**, someone you know now walks past with a name tag. Aishah also brings the claims you sign.
- **More decisions early:** cards start in the second month instead of the fifth, and come more often in the first two and a half years. The test player now sees about 10.5 cards in the first three years, up from 6.8.
- Save format 13. Older games meet everyone from their first card.

**Bugs caught:**
- Uncle Tan could warn you about tow trucks before you had met him, and again after he retired. Returning cards now wait until you know the person and stop when they leave.
- Some first pictures did not fit: a hacked computer for a training course, a thief for Ravi's price. They now show the person in your office or at the coffee shop.
- "Scraped another car" showed a wall. It shows a car now.
- Ordinary claimants could also be called Ravi or Siti. They have other names now.
- Small costs showed as "0.0% of cash". They now say "under 0.1%".

**Balance:** 400 × 20 years: 2.0% bust, median combined ratio 91.4%, level 50 at year 9.0, level 100 at 18.8. 100 × 40 years: 2% bust, median combined ratio about 90%, level 200 at year 38. Hold and reckless styles: 100% bust. A 20-year game took 470 to 560 ms while other tests ran beside it. Robot players took 3 careers through the early levels and tapped about 2,900 times at random: no errors.

## Iteration 35: a living street, and the month in pictures (tag `iter-35`)

**Problem:** the owner played to level 13 and said it felt like "looking at a few numbers move and not much beyond that". They wanted more to look at than the map and the comics, and called the living office and street "very much needed".

**What changed:**
- **Your street, at the top of the Dashboard.** Your office stands between a kopitiam, a car workshop, a clinic and a grocery shop. Everything in the picture comes from your game:
  - the building grows from shophouse to landmark tower, and office upgrades add plants, a flag, a sign and a helipad;
  - staff sit at the windows, and more windows light up as you hire;
  - more new customers make a longer queue at the door, and people whose claims wait too long stand outside asking "When do I get paid?";
  - traffic and passers-by increase as you grow;
  - rain, haze and drought show in the sky, a flood puts a rescue boat on the road, people wear masks in a pandemic and shops close in a recession;
  - Chinese New Year, Hari Raya, Merdeka, Deepavali and the year-end each have their own decorations.
  Tap the office, the workshop or the queue to open the matching screen.
- **The month in pictures.** After each turn, four comic panels pop in: customers coming and going, two claims, and the money going in and out. Tap a claim for its story. Press Continue, N, Q or Esc to move on. "Show this" sets it to every month, once a quarter or never. It stays away when a big headline takes the front page. "Watch last month" on the Dashboard shows it again.
- **A picture for each kind of claim:** 32 small moving scenes, also shown on claim stories and on claims that need your signature.
- **"Moving pictures" switch** in the menu, for a phone that gets warm or eyes that want rest. The game also follows the device's "reduce motion" setting.

**Bugs caught:**
- The money panel first left out money going to or from the takaful fund, so late in the game it could be wrong by millions. It now uses the real change in cash, and a test compares the two.
- One style rule moved every scaled figure: people floated above the pavement and cars missed each other in crashes. Seen in the first photos, fixed.
- A sick chicken farm showed a picture of fish. It has its own picture now.
- In the picture of a car hitting a lorry, the other vehicle was a car. Pictures now follow the words.
- On a computer, the landmark tower's roof was cut off.
- The company name could be wider than the sign on the office.

**Balance (unchanged, no game numbers touched):** 200 × 20 years: 1.0% bust, median combined ratio 91.4%, level 50 at year 9.0, level 100 at 18.8. 100 × 40 years: 1% bust, median combined ratio 90.2%, level 200 at year 38.0. Hold and reckless styles: 100% bust. On a phone processor slowed to a quarter speed, the street runs at 57 pictures a second.

## Iteration 34: your backup, a bug hunt, and a Claims desk that needs you (tag `iter-34`)

**Problem:** the owner asked how to carry a game over to a new version, asked for several full playthroughs to find hidden bugs, and found that the Claims desk was only a list to look at.

**What changed:**
- **Backup, on Save & load.** "Save a backup file", or "Copy as text" and paste it into a note or an email. "Load a backup file" and "Paste backup text" bring the game back, here or on another device, also from the start screen. The screen says when you last made a backup, and a tip reminds you after the first year. Inside a Claude link, where a page may not download by itself, the button uses Claude's own file helper; if that is missing, it points to the text.
- **Your desk.** About three times a year a big claim needs your signature. You see who, what, how much and two clues from the claims manager. Then you choose:
  - **pay now**: the customer is happy, but a false claim is money gone;
  - **send an investigator**: a fee and about two months longer; a false claim is probably caught, an honest customer is annoyed;
  - **offer 20% less**: about half accept; the rest complain and are paid in full later.
  You can press "Decide later": the claim waits on the Claims desk with a mark in the menu. If you play on, the claims manager decides. When the claim closes, a small card tells you whether you were right, and the desk keeps the score.
- **Tap any claim for its story:** the customer's face, what happened, and every step from the accident to the payment.
- **A new company no longer pushes out the old one.** The game you were in is kept as "Before the last switch".
- **Billions read as billions:** "RM 6.77bn" instead of "RM 6774.1m".
- **The map says what one permit can do:** "The districts with a + are the ones you could open. One permit opens one of them."

**The bug hunt.** A robot player played through the real buttons: 7 careers from the first month (careful, too cheap, careless; computer and phone), 8 sessions of random tapping on early, middle and late saves (about 9,000 taps), and 15 awkward moments (double taps, closing with a card open, a full or blocked browser store, damaged saves, old save files). Found and fixed:
- **The yearly report showed "RM -" on the takaful line.** The year's takaful record had replaced the amount. It now shows the amount, also for years already in old saves.
- **Saving lost the "shared risk" mark on claims.** After a reload, claims on shared risks counted as ordinary ones in the Pricing desk's figures. The mark is now saved, and a test compares every detail of every open claim before and after saving.
- **"Load a save" on the game-over card did nothing you could see:** the screen changed behind the card. Buttons inside pop-ups now close the pop-up first.
- **Starting a new company slowly erased the old one:** its latest save went at once and its quarterly copies over the next two years.
- **"New company" could not be cancelled.** There is now a "Back to my game" button.
- **A manual save on a full browser store stopped with an error** and said nothing. The automatic copies now make room, and if that fails it says so.
- **Phones may grey out .json files** when loading a save. The file picker no longer filters.
- **On a phone, a map panel left open covered every screen** the next time the game was opened. The panel now starts closed on phones, and goes away when you open another screen.
- **Wording:** "1 claims", "4 years and 1 months", and "RM -83k" in one place but "-RM 83k" in another.
- **Known, not fixed:** nothing that breaks the game. The claim pins on the map still can't be reached by keyboard (the areas can).

**Balance:** 200 × 20 years: 1.0% bust, median combined ratio 91.4%, level 50 at year 9.0, level 100 at 18.8, 469 ms a game. 100 × 40 years: 1% bust, median combined ratio 90.2%, level 200 at year 38.0. Hold and reckless styles: 100% bust. The sign-offs cost about as much as they save.

## Iteration 33: the far districts wait for level 60 (tag `iter-33`)

**Problem:** the owner felt the Johor map opened too fast. At level 20 the map marked six districts "Permit ready" at once, so more than half of Johor looked unlocked. Only one permit is given at level 20, but any of the six could take it.

**What changed:**
- **Muar, Mersing and Tangkak now open only from level 60**, like Kota Tinggi (84) and Segamat (96). Their reason reads "Too far from Johor Bahru before level 60".
- So the first three permits (levels 20, 34 and 48) can go only to Pontian, Kluang and Batu Pahat, and the map shows at most three districts ready at once before level 60.
- The reasons are kept in a new list in config.js, `districtEarliestWhy`.
- Districts already opened in old saves stay open.

**Balance:** no change. The test players are short of capital and open Muar at about year 12.3, already past level 60, so the new limit only stops a rich player from rushing the far districts. 200 × 20 years: 2.5% bust, median combined ratio 91.1%, level 50 at year 9.0, level 100 at 18.5. 100 × 40 years: 1% bust, level 200 at 38.0. Districts open at median years 9.5 (Pontian), 10.8, 11.5, 12.3 (Muar), 16.8, 19.0, 19.8 and 20.3 (Segamat). Hold and reckless styles: 100% bust.

## Iteration 32: play on a phone (tag `iter-32`)

**Problem:** the owner reads on a phone. The game was built for a computer screen, so on a phone:
- the top bar ran off the edge, which hid **Next month** and **Next quarter**: time could not move forward;
- the menu took nearly half the screen;
- the dashboard's number boxes were squeezed to a few letters wide.

**What changed (only on screens narrower than 720 pixels; the computer layout is unchanged):**
- **Time buttons at the bottom**, where a thumb reaches them, just above the news ticker: the saved note, Undo, Next month and Next quarter.
- **A compact top bar**: the menu button (☰), the month, the level bar, then cash, capital and solvency on one line.
- **The menu folds away** behind ☰ and slides in from the left. Choosing a screen (or tapping outside, or Escape) closes it.
- **One column**: dashboard boxes two by two, warning lights stacked, cards full width.
- **Wide tables scroll sideways inside their own box** (claims list, policy register, league table) instead of squeezing.
- **Pop-ups, toasts and the map panel** fit the phone: pop-ups sit at the bottom like a phone sheet, the map panel opens full width.
- **The game page carries a short description** (a `claude:search` line) for when it is published as a private Claude link.
- **New tool:** `node tools/phone-check.js [folder]` opens every screen as a Pixel 7 and an iPhone 13 would (3 saved games, 20 screens each) and reports anything wider than the screen. The smoke test plays a month from a phone and checks the menu. The accessibility check also runs at phone size, with the menu open.

**Bugs caught:**
- **An invisible shade blocked the time buttons** after choosing a screen from the phone menu: the menu closed, but the darkened layer behind it stayed. The new phone smoke step found it; the shade now follows the menu on every redraw.
- **Cards stopped 45 pixels short of the right edge**: room kept for the map tab, which phones don't show. Found in the phone screenshots.
- **The ☰ icon was grey on dark blue**, nearly invisible. Now white.

**Balance (unchanged, no game numbers touched):** 200 × 20 years: 2.5% bust, median combined ratio 91.1%, level 50 at year 9.0, level 100 at 18.5, 422 ms a game. 100 × 40 years: 1% bust, median combined ratio 90.1%, level 200 at year 38.0. Hold and reckless styles: 100% bust.

## Iteration 31: you can't lose your game by accident (tag `iter-31`)

**Problem:** the owner asked whether the game autosaves, and suggested showing when progress was last saved. It saved only at the end of each quarter, showed nothing on the main screen, and said nothing if saving failed. There was also no way to take back a month, and big purchases happened on a single click.

**What changed:**
- **The game now saves after every month**, and also when the tab is closed or the phone switches to another app. This "latest save" is overwritten each time; the copies of the last 8 quarters stay as backups. If the browser's storage is full, old quarterly copies make room for the latest save.
- **A "✓ Saved" note in the top bar**, with the time it was saved. If the browser refuses to save (full storage, private browsing), it turns amber: "⚠ Not saved – download a backup". Either way, clicking it opens Save & load.
- **"Continue" on the start screen says when the game was saved**, for example "Continue (Mar 2035, saved today 9:41)".
- **Undo last month.** An "↶ Undo" button (or the U key) after Next month or Next quarter takes the game back to before you pressed it, once. The dice are put back too, so playing the same month again with the same choices gives the same result: Undo fixes decisions, not luck. Undo is not offered after a game over.
- **A double-check before big, permanent spends:** buying a licence, opening a branch office, ordering an IT system. The check shows:
  - the cost, and its share of your cash;
  - cash and capital afterwards;
  - for a branch, the monthly rent and the extra capital the regulator will want;
  - a warning if the spend uses more than half your cash.
  "Not now" has the focus, so pressing Enter by mistake spends nothing.
- **Tools:** the smoke test checks the saved note, the monthly save, that undo restores the month exactly, that replaying gives the same result, and that "Not now" spends nothing. The accessibility check covers the double-check box.
- **No game numbers changed.** The save format is unchanged (version 11); the latest save is one extra copy in browser storage.

**Bugs caught:**
- **The top bar overflowed at laptop width.** The new note and button squeezed the company name onto three lines. Now the note is one compact line plus the time, and the "General insurer, Johor Bahru" line hides below 1400 pixels.
- **The first wording of the double-check was wrong:** it said a licence "cannot be undone once you play on", but Undo can take back the month in which it was bought. It now says what is really permanent ("A licence cannot be sold back").
- **Old smoke steps bought licences and opened branches with one click.** They now press "Yes" in the double-check.

## Iteration 30: colour and less text (tag `iter-30`)

**Problem:** many screens still opened with long paragraphs, the 27 products all looked alike, and the people bringing decisions were two grey letters in a circle.

**What changed:**
- **Each product family has its own colour and icon**, the same colours as the map pins: Motor blue (a car), People and health green (a person), Home and property orange (a house), Business purple (a briefcase), Agriculture brown (a leaf), Industry and logistics grey (a factory), Liability and financial red (scales), Takaful teal (a shield). They appear on the Pricing desk (family rows, a coloured edge on each product button, the product's heading) and on every Licences card.
- **Cartoon faces on decision cards**, in the comic style: each person (claims manager, head of sales, compliance officer, the Shariah committee...) always has the same face, with a clue to their job (a clipboard, a red tie, a tick badge, a white cap). All 19 kinds of card now name who is asking.
- **Long text shortened to its first sentence, with "more"** to open the rest:
  - every screen's introduction under its title;
  - the Pricing desk's rule of thumb;
  - each product's description on the Licences screen.
  The decision cards keep their full text, because the player needs all of it to choose well.
- **Drawings in empty spaces** instead of a grey line: a coffee cup when there are no claims yet (Johor map, map panel), an envelope for an empty Inbox, a newspaper for empty clippings.
- **Before and after pictures** of five screens are in `screenshots/batch-f-before-after/`.
- **No game numbers changed** (save version stays 11).
- **Speed note:** a 20-year game measured 520–550 ms today, against about 455 ms in iteration 27. The game-rules code is exactly the same as then (checked with git), so this is the test machine running slower, not the game. It is above the 500 ms target on this machine; worth re-measuring on another day.

**Bugs caught:**
- **Two family colours were too pale for white writing.** Filling the chosen product button with its family colour left white text on orange (2.9 : 1) and green (3.5 : 1), below the 4.5 : 1 that small text needs. Caught by checking the colours before the accessibility run. The chosen button keeps the dark blue and shows its family as a coloured edge instead; the family names stay dark, with the colour in the icon.
- **"More" could have cut through bold text.** A first sentence ending inside `<b>...</b>` would break the page. The helper now leaves the text whole when the first sentence has an unclosed tag.

## Iteration 29: breaking news and good news, in comics (tag `iter-29`)

**Problem:** shocks arrived as a plain box of text, good moments (overtaking a rival, a new office) passed by as one line in the ticker, and the news ticker was words only. The owner chose bright, flat comic pictures for the news.

**What changed:**
- **26 comic pictures**, drawn in code in the flat comic style the owner picked (thick outlines, comic-book dots, speech bubbles, sound words): one for each of the 16 shocks, the three claim-cost jumps, soft and hard markets, overtaking a rival, a takaful surplus, a new office, and a good and a bad year. Each picture has a description in words for screen readers.
- **Front page pop-up.** A big shock now opens as a newspaper front page: a red **BREAKING NEWS** ribbon, the cartoon, the headline, then a **What it means for you** box (which products get more claims, for how long, which districts the flood reached). **See it on the map** closes it and slides in the Johor map with the flood filling in.
- **Good news** gets the same front page in green: overtaking a rival in the league table, sharing a takaful surplus, moving to a bigger office. A claim-cost jump that hits your products also gets a front page, with advice to reprice.
- **One front page a month at most.** The biggest story wins (bad news first); the rest appear as a small **News flash** card in the corner, with a thumbnail, which closes itself after 9 seconds. Smaller shocks (repair cost spike, dengue, port storm, haze, dry spell, farm disease) and market mood changes are flashes too.
- **A setting** under the menu: "Breaking news pop-ups": Big events (the default), All news (every shock gets a front page) or No pop-ups (the news stays in the ticker).
- **Pictures everywhere news appears:**
  - a small cartoon beside each big story in the news ticker;
  - a **News clippings** tab in the Inbox with the cartoons of recent big stories;
  - a newspaper strip at the top of the annual report ("The Tebrau Tribune", a made-up paper) with a sunny or stormy cartoon;
  - a "While you were away" front page in the autopilot (fast-forward) report.
- **Tools:** the smoke test plays a flood, uses "See it on the map", switches the setting off and on and checks a news flash and the clippings; the accessibility check covers the good-news page, a flash card and the clippings.
- **No game numbers changed.** All of this reads the game after a month is played; the engine and saves are untouched (save version stays 11).

**Bugs caught:**
- **Every pop-up crashed after the good-news change.** The sound for a pop-up was chosen with a line that read the story of every pop-up, and most have none. The accessibility check found it at once (a JavaScript error on the first pop-up); it now checks that a story exists.
- **Text overflowed six speech bubbles and price tags** ("CHECK FOR STANDING WATER!", "HOSPITAL BILLS"). Found on a contact sheet of all 26 pictures; the bubbles and tags are wider now.
- **A flood showed twice in the clippings,** once for the headline and once for the "Worst hit" line. Only the headline is kept.
- **Events started from the developer menu do not open a pop-up,** because the engine only reports events it rolled itself. This was already so before; the tests now feed the event to the news code directly.

## Iteration 28: the Johor map slides in from the right (tag `iter-28`)

**Problem:** the owner found the game "still very corporate-y with blocks of text". The map, the most visual part, was hidden on its own screen, so most of the time the player saw only numbers.

**What changed:**
- **A "Johor map" tab on the right edge of every screen.** Click it, or press **M**, and a map panel slides in from the right: "Johor from above". **Escape** or the ✕ closes it. The game remembers whether you left it open.
- **It looks like a view from a plane, not a chart:** forest-green districts with a hilly texture, a deep-blue sea, cream roads, white names and slowly drifting clouds. It is all drawn in code (no photos or map tiles), so the game still runs offline from the file.
- **It comes alive each month:**
  - floodwater fills the districts a flood has reached, one after another, with a line in words naming them;
  - this month's claims pop up as pins where they happened, and big claims send out a white ring;
  - underneath, the six biggest claims of the month slide in as a short feed ("Muar · Seawater got into cargo… · RM 842k"), with the number and total cost of all claims.
  The show plays once per month; clicking around the game does not replay it.
- **Click a district** in the panel to jump to the full Johor map screen with that district open. "Open the full map" does the same for the whole state. The panel hides on the Johor map screen itself, where the big map already is.
- **Accessible:** the tab and ✕ are real buttons that say whether the map is open; the closed panel is skipped by screen readers and the keyboard; pins keep their family shapes, so colour is never the only signal; with "reduce motion" switched on, nothing animates.
- **Tools:** the screenshots now include `mappanel` (the Dashboard with the panel open), the smoke test opens and closes the panel with the mouse and the keyboard, and the accessibility check also checks the open panel.
- **No game numbers changed.** The engine and saves are untouched (save version stays 11).

**Bugs caught:**
- **The new green look lost to the old map colours.** The full map's "open district" colour rule was more specific than the panel's, so open districts stayed pale beige. Found on the first screenshot; the panel's rules now name both map classes.
- **The accessibility check failed on faint text.** It looked at the feed while its lines were still fading in. The check now waits for the live show to finish (the finished text passes).

## Iteration 27: more luck, and final polish (tag `iter-27`)

**Problem:** once a player found good prices, every year looked much like the last. The owner asked for more randomness, built from the three factors that matter most in real insurance: the market's price cycle, sudden jumps in claim costs, and good and bad years for each product.

**What changed:**
- **The market's mood.** Each January the market may turn *soft* (rivals cut prices to about 5% below normal, so you win fewer new customers at the same price) or *hard* (everyone charges about 7% more, often after a flood year). Market prices move a point a month towards the new level. A mood usually lasts two or three years, and the news says when it changes.
- **Claim cost jumps.** From year 6, about one year in seven brings a permanent jump in one kind of claim:
  - imported car parts (+5–12%) for the motor products and takaful car;
  - hospital charges (+6–14%) for medical card, personal accident and travel;
  - building materials (+5–10%) for home, takaful home, warehouse, industrial all risks, engineering and plant & machinery.
  Rivals' prices follow over the next 12 months, so the company that reprices at once loses least.
- **Good and bad years.** Each January every product gets a hidden luck factor for the year: claims come 13% less to 15% more often than usual. The annual report then says which products were lucky.
- **Where the player sees it:**
  - a "The market" note on the Pricing desk (the mood, and any jump that hit this product in the last year);
  - a "Luck this year" box in the annual report;
  - news lines;
  - Glossary entries for claims inflation and good and bad years, and a longer "Hard and soft market" entry;
  - a slightly wider "A real year" range on the Pricing desk.
- **The autopilot reads the news:** after a claim cost jump it raises that product's price by the same amount at its next review, as the Pricing desk note tells a player to.
- **Final polish:**
  - The README counts 27 products, lists the takaful licences in the level table, and has a section on the new luck.
  - The simulator has `--luck off|mood|jumps|years` to compare.
  - A 20-year game is faster (about 455 ms instead of about 500), from leaner loops over open claims.
- **Saves:** version 11 (fixture `save-v10-level50.json`). Old games carry on in a normal market; their first luck is drawn the next January.

**Bugs caught:**
- **Claim cost jumps nearly tripled the bust rate.** With all luck on, 2.5% of 2,000 test games went bust instead of 0.9%. Switching each kind of luck on alone showed the jumps were the cause (3.3–4.5% bust on their own; the other two about 1%). There were three reasons:
  - rival prices never caught up after a jump, so the whole market slowly became less profitable;
  - a jump also raised claims already open, taking a big bite of a young company's capital at once;
  - jumps could hit a company in its fragile years 3–5.
  Now rivals follow within a year, only new claims cost more (the court-ruling shock still teaches rising open claims), and jumps start in year 6. Bust is back to 1.3% (16 of 1,200 games).
- **Hard markets came twice as often as soft ones,** because almost every year has a flood somewhere and each flood made a hard market much more likely. The extra chance after a flood year is cut from 25% to 8%; the moods are now about equally common.
- **The year-end luck note listed seven products in one long sentence.** Seen in the annual report screenshot. It now names the four biggest swings and says how many more.
- **"Missed: solvency of at least 230% (ended at 230%)".** The board goal check was right (the real figure was 229.6%), but the display rounded it up. Found in the same screenshot. Solvency, growth and satisfaction now round down in the board's verdict, so a miss never reads as the target.
- **A slow bug check from iteration 25:** every month, the takaful check walked through every open claim with a slow lookup, even in games with no takaful. It now skips the scan until a takaful product is licensed.

## Iteration 26: takaful home, the Shariah committee and learning (tag `iter-26`)

**Problem:** takaful had one product and no Shariah side. In real takaful the Shariah committee's rulings shape what the operator may do, and a beginner had nowhere to read what takaful words mean.

**What changed:**
- **Takaful home (houseowner / fire)**, the second takaful product. It needs Takaful car first and level 62, and costs RM 0.8m. It has its own market of 45 new customers a month. Floods hit it like Home & fire, so the fund's surplus now really depends on the monsoon.
- **Three Shariah committee decision cards:**
  - *Shares that are no longer allowed:* sell a non-compliant holding at a small loss to the fund, or keep it for a while and risk a newspaper story (new takaful customers −12% for a year).
  - *A charge for late contributions?* The committee rules any charge must go to charity. Giving it away improves renewals a little; keeping it backfires.
  - *A gift (hibah) from the fund after a flood:* about 1% of a year's contributions goes to families whose loss was not covered. It means a smaller surplus but +10% new takaful customers for a year.
- **A takaful card on the Dashboard:** the fund now, the surplus to share, any qard, and the fee and share settings.
- **Learning:** licence texts for both takaful products, and Glossary entries for the Shariah committee and sukuk.
- **Saves:** still version 10 (no new saved fields); a version 10 fixture (`save-v10-level100.json`) was added so later changes are tested against it.

**Bugs caught:**
- **The Takaful car licence card had no explanation.** Every product has a short "what is this cover" text, and takaful car's was missing from iteration 25. Found while looking at the Licences screenshot; both takaful products now have one.
- **The same Shariah card kept coming back.** In a 13-year test the "shares" card appeared 6 times. Found by counting cards in a simulated game. The shares card now waits 5 years before it can return, and the late-charge card 10 years.

## Iteration 25: the takaful fund (tag `iter-25`)

**Problem:** takaful (Islamic insurance) works differently from everything else in the game. The customers' money belongs to them, in a fund the company only looks after. The game had no way to keep two pots of money apart.

**What changed:**
- **The participants' risk fund**, kept apart from the company's money. Each takaful contribution splits in two: the **wakalah fee** is the company's income (and pays the agents' commission), and the rest goes into the fund.
- **The fund pays** its claims and its retakaful, and **earns** a return from sukuk and Shariah-approved shares.
- **Qard:** if the fund holds less than it owes claimants, the company must lend it the difference with no interest. It is repaid only from later surpluses.
- **December surplus:** the fund keeps a cushion (10% of a year's contributions), repays any qard, then shares the rest: 50%, 70% or 90% back to the customers (the player chooses) and the rest to the company. A refund brings up to 15% more new takaful customers and slightly better renewals for a year.
- **Three levers:**
  - the wakalah fee, 15–35% (once a year);
  - the customers' share of a surplus (once a year);
  - retakaful: none, standard or strong (any time).
- **Takaful car** is the first takaful product, so the fund has something to run. It opens in **2037 (year 11 of play) for a company at level 50 or above**, as the owner asked. It is a market of its own and does not take customers from Car.
- **A Takaful screen** (in the menu after Partners), with a step-by-step "RM 100" explanation, the fund's numbers, the levers and a year-by-year table.
- **Reports and checks:**
  - the annual report gets a takaful line, and the P&L shows the fees and the fund's money moving to or from the company;
  - new bug checks: the fund never holds less than it owes, its reserves match its claims, and the qard is never negative;
  - the money check now includes the takaful flows.
- **Also:**
  - pricing for takaful products says "contribution";
  - the map gets a pentagon pin for takaful;
  - the Glossary gets takaful, wakalah fee, qard, retakaful and surplus sharing;
  - the company holds 5% of a year's contributions as extra capital, to stand behind a qard.
- **Saves:** version 10 (fixture `save-v9-level50.json`). **Tests:** a replay test for the takaful levers, and a click-through step for the Takaful screen.

**Bugs caught:**
- **The fund never had a surplus to share.** In the first test, 14 years of takaful car left the fund just above what it owed. Every spare ringgit went into the cushion and the growing claims, so the "share with customers" lever did nothing. Found by printing each year's fund. Takaful car is now priced a little above conventional car (a 62% market loss ratio instead of 67%), as takaful usually is, and the cushion is 10% instead of 15%. The fund now shares a surplus in about 3 years out of 4.
- **Levels came a year early again.** Level 200 arrived at year 37.0 because of the points for a surplus year. Those points are cut from 10 to 4. The final check comes after iteration 27.

## Iteration 24: rivals, the board and your office (tag `iter-24`)

**Problem:** the company grew alone in an empty market. Nobody competed with it, nobody set it targets, and getting bigger changed nothing you could see. This was the "more lively" part of Batch D.

**What changed:**
- **Four rival insurers** (all made up): Seri Mahkota General, Tanjung Assurance, Permata Selatan Insurance and Delima Insurance Berhad.
  - They start 3 to 15 times your size and grow every year, fast at first and slower later.
  - Each January a rival may cut its prices (more likely if you took market share from it last year) or raise them after a loss. Cuts take a few of your new customers; rises send a few your way (at most ±5%).
  - Their yearly results have luck in them, and a flood year hurts them too.
  - A rival losing money is the one that offers to sell you its customers; co-insurance deals are led by the rivals.
  - News: price moves, losses, and "you overtake …" when you pass one.
- **Johor league table** on the Dashboard: rank, market share and last year's combined ratio for everyone, what each rival is doing with its prices, and how far you moved this year. The annual report says where you finished.
- **Board goals.** Each December the board writes (in the Inbox) with three goals for next year:
  - always a combined ratio target;
  - plus two of growth, satisfaction, solvency, a new district, a new product or a higher league place.
  - Targets fit the company's size.
  - A Dashboard card shows each goal's progress with *On track*, *Close* or *Behind* (words and colour).
  - In the annual report, the board's verdict gives 8–12 points per goal met. Meeting all of them lifts the year grade one step.
  - A quarterly news line: "Board meeting: two of three goals on track".
- **Your office:** a Dashboard card with a building that grows from a shophouse to a landmark tower as office upgrades arrive (levels 10, 70, 110, 176). Each stage brings 1% more new customers.
- **Level pace:** every level needs 6% more points, because the board's points would otherwise bring levels about a year early.
- **Glossary:** market share and board goals.
- **Saves:** version 9. Older saves get rivals sized to where normal growth puts them by now; a save made in January gets this year's goals, any other gets next year's in December. New fixture `save-v8-level100.json`.
- **Tests:** a replay test across a December (rivals' price moves and the board's goals must replay exactly), and a click-through step that checks the league table, the goals and the board's verdict in the annual report.

**Bugs caught:**
- **Goals were missing for a whole January.** The board set its goals when January was played, so a game (or preset) at the start of January showed an empty card. Found in a screenshot. The board now writes at the end of December.
- **The league table spilled over its card.** The full company name ("Tebrau General Insurance Berhad (you)") pushed the numbers out of view. Found in a screenshot. Names are shortened, and each rival's price move sits under its name.
- **Unfair goals.** A company at 96% solvency was asked to end the year at 160%; the satisfaction goal (today's level + 2) was met in only 1 year in 4; a league-place goal showed *Behind* on 1 January. Found in a test run and the simulator. The solvency goal is now "get back to 150%", the satisfaction goal is today's level (met about half the time), and the league goal shows *Close* in the first half of the year.
- **10% slower simulation.** The rival and office effects were worked out every time a price was checked (the bot checks thousands). Found by timing old and new code side by side: 519 vs 468 ms per game. They are now worked out once a month: 437 ms, with identical results.
- **Bust rate looked higher** (2% against 0% on the usual 200 games). Turning the new effects off did not remove it. Over 800 games the old code went bust in 0.75% and the new in 1.25%: the dice simply fall differently. No change made.

## Iteration 23: the Operations screen (tag `iter-23`)

**Problem:** iteration 22 put staff teams into the game's maths, but the player could not see or change them. Two of the owner's answers also landed here: show more of the randomness in the pricing preview, and credit the map data.

**What changed:**
- **A new Operations screen** (after the Claims desk in the menu):
  - The auto-staff switch.
  - A card for each team: headcount, people on their way, last month's workload bar (green, amber when stretched, red when overloaded, with the words too), salaries, and the recommended size.
  - With auto-staff off: buttons to add 1 or 5 people, remove 1, or jump to the recommended size.
- **"Why the claims team matters":** the chain from claims arriving, to a queue, to satisfaction, to renewals, with this month's numbers and a 2-year chart of claims work against what the team can handle.
- **IT systems:** a table with each system's cost, set-up time and status, and a button for the next one.
- **Dashboard:**
  - A banner "Customers turned away" when the sales team is full.
  - The claims desk light now talks about work, not just number of claims.
- **Pricing desk: a likely range for a real year.**
  - The big loss-ratio number stays as the calm-year average.
  - A striped band on the bar and a line "A real year: likely 58–83%" add seasons, shocks and chance.
  - Small groups with few claims get a wider range and a note that they swing a lot.
- **Map data credit** on the map screen and at the bottom of the Glossary: Department of Statistics Malaysia (DOSM) open data, plus Natural Earth.
- **Glossary:** staff teams and economies of scale, plus a tip.

**Bugs caught:**
- **The first range was wrong most of the time.** Found by checking 628 customer-group years in 30 simulated careers: only 39% of real years landed inside it. It was set too low and too narrow. After refitting (seasons and shocks +20% on average, plus a spread every year has), 67% land inside, which is what "two years in three" promises.
- **The workload bar mixed two months.** It compared last month's claims with this month's bigger team. Found in a screenshot. It now compares like with like, and says what the team can handle now.

 staff teams in the engine (tag `iter-22`)

**Problem:** staff costs grew by themselves with the number of customers, and the claims desk grew by itself. The player had no say, so the chain from a claims queue to unhappy customers to lost renewals almost never mattered. Separately, the owner asked for reinsurance to cost less late in the game: it had reached 35–48% of premium.

**What changed** (all numbers ASSUMED):
- **Two staff teams, plus IT:**

  | Team | Salary a month (2027) | Each person handles | New hires start after |
  |---|---|---|---|
  | Claims handlers | RM 3,500 | 35 standard claims a month | 2 months |
  | Underwriters and sales | RM 4,500 | 300 standard new policies a month | 1 month |

  - A "standard" claim or policy is a car one. A factory fire claim counts as up to 6, and a big factory policy as up to 10.
  - Salaries rise 3% a year. Letting someone go costs a month's salary.
- **What the teams change:**
  - Too few claims handlers: a queue builds, payments slow down, and customers get unhappy. A queue now costs satisfaction faster.
  - Too few underwriters: some interested customers can't be served and go elsewhere. A stretched team also lets more fraudsters in, and a generous one catches more.
- **IT systems,** bought one at a time:

  | System | Cost | Time to set up |
  |---|---|---|
  | Online policy portal | RM 0.5m | 6 months |
  | Claims app with photo upload | RM 3m | 6 months |
  | Automated underwriting rules | RM 15m | 9 months |
  | A modern core system | RM 60m | 12 months |

  - Each one makes both teams 15% more productive and cuts admin cost per customer by 10%.
  - Upkeep is 5% of the cost a year.
- **Auto-staff is on by default.** It sizes both teams for you, with room to spare (claims 60%, sales 30%), and lets people go only when a team is clearly too big.
- To keep the early game as before, the core team and admin costs were lowered. Per-claim admin is now RM 20; the handlers' salaries replace the old RM 120.
- **Reinsurance costs less as you grow.** At each quarter-end, the amount you keep on each claim steps up with your capital, from RM 250k to at most RM 20m. Real insurers do this. The Reinsurance screen explains it.

  | Period | Reinsurance cost, before | After |
  |---|---|---|
  | Years 11–20 | about 27% of premium | about 22% |
  | Years 31–40 | about 45% | about 12% |

- Save version 8 (old games start with auto-staff on and right-sized teams). A version 7 save was added to the test saves. Team changes, the auto-staff switch and IT purchases go into the replay journal.
- The simulator has `--staff auto|lean|generous` and `--it no`.
- This iteration has no new screen; the Operations screen comes in iteration 23.

**Bugs caught:**
- **The first version made the game harder for everyone.** Found with the simulator, 200 games. Bust rose to 4.5%, all around year 6, because early staff costs went up by about 2.5 points of premium. The core team and admin costs were lowered until early costs matched the old game.
- **Running the teams too thin paid off.** A claims queue barely upset customers, so a lean bot beat auto-staff. A queue now costs more satisfaction. A lean company saves a little money but grows more slowly: 57 of 100 games reach level 100, against 76.
- **The first reinsurance change went too far.** Late-game cost fell to 3% of premium. It is now gentler.
- One of my replay tests changed staff at a quarter's edge, where the replay can't see it. It now changes staff mid-quarter.

 partnerships (tag `iter-21`)

**Problem:** the company did all its business alone. Real insurers share very big risks, sell through banks and car dealers, pay into the industry motor pool, and sometimes buy customers from a struggling rival. The handover asks for all four, kept simple.

**What changed** (all numbers ASSUMED, all names fictional):
- **Co-insurance offers.** Once you hold marine cargo, plantation, engineering or industrial all risks, a decision card sometimes offers a share of a very big risk (for example "a Pasir Gudang chemical plant wants RM 1.2bn of cover").
  - Lead: 30% of the risk, plus a fee of 5% of the other insurers' premium.
  - Follow: 12% on the leader's terms.
  - Or pass.
  - A deal lasts 12 months, at most 4 at a time. The price assumes a 62% loss ratio, but each risk is secretly a bit better or worse.
- **Shared risks list** on the new Partners screen: the risk, your role and share, your cover, your premium and its claims so far. Shared claims show on the Claims desk with a "shared" label. They are kept out of the Pricing desk's figures, because they are not your own customers.
- **Sales partners:**

  | Partner | Sells | Opens at | New customers | Extra commission on its own sales |
  |---|---|---|---|---|
  | Kereta Jaya dealer group | Car | level 25 | +40% | 8 points |
  | Bank Selatan Makmur | Home & fire, personal accident | level 44 | +40% | 10 points |
  | PasarPolisi.my | Travel | level 50 | +50% | 10 points |

  - You sign or end each agreement once a quarter.
  - About every three years a partner asks for 3 more points (twice at most). Agree, or refuse and risk an even chance that it leaves.
- **Motor pool:** every December, a levy of 0.5% of your yearly motor premium. In about one year in eight, the pool also charges a share of its loss (1.5%). Each comes with an inbox note.
- **Buying customers:** from level 40, about once in 10 years, a fictional insurer short of capital offers its car, motorcycle, home, accident, travel or medical customers. That is 15–30% of your own number, for 20% of a year's premium. They arrive at 95% of the market price and renew with you in their own month.
- **Glossary:** co-insurance, sales partner, motor pool, plus two tips.
- Save version 7. A version 6 save was added to the test saves. Signing and ending agreements go into the replay journal; offers and answers replay like other decision cards.

**Bugs caught:**
- **The partners made the company poorer.** Found by comparing 100 games with and without the dealer group. At first the extra commission was charged on every car customer, not only on those the dealers sold, so a partner always lost money. Now it is charged on the partner's share of customers (in time, about 29% of the product's customers).
- **Partner deals came too early.** At level 15 the dealer group brought more cars than a small claims team could handle. The bust rate went from 0% to 1.5%, and inspection warnings more than doubled. It now opens at level 25: 0.5% bust, and warnings are back to normal.
- **The offer card said "RM 1200m".** It now says "RM 1.2bn". Found in the screenshot.
- The UI test for the regulator warning relied on the level-50 preset being healthy. The rebuilt preset has thin solvency, which shows a more urgent banner first. The test now gives that company enough cash.
- **The rebuilt level-50 preset was in a solvency breach (92%)**, which made a poor example save. Found in the screenshots. The preset builder now skips seeds that end with solvency below 150%.

 audits and inspections (tag `iter-20`)

**Problem:** reserves (money set aside for claims you owe but have not paid) were always the honest best estimate, and the regulator only wrote letters about solvency. The handover asks for a choice about how carefully to reserve, a yearly audit, and inspections that can find problems and fine the company.

**What changed:**
- **A new "Audit & regulator" screen** with one choice, reserve strength (all numbers ASSUMED). It can change once a quarter.

  | Strength | Reserves held | Effect |
  |---|---|---|
  | Cautious | 110% of the best estimate | Lower profit now; the extra comes back as claims settle |
  | Normal | 100% | The default |
  | Optimistic | 88% | Higher profit and capital now; the auditor may object |

- **A yearly audit every December.** On Optimistic, the chance the auditor objects is 30% in the first year, plus 20% for each further year (up to 95%). An objection sets reserves back to Normal, charges the top-up to the year's results, costs 40 Company Points, and makes an inspection more likely. The year-end report says whether the audit was clean.
- **Regulator inspections** from the fourth year, at most once every two years. About once in 14 years on average; more often when solvency is thin, customers are unhappy, the claims queue is long, or the auditor recently objected. Inspectors look at three things:
  - reserves on Optimistic;
  - claims handling (satisfaction below 65, or a queue above 30% of a month's capacity);
  - pricing (any customer group below 85% of the market price).
- **A first finding brings a warning** with a 6-month deadline (−15 points), a letter, and a decision card for the first finding. A finding still open at the deadline, or found again within 3 years, brings a fine of 1% of a year's premium (at least RM 100,000, −40 points). A clean inspection gives +10 points.
- **Dashboard:** an open warning shows in the banner with its deadline and the likely fine.
- **Glossary:** reserve strength, reserve release, external audit and regulator inspection, plus two tips.
- Save version 6 (old games start on Normal). A version 5 save was added to the test saves. The strength change goes into the replay journal.

**Bugs caught:** none in the game. The replay test first changed the strength in the quarter before the one it replayed, so it would have passed even if the replay were wrong. It now changes the strength inside the replayed quarter.

## Iteration 19: investments (tag `iter-19`)

**Problem:** customers pay premiums upfront and claims are paid months or years later. Real insurers invest that waiting money (the "float"), but in the game it earned nothing. The handover asks for one simple, random choice, with a catch for being bold.

**What changed:**
- **A new Investments screen with one choice: the style** (all numbers ASSUMED). The style can change once a quarter.

  | Style | Average return a year | Typical year | In a market crash | Extra capital the regulator wants |
  |---|---|---|---|---|
  | Safe (deposits, government bonds) | 3% | 2% to 4% | hardly affected | none |
  | Balanced (adds company bonds, some shares) | 5% | -1% to 11% | loses about 8% | 4% of the money invested |
  | Bold (mostly shares) | 7% | -7% to 21% | loses about 22% | 10% of the money invested |

  - New games start on Safe. Balanced and Bold open at level 25, a new level reward.
- **A rare new shock: market crash** (about once in 25 years). It can happen in the same year as a flood.
- **Kept apart from the insurance result:**
  - investment income is its own line in the monthly, quarterly and yearly figures;
  - the combined ratio, year grades and Company Points still count only the insurance result.

  The report explains it when investments turn an insurance loss into an overall profit.
- **Dashboard card:** your style, this year's return, and the extra capital it needs.
- **Glossary:** "Float" and "Investment style", plus two tips.
- Save version 5 (old games start on Safe). A version 4 save was added to the test saves. The style change goes into the replay journal.

**Bugs caught:**
- **Bold ended with less money than Safe**, against the brief. Found by comparing the three styles over 200 games each. Its capital requirement (15% of the money invested) held back licence buying. Cut to 10% (Balanced 6% to 4%); Bold now ends with the most money on average.
- **The simulator showed a misleading return:** the median mixed in the early years before level 25, when every company is on Safe. It now shows the average too.
- **The UI test got stuck on the rebuilt near-bankrupt save,** which now opens with a decision card waiting. The test answers any open card first.
- "Over the last 0 months it earned RM 0" on a new game. Now it says when the first return arrives.

**Balance** (sensible bot, 200 games × 20 years, each style):

| Style | Bust | Median combined ratio | Average final capital | Average yearly return |
|---|---|---|---|---|
| Safe | 1.5% | 90.1% | RM 366m | 3.0% |
| Balanced (the bot's choice) | 2.0% | 90.3% | RM 387m | 4.2% |
| Bold | 3.0% | 90.4% | RM 402m | 5.4% |

- Investment income is about 2–3% of premium, so pricing is still the main lever.
- The worst single year for Bold was -58%: a crash on top of a bad year.
- 100 games × 40 years (Balanced): 2% bust; median combined ratio 89.7%; level 200 at year 38 in 95 games. Median final capital about RM 10 billion (RM 5.4 billion without investments): investment income compounds over 40 years.
- 20-year game: about 360 ms. The "hold" and "reckless" bots still go bust in every game.

**Scores (clarity / professional / easy / fun):**
| Screen | Before | After |
|---|---|---|
| Investments (new) | – | 8 / 8 / 8 / 7 |
| Dashboard (investment card) | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 |
| Management report (investment column) | 8 / 8 / 8 / 7 | 8 / 8 / 8 / 8 |

**Checks:**
- Presets rebuilt.
- Simulator: no bug flags.
- All saves (versions 1–5) load and play.
- Replay exact, including a style change.
- UI smoke test passes, with a new investments step.
- 156 screenshots with no JavaScript errors.
- axe: 0 problems.

## Iteration 18: balance and readability with 25 products (tag `iter-18`)

**Problem:** after iteration 17 the late game was far too easy. Over 40 years the median combined ratio was 66.6% and the company ended with RM 28 billion. With 25 products, the Pricing desk had 25 tabs in one block, and the Dashboard, report and map were crowded.

**What changed:**
- **Reinsurance is priced on what it covers.** Before, it cost a flat 3.5% or 6.5% of premium. Late in the game, with factories and liability on the books, the reinsurer was paying back about 43% of premium. Now:
  - cover for single big claims costs what the reinsurer expects to pay back on *your* products, plus 10% (ASSUMED). A motorcycle book is cheap to reinsure; a factory book is expensive;
  - disaster cover is 1% (basic) or 2% (strong) of premium, and only this part rises after flood years.

  The Reinsurance screen shows the real yearly cost of each option today.
- **Level-up boosts no longer stack.** A new boost of the same kind replaces the old one.
- **Points needed re-fitted** to the new balance: level 100 at 4,600 points, 175 at 8,200 and 200 at 9,700.
- **Career ranks raised** (Legendary 6,100, Respected 5,000, Steady hand 3,500), because the autopilot alone was ending "Legendary" in most careers.
- **Grouped by product family:**
  - the Pricing desk shows one row of tabs per family;
  - with more than 12 products, the Dashboard and the report's loss-ratio chart show one line per family, with a "Show all 25 products" button;
  - the map legend's families are buttons that hide or show those pins.
- **Clearer words:**
  - the Pricing desk says real loss ratios usually run 10–30% above the preview, and why;
  - the report explains that reinsurance is part of the expense ratio;
  - new Glossary entry "Commission", and the "Reinsurance" entry explains the price.

**Bugs caught:**
- **Reinsurance was nearly free for big-claim products** (the cause of the late-game boom). Found by splitting the 40-year combined ratio into its parts: the loss ratio before reinsurance stayed at about 74% all career, but the reinsurer paid back far more than it charged.
- **The first fix sent every game bust by year 20.** The reinsurer's 30% margin and the price cycle (+17% on average, up to +40%) were both applied to the whole bill. The margin is now 10%, and the cycle applies only to disaster cover.
- **Boosts stacked:** on average 1.9 were active at once, adding 18% more customers by year 25. Now +9%.
- **The report's family names were cut off** ("Home and prop..."). Spotted on the screenshot; the label column is wider.

**Why the Pricing desk preview is low** (the open question from iteration 14), measured with car cover over 20 games:
- busy seasons (monsoon, Hari Raya) add about 10%;
- shocks (fraud rings, repair cost spikes, floods) add about 13%.

The preview is unchanged; the note now says so.

**Balance:**
- 200 games × 20 years: 1% bust; median combined ratio 91.0%; level 50 at 9.0 years, level 100 at 18.8; 283 ms per game.
- 100 games × 40 years: 0% bust; median combined ratio 90.1%; level 100 at 19.3 years; cyber (the last product) at 33.0 years; level 200 in 73 games, median 38.8 years. Median final capital RM 5.4 billion (was RM 28 billion); 2.2 s per game.
- Reinsurance is a real choice now. Over 40 games × 30 years: no cover means 2 busts, basic 1 and strong 1, with similar final capital.
- The "hold" and "reckless" bots still go bust in every game.

**Scores (clarity / professional / easy / fun):**
| Screen | Before | After |
|---|---|---|
| Pricing desk (25 products) | 6 / 7 / 5 / 7 | 8 / 8 / 7 / 7 |
| Dashboard (late game) | 7 / 8 / 7 / 8 | 8 / 8 / 8 / 8 |
| Management report | 7 / 8 / 7 / 7 | 8 / 8 / 8 / 7 |
| Map (late game) | 7 / 8 / 7 / 9 | 8 / 8 / 8 / 9 |
| Reinsurance | 7 / 8 / 7 / 6 | 8 / 8 / 7 / 8 (a real decision now) |

**Checks:**
- Presets rebuilt.
- Simulator: no bug flags.
- All saves (versions 1–4) load and play.
- Replay exact.
- Reserves check ok.
- UI smoke test passes (new steps for the family groups and the map filter).
- 144 screenshots with no JavaScript errors.
- axe: 0 problems.

## Iteration 17: a 200-level ladder (tag `iter-17`)

**Problem:** all 25 products arrived by level 12, so after about 15 years there was nothing left to unlock, and 14 products all sat on the same level. A 40-year career needs a longer ladder, and each level needs to feel like something.

**What changed:**
- **200 levels in 12 chapters** ("Opening the doors" … "Mastery"). The top bar shows "Level 50 of 200 · ch. 3".
- **Every level gives a reward.** Products, district permits, reinsurance and new decision cards are spread out. Every other level gives an office upgrade (every 10th level: claims handled 2% faster), a badge (every 5th) or a short boost (for example 8% more new customers for 6 months). All sizes ASSUMED.
- **New product levels:** motorcycle 6, third-party car 12, fleets 18, goods in transit 24, personal accident 30, warehouse 38, home 44, travel 50 … engineering 100 … cyber 175. Reinsurance from level 35, district permits from level 20. The full table is in the README.
- **Screens:** the level-up window names the chapter and lists what you got. The Dashboard has a "Next rewards" box with the next three. The Licences screen is in level order and has a "Your company" panel with your office and badges.
- **40-year career,** with the rank thresholds scaled up.
- **New time-machine saves:** start, level20, level50, level100, year35, nearbust.
- **Old saves:** version 4. An old level moves to the start of the matching chapter (old level 8 becomes level 151), with the offices and badges in between. A version 3 save was added to the test saves.

**Bugs caught:**
- **A 40-year game made 2.4 million customers and took over 20 seconds.** Found by timing the first 40-year simulation. Each level added 12% more new customers; that was fine for 12 levels but enormous for 200. Now 0.66% per level, about the same total as before.
- **Products arrived years late in the simulator.** The autopilot bought licences in the order of the settings file, not level order, and the capital needed for each licence still assumed the old pace. Fixed both; products now arrive close to their level.
- **Two tests assumed the old levels** (district permits at level 3, the district step of the click-through test). Updated to read the levels from the settings.

**Balance:**
- 200 games × 20 years: 0.5% bust; level 50 at 9.0 years, level 100 at 18.3; about 300 ms per game. Median combined ratio **81.6%, below the 88–96% target**.
- 100 games × 40 years: 1% bust; level 200 reached in 55 games (median 39.5 years); cyber, the last product, at 33.8 years. Median combined ratio 66.6%, and the company ends with a median RM 28 billion of capital. The late game is far too easy and the company far too big. That is the first job of iteration 18.
- A 40-year game takes about 2.2 seconds to simulate.

**Scores (clarity / professional / easy / fun):**
| Screen | Before | After |
|---|---|---|
| Top bar (level and chapter) | 8 / 8 / 8 / 7 | 8 / 8 / 8 / 8 |
| Level-up window | 8 / 8 / 8 / 8 | 8 / 8 / 7 / 9 (long when many levels come at once) |
| Dashboard (Next rewards) | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 9 |
| Licences (level order, Your company) | 8 / 8 / 7 / 8 | 8 / 8 / 8 / 8 |

**Checks:**
- Presets rebuilt.
- Simulator: no bug flags.
- All saves (versions 1–4) load and play.
- Replay exact.
- UI smoke test passes, with a new ladder step.
- Screenshots with no JavaScript errors.
- axe: 0 problems.

## Iteration 16: liability and financial (tag `iter-16`)

**Problem:** every claim in the game was reported within a few months of the accident. Real liability insurance is different: a shopper's fall or a doctor's mistake may only turn into a claim years later, so an insurer can't know this year's true profit for a long time. The game also had nothing new to price: every product had a reliable market price.

**What changed:**
- **Four products in a new Liability and financial family** (all numbers ASSUMED), at level 12 until the longer ladder (iteration 17):

  | Product | Average wait before a claim is reported | What it teaches |
  |---|---|---|
  | Public liability | 18 months | Injuries to the public, claimed late (long tail) |
  | Product liability | 24 months | Faulty goods, often from Muar's furniture exporters; rare huge claims |
  | Cyber | 2 months | Pricing without history: each career has its own true cyber risk (0.65–1.45 times what the market expects) |
  | Professional indemnity | 30 months | Mistakes by clinics, engineers, accountants and lawyers; the longest tail |
- **Two new shocks:**
  - a ransomware wave (cyber claims four times as often for three months);
  - a rare landmark court ruling that makes liability claims 10% dearer for good, *including the claims already open*. Reserves set earlier turn out too low ("reserve deterioration").
- **Map:** a liability pin (a crimson star) and claim stories ("A fake supplier email tricked a law firm in Johor Bahru into paying the wrong bank account").
- **Glossary:** "Liability insurance", "Reserve deterioration", "Pricing without history", and a licence tip for each product.
- **Smaller saves:** claims are now stored as compact rows. The level 12 preset went from 1.3 MB to 0.7 MB. The save version is now 3; version 1 and 2 saves still load (a version 2 save was added to the test saves).
- **New check, `tools/check-reserves.js`:** plays 30-year games with every product and compares the reserve for claims not yet reported with the claims that really were still unreported.

**Bugs caught:**
- **Cyber's hidden risk came out far too low in many games** (as low as 0.08 instead of at least 0.65). Found by printing the value for 30 games. A number in the calculation turned negative; it is now kept positive, and 200 games give 0.67–1.44.
- **Stories didn't match the business.** "Medical negligence" at a law firm, a "furniture collapse" at a snack maker. Spotted on the Claims desk screenshot. Each type of business now has its own causes.

**Long-tail check** (6 games × 30 years, every product open):

| Product | Reserve estimate ÷ real unreported claims | Final loss ratio, years 3–10 |
|---|---|---|
| Public liability | 1.10 | 72% |
| Product liability | 1.20 | 64% |
| Professional indemnity | 1.36 | 66% |
| Cyber | 1.00 | 63% |
| Workmen's comp (for comparison) | 0.96 | 71% |
| Engineering (for comparison) | 0.80 | 69% |

The reserves are a little cautious for the slowest products, which is safe. On the Pricing desk, a liability product looks more profitable early on than it finally is, because many of its claims haven't arrived yet. That is the lesson.

**Balance (sensible bot, 200 games × 20 years):**
- 0.5% went bust; median combined ratio 90.6%; about 300 ms per game.
- The liability products were bought in 119–135 games.
- The "hold" and "reckless" bots still go bust in every game.

**Scores (clarity / professional / easy / fun):**
| Screen | Before | After |
|---|---|---|
| Claims desk ("late" tags now matter) | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 |
| Licences (26 cards) | 8 / 8 / 7 / 8 | 8 / 8 / 7 / 8 |
| Pricing desk (25 tabs) | 6 / 7 / 6 / 7 | 6 / 7 / 5 / 7 |
| Map (seven pin shapes) | 8 / 8 / 8 / 9 | 8 / 8 / 8 / 9 |

**Checks:**
- Presets rebuilt.
- Simulator: no bug flags.
- All saves (versions 1, 2 and 3) load and play.
- Replay exact.
- UI smoke test passes.
- 144 screenshots with no JavaScript errors.
- Accessibility checker: 0 problems.
- Reserve check: all in range.

## Between batches: a real map of Johor

**Problem (raised by the owner after Batch A):** the hand-drawn state map was too simple. Its northern border bent inwards in a way the real border with Pahang does not.

**What changed:**
- **Real outlines.** The 10 districts now use the official boundaries from the Department of Statistics Malaysia's open data. Singapore, the Indonesian islands and the main roads come from Natural Earth (public domain). Both are simplified so the file stays small (36 KB). `tools/make-map.js` rebuilds `js/ui/geo.js` from the downloaded files.
- **Neighbours** (Melaka, Negeri Sembilan, Pahang, Singapore, Indonesia) and the main roads are drawn in their real places.
- **Claim pins** now sit at a spot inside their own district (picked from the claim number, so a claim never moves) instead of in a ring around the district's name. Pins are kept off the names.
- **Greater JB zoom:** the 14 areas sit at their rough real positions (longitude and latitude in `config.js`) on the real coastline, with the Straits of Johor, Singapore and the Causeway.

**Bug caught:** with pins spread across districts, one pin landed under a district name. The accessibility checker flagged the text as too faint against the green pin. Pins now stay clear of the names.

**Checks:** UI smoke test, save tests, replay and accessibility checker (0 problems) all pass. The game's numbers are unchanged; only the drawing moved.

## Iteration 15: industry and logistics (tag `iter-15`)

**Problem:** the game had no customers that are businesses losing money in ways a house or a car can't. Kulai and Senai are Johor's logistics parks, yet nothing in the game used them. There was also nothing that followed the economy: every claim depended on weather, roads or luck.

**What changed:**
- **Six products in a new Industry and logistics family** (all numbers ASSUMED), unlocked at level 12 until the longer ladder (iteration 17):

  | Product | What it teaches |
  |---|---|
  | Industrial all risks | Few, very large factory policies; rare, huge fires |
  | Business interruption | Lost income while a business is shut. Sold only alongside industrial all risks or warehouse cover, and claims *together with* them |
  | Warehouse and stock | Most warehouses sit in the Kulai logistics park: one fire can spread to neighbours |
  | Goods in transit | Frequent, small to medium claims on lorry loads; cross-border loads are riskier |
  | Plant and machinery | Cranes and excavators: rare collapses, common breakdowns |
  | Trade credit | Claims follow the economy, not the weather |
- **Linked claims:** each big industrial or warehouse claim (RM 50k or more) can bring a business interruption claim at the same customer, worth about 60% of it.
- **An economic cycle** (about 8 years from good to bad and back) and a rare **recession** (12 months; trade credit claims triple, fewer new business customers). The news says when the economy peaks and bottoms out.
- **A logistics park fire:** one fire reaches about 4% of your warehouse customers in Kulai at once.
- **Map:** an industry pin (a slate-grey hexagon) and claim stories for factories, warehouses, lorries, cranes and unpaid invoices ("A customer of a food wholesaler in Kulai went bust owing months of invoices").
- **Licences:** a "Sold alongside ..." line on the business interruption card.
- **Glossary:** "Business interruption", "Economic cycle", and a licence tip for each new product.

**Bugs caught:**
- **Business interruption paid out about twice its premium** (loss ratio 207%). Found by a script that plays 30 games with every product open and prints each product's loss ratio. The market price counted only the product's own claims, not the linked ones arriving with each big fire. The price (and the pricing desk's expected claims) now includes the linked claims, worked out from the property products' claim sizes. Its loss ratio is now 56%.

**Balance (sensible bot, 200 games):**
| | 20 years | 25 years |
|---|---|---|
| Went bust | 0.5% | 0.5% |
| Median yearly combined ratio | 90.6% | 86.4% |
| Industry products bought (of 200 games) | 140–169 | |
| Time per game | 250 ms | 590 ms |

- With every product open, long-run loss ratios at bot prices: industrial all risks 60%, business interruption 56%, warehouse 63%, goods in transit 65%, plant and machinery 57%, trade credit 50%.
- The "hold" and "reckless" bots still go bust in every game (100 of 100).

**Scores (clarity / professional / easy / fun):**
| Screen | Before | After |
|---|---|---|
| Johor map (six pin shapes now) | 8 / 8 / 8 / 9 | 8 / 8 / 8 / 9 |
| Licences (22 cards) | 8 / 8 / 8 / 8 | 8 / 8 / 7 / 8 |
| Pricing desk (21 product tabs) | 7 / 8 / 7 / 7 | 6 / 7 / 6 / 7 |
| Claims desk | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 |

The pricing desk now has too many product tabs; grouping them by family belongs with the longer ladder (iteration 17).

**Checks:**
- Presets rebuilt.
- Simulator: no bug flags.
- All saves load, play, and take every product and district.
- Replay exact.
- UI smoke test passes.
- 144 screenshots plus 4 of the industry products, with no JavaScript errors.
- Accessibility checker: 0 problems.

## Iteration 14: agriculture (tag `iter-14`)

**Problem:** the districts opened in iteration 13 had nothing of their own to sell. Pontian's pineapple farms, Kluang's estates and Mersing's fishing fleet were only flavour text. The game had no example of *correlated* risk (one cause hitting many customers at once) except floods.

**What changed:**
- **Four products in a new Agriculture family** (all numbers ASSUMED), each sold only where it belongs:

  | Product | Needs a branch in | What it teaches |
  |---|---|---|
  | Plantation cover (oil palm, rubber) | Kluang, Kota Tinggi or Segamat | Few, big policies; fire, flood and wind |
  | Smallholder crop cover | Pontian or Tangkak | One bad season hits every farmer at once (thin margins, as in real life) |
  | Livestock and fish farms | Kluang, Pontian or Muar | Disease spreads from farm to farm |
  | Fishing boats | Mersing or Pontian | Most claims come in the monsoon |

  All four unlock at level 12 until the longer ladder (iteration 17).
- **Three new shocks:**
  - a dry spell (crops, and plantation fires);
  - a farm disease outbreak;
  - an east-coast storm (boats).
  
  Floods also hit all four products, hardest where they sit in flood-prone districts.
- **Map:** an agriculture pin (a brown plus sign), and claim stories for estates, farms, ponds and boats ("A storm drove Ravi's trawler onto the rocks off Endau").
- **Licences:** a "Needs a branch in ..." line on the cards of these products.
- **Glossary:** "Correlated risk", and a licence tip for each new product.
- **Bot:** skips a product whose districts aren't open yet instead of waiting for it.

**Bugs caught:**
- **Unlocking a new product crashed in older saves.** Found while taking screenshots, by unlocking the new products in the level 12 preset ("Cannot set properties of undefined"). Saves made before a product existed had no entry for it. Any product missing from a save is now added on loading, unsold, which needs no save-version change. `tools/test-saves.js` now unlocks every product and opens every district in every saved game, so this can't come back unnoticed.
- **A clumsy story,** "A rubber estate's estate mill", spotted on the map screenshot. The plantation items were renamed.
- **The Pricing desk's "expected loss ratio" understates real claims by about 28%** (car, years 3–15). This is not new: version 1 measures the same (1.28 against 1.28). The preview leaves out seasons and shocks by design. **Question for the owner** below.

**Balance (sensible bot, 200 games):**
| | 20 years | 25 years |
|---|---|---|
| Went bust | 0.5% | 0.5% |
| Median yearly combined ratio | 90.6% | 86.4% |
| Agriculture bought (of 200 games) | 155–169 | 195–196 |

- With every product and district open, long-run loss ratios at bot prices are: plantation 66%, livestock 64%, fishing boats 65%, crop cover 75%. For comparison, car is 74%.
- The 25-year combined ratio (86%) is below the 88–96% target band. The company gets very large late in the game. This belongs to the 40-year balance pass in iteration 18.
- The "hold" and "reckless" bots still go bust in every game.
- About 230 ms per 20-year game.

**Scores (clarity / professional / easy / fun):**
| Screen | Before | After |
|---|---|---|
| Johor map | 8 / 8 / 8 / 9 | 8 / 8 / 8 / 9 |
| Licences | 8 / 8 / 8 / 7 | 8 / 8 / 8 / 8 |
| Pricing desk (15 product tabs in two rows) | 8 / 8 / 7 / 7 | 7 / 8 / 7 / 7 |
| Dashboard | 9 / 8 / 8 / 7 | 9 / 8 / 8 / 7 |

**Checks:**
- Presets rebuilt.
- Simulator: no bug flags.
- All saves load, play, and take every product and district.
- Replay exact.
- UI smoke test passes.
- 144 screenshots with no JavaScript errors.
- Accessibility checker: 0 problems.

## Iteration 13: the 10 districts of Johor (tag `iter-13`)

Version 2 begins (`HANDOVER_V2.md`, section 5.1).

**Problem:** every game, test run and screenshot played out in the same 14 areas of greater Johor Bahru. Customers were spread across them by fixed shares from day one and the player couldn't expand, so after about 10 years Johor Bahru alone stopped growing. Floods hit everyone the same way, so there was nothing to learn about spreading risk.

**What changed:**
- **Districts in the engine** (`js/engine/districts.js`):
  - all 10 districts, with Johor Bahru and Kulai open from the start;
  - each district has a market size, everyday claim risk, monsoon strength, flood chance and flood depth, an office fee, monthly rent, a minimum capital and extra required capital (all ASSUMED, in `js/config.js`).
- **District permits** at levels 3, 5, 7, 9, 10, 11, 11 and 12 (a stand-in until the 200-level ladder in iteration 17). Kota Tinggi can't be opened before level 11, or Segamat before level 12.
- **Customers:** each product keeps one small table of where its customers live. Newcomers come from the open districts; a game that never expands plays as before.
- **Floods** now reach some districts and not others. The news names the worst-hit districts, and the flood pop-up says what share of your customers live there.
- **Claims** outside greater JB carry their district. Claim stories use real town names as flavour (Labis, Desaru, Parit Raja and so on).
- **Map:** a new stylised drawing of the whole state is the main view. Each district shows as open, "Permit ready" or "From level N", with customers, claim pins, flood water and a flood-risk layer. Clicking a district shows its character, its numbers and what opening it needs, with an "Open" button. "Greater JB" zooms into the old 14-area map.
- **Licences:** a "Districts of Johor" table with status, flood risk, fee, extra capital and an Open button.
- **Pop-ups and other screens:**
  - a branch-opening pop-up, and a "district permit" card in the level-up pop-up;
  - a Dashboard reminder when a permit is waiting;
  - a "Whole district" filter on the Claims desk;
  - developer buttons to open any district.
- **Glossary:** "Spreading risk (diversification)" and "Accumulation (concentration of risk)", plus a tip when the first branch opens.
- **Saves:** save version 2. Version 1 saves load with Johor Bahru and Kulai open. A version 1 save from late in the game was added to `tests/fixtures/`.
- **Replay:** opening a district goes into the replay journal, and the replay test covers it.
- **Simulator:** shows when each district is opened, and `--no-districts` compares a company that never expands.

**Bugs caught:**
- **Busts rose from 0% to 2.5%** in the first balance run. Found by the simulator, and traced with a script that listed every bust game: all were small motor-only companies hit by early floods. Two causes:
  - the bot opened Pontian in year 1 with thin capital;
  - the first flood model let floods miss Johor Bahru but hit it 25% harder when they came, which made early years lumpier.
  
  Fixes: every flood now reaches JB at its old strength, and the bot opens a district only with capital to spare (1.2 times the minimum, solvency 200%). Busts went back to 0.5%.
- **The simulator slowed from 223 to 401 ms a game.** Found by its own timer, then a profiler. Bigger books meant more claims, and each claim record was built and then had empty fields deleted, which slows every later pass over the claims. Claims are now built in one go, and district maths is worked out once per month per product. Back to about 200 ms a game with identical results.
- **The Claims desk crashed** on a claim outside greater JB (it looked up a map area that doesn't exist). Found by the UI smoke test (a JavaScript error). It now shows the district name.
- **The smoke test** clicked map areas that pins now cover. It moves by keyboard instead, which is also a better check.

**Balance (sensible bot, 200 games x 20 years):**
| | Before (iteration 12) | Now |
|---|---|---|
| Went bust | 0% | 0.5% |
| Median yearly combined ratio | 91.5% | 90.6% |
| Median final capital | RM 270m | RM 525m |
| Level 12 reached | year 15 | year 15 |
| Time per 20-year game | 223 ms | about 200 ms |

- Never expanding (`--no-districts`): 1% bust, final capital RM 315m. Opening districts pays.
- **Which districts are risky** (200 games each, two districts opened free in year 4): two quiet districts (Kluang, Tangkak): 0.5% bust, capital RM 568m. Two flood-prone districts (Kota Tinggi, Segamat): **7% bust**, capital RM 392m.
- The "hold" and "reckless" bots still go bust in every game.
- The bot opens districts late: Pontian at about year 10, the last ones at about year 17. That is the bot being careful, not a limit on players.

**Scores (clarity / professional / easy / fun):**
| Screen | Before | After |
|---|---|---|
| Johor map | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 9 |
| Licences | 8 / 8 / 8 / 6 | 8 / 8 / 8 / 7 |
| Dashboard | 9 / 8 / 8 / 7 | 9 / 8 / 8 / 7 |
| Claims desk | 8 / 8 / 8 / 6 | 8 / 8 / 8 / 6 |
| Pop-ups (flood, level up, branch) | 8 / 8 / 9 / 8 | 8 / 8 / 9 / 8 |

**Known issues left:** a late-game save with all districts open is about 650 KB, because there are more open claims. Claim storage is to be made more compact in iteration 16.

**Checks:**
- Presets rebuilt.
- Simulator: no bug flags.
- All presets and both version 1 saves load and play.
- Replay exact (prices, decision card, district).
- UI smoke test passes, keyboard included.
- 144 screenshots with no JavaScript errors.
- Accessibility checker: 0 problems.

## Iteration 12: final polish (tag `iter-12`)

The handover's iteration 12: consistency, clutter, and a README covering how to play and the developer tools.

**Problems found:**
1. The Licences screen showed reinsurance as "Available" even when strong cover was already in use.
2. Dates in the developer menu's time-machine list wrapped onto two lines.
3. The README had grown section by section over 11 iterations: it didn't explain solvency, the level ladder, what the Dashboard's numbers are, or how to install the test tools.
4. SUMMARY.md only held the ideas list.
5. Two notes from iteration 11 overstated things (an example number in the changelog; chart lines in DECISIONS).

**What changed:**
- **Licences:** the reinsurance card says "In use", names the current cover and offers "Change cover".
- **Developer menu:** time-machine dates stay on one line.
- **README rewritten for a newcomer:**
  - starting the game, the goal and how you lose;
  - a first-year walkthrough;
  - a table of screens and a table of levels, products, fees and capital;
  - shocks, climate and the regulator;
  - accessibility and saving;
  - developer tools, with a table of preset IDs;
  - test commands with install steps, and the file map.
  
  A reader who hadn't seen the project read it and listed 20 places they would stumble (for example "solvency" used before it was explained, "competitors" never introduced, no install step for the browser tests). All were fixed.
- **SUMMARY.md:** what was built, what is assumed, where to find things, known limits, and the ideas not built (hiring staff, more products, rivals and other liveliness, takaful).
- Wording check across all screens: "customers" for counts and "policies" for the contracts are used consistently. No changes needed.

**Bugs caught:** the reinsurance status on the Licences card (above). No engine bugs.

**Final scores (clarity / professional / easy / fun):**
| Screen | Score |
|---|---|
| Dashboard | 9 / 8 / 8 / 7 |
| Pricing desk | 8 / 8 / 7 / 7 |
| Claims desk, Policy register | 8 / 8 / 8 / 6 |
| Johor map | 8 / 8 / 8 / 8 |
| Management report | 8 / 8 / 8 / 6 |
| Licences, Reinsurance | 8 / 8 / 8 / 6 |
| Inbox | 8 / 8 / 8 / 6 |
| Decision cards, reports, career page | 8 / 8 / 9 / 8 |

**Checks:**
- Simulator, 200 games x 20 years: 0% busts, median combined ratio 91.5%, 0 bug flags.
- Presets rebuilt; all saves load and play.
- Replay exact.
- UI smoke test passes, keyboard included.
- Accessibility checker: 0 problems on all screens and pop-ups.
- 144 screenshots (6 presets x 12 screens x 2 sizes) with no JavaScript errors.

## Iteration 11: accessibility and clarity (tag `iter-11`)

The handover's iteration 11: colours that work for colour-blind players, full keyboard use, readable fonts and plain-language labels.

**How it was tested:**
- A standard accessibility checker (axe-core, used only for testing and not shipped with the game) on all 12 screens and 5 kinds of pop-up, with the start, level 12 and near-bankruptcy saves;
- a sideways-overflow and font-size scan at 1024 and 1280 px;
- a new keyboard-only test in the UI smoke test.

**Problems found:**
1. **Contrast:** the "Next quarter" button (3.7:1), amber warning text (3.8:1), the orange NEWS label (3.9:1) and a chart label made faint by transparency (2.8:1) were all below the 4.5:1 minimum for readable text.
2. **Colour alone:** warning lights were green, amber or red dots with no other difference. Map claim pins differed only by colour (orange and green look alike to many colour-blind players).
3. **Keyboard:**
   - pop-ups didn't keep keyboard focus inside them, so Tab wandered to the page behind;
   - there was no "skip to content" link;
   - the focus outline was pale blue, hard to see on white.
4. **Screen readers:**
   - pop-ups had no name;
   - two tables had an empty header;
   - the map marked itself as a picture but contained clickable areas;
   - inbox year headings skipped a level;
   - the main area couldn't be scrolled with the keyboard.
5. **Small text:** 9 kinds of label were 10–11 px (badges, chips, small headings, calendar cells).
6. **Narrow screens:** the quarters table in the Management report scrolled sideways at 1024 px.
7. **Labels:** the top bar showed "4,175 CP" with no explanation.

**What changed:**
- Darker blue for "Next quarter", darker amber for warning text, darker orange for the NEWS label, solid text for chart labels. Every text colour now passes 4.5:1. The chart colours were already a standard colour-blind-safe set (Okabe–Ito) and are unchanged.
- **Warning lights have symbols:** ✓ fine, ! watch, ✕ act now, in the top bar, the warning strip and the cards. Screen readers hear "fine", "below comfort level" or "danger".
- **Map pins have shapes:** motor = circle, home and property = square, people and health = diamond, business = triangle. Same in the legend and the story lists.
- **Keyboard:**
  - "Skip to main content" is the first thing Tab reaches;
  - Tab stays inside an open pop-up, and Escape closes it;
  - a strong dark-blue focus outline everywhere (light blue on the dark top bar);
  - the main area can be focused and scrolled.
- **Screen readers:**
  - every pop-up is named after its heading;
  - empty table headers have hidden labels;
  - the map is a labelled group of buttons;
  - inbox years are proper headings.
- **Text:** nothing readable is below 12 px (the "?" help icons and one-letter claim status symbols are icons). Small text went from 11 to 12 px and from 12 to 13 px.
- **Narrow screens:** tables use tighter padding under 1100 px; the report column "Running costs" became "Costs", with the full name on hover. No screen scrolls sideways at 1024 px.
- **Labels:** the top bar says "points" instead of "CP" (for example "290 points of 400") and explains Company Points on hover.
- **Layout:** in Company health, the change note sits on its own line under the customer count.
- README: a new Accessibility section.

**Bugs caught:** besides the accessibility problems above (all fixed), none.

**Scores (clarity / professional / easy / fun):**
- Accessibility checker: 6 kinds of problem on 12 screens -> 0 on all screens and pop-ups.
- Keyboard use: 5 -> 8.
- Colour-blind safety: 6 -> 9.
- Other screens: unchanged or slightly better (larger small text).

**Known issues left:**
- The map's 160 claim pins can't each be reached by keyboard; areas can, and an area's claims are listed in the side panel.
- Charts are pictures. Their numbers are also in the tables underneath (Management report) or the cards (Dashboard).

**Checks:** accessibility checker: no problems. UI smoke test passes (new keyboard-only step). Replay exact; saves load; simulator 0 bug flags. 72 screenshots, no JavaScript errors.

## Iteration 10: the late game (tag `iter-10`)

The handover's iteration 10: load the level 8 and level 12 saves, fast-forward several years, and fix anything slow, cluttered or broken with many products.

**How it was tested:**
- In the real browser: fast-forwarded 20 years from both the level 8 and level 12 saves, opening every screen after each step.
- Headless: played 20 more years from level 12 and measured speed and save size.
- Checked each product's results across 40 twenty-five-year games.

**Problems found:**
1. **Prices drifted away from claims forever.** Every product's claim costs rose a little faster each year than competitors' prices, with no limit. Medical cards were the worst: medical claim costs rose 10% a year against 7% for prices. By the time you can sell them (about year 15), market prices were about 50% too low. Across 40 games medical cards paid out 114% of premiums, and 78% of years lost money, even at 35% above market. Travel and workmen's comp drifted 2% a year.
2. **Saves kept growing** with every month played, about 1.2 MB after 40 years. The browser keeps 8 autosaves in a few megabytes.
3. **The inbox** became a scroll of about 160 tall cards, and its badge counted every message ever sent (95).
4. **The Management report** listed every quarter ever played, and its charts only covered the last 5 years.
5. **The Dashboard's Products table** was squeezed into a third of the screen, names wrapped, and nothing showed which products were making money.
6. **Fast-forward** stopped at every small shock (haze, dengue, repair costs). With 11 products that meant every few months, so "20 quarters" rarely got past one year.
7. **The test saves were named "Level 5" and "Level 8"** but had reached levels 7 and 10.

**What changed:**
- **Competitors reprice:** claim costs can still run ahead of market prices, but once they're more than 10% ahead, the market raises prices along with claims (`marketRepricing`, ASSUMED). Medical cards still teach "medical inflation squeezes you": they're the tightest product (87% of premium paid in claims, against 77% at market). But they're no longer a trap.
- **Smaller saves:** quarters older than 3 years drop their per-product breakdown; months older than 10 years keep only what charts and the career page use. A save 20 years past level 12 is now about 950 KB, down from 1.2 MB. The rest is mostly open claims, which grow with the size of the company, not with time.
- **New inbox:**
  - one compact line per message, grouped by year; click a line, or press Enter on it, to open it;
  - filters: All, Regulator, Decisions, Licences;
  - only the newest message and unread regulator letters open by themselves;
  - the badge counts only unread regulator letters, the ones that need you.
- **Management report:**
  - a "Last 5 years, by quarter / All years, by year" switch for both charts;
  - the quarters table shows the last 3 years, with "Show all N quarters".
- **Dashboard:**
  - the Products table now takes two-thirds of the width, grouped into Motor, Home and property, People and health, and Business once you sell 6 or more products;
  - a new column shows each product's loss ratio over the last 12 months: healthy, thin, losing money, or "small, jumpy" when a product is too small for the number to mean much;
  - Next goal and Events now stack on the right.
- **New warning "Capital has shrunk over 3 years":** when your level allows a new product but capital has fallen at least 10% in 3 years. It explains why pricing at market only breaks even for a small company, and what to aim for. In the balance tests, every company that went bust got this warning about 7 years before the end.
- **Fast-forward** stops only at a flood or a pandemic (or a level-up, or game over), and a checkbox turns that off. Smaller shocks are still listed in the summary.
- **Engine messages use short money:** "Cost: RM 708k", not "RM 708,121".
- **Test saves** now show their real level in their name.

**Bugs caught:**
- **The one-time "new claims system" offer could come back and be bought a second time.** The game only remembers the last 60 decisions, so in long games the first purchase was forgotten. The offer now checks for the system's permanent effect. Old saves with a duplicate are repaired when loaded.
- **That repair first ran every time an effect was looked up** (once per claim) and slowed the game by about 25%. It now runs once, when a save loads.
- **Decision titles ending in a question mark read "Help flood victims?: Not this time".** The question mark is now dropped.
- **Regulator rows in the new inbox** picked up the old letter styling because of a clash of names. Fixed.
- **A rebuilt test save opened on a waiting decision card.** The preset builder now answers it first.

**Balance (200 games x 20 years, sensible bot):**
- 0% bust (iteration 9: 1.5%). On a second set of 150 seeds, 1.3% (iteration 9: 2.7%).
- Median final capital RM 271m (iteration 9: RM 141m).
- Median combined ratio 91.5%.
- Level 12 by about year 15.
- A bot that never changes prices, or prices 28% under market, still goes bust in every game.

**Speed:** fast-forwarding 5 years in the browser takes under 0.15 s, and opening all 9 main screens at level 12 takes about 0.4 s in total. Nothing was slow.

**Scores (clarity / professional / easy / fun):**
- Inbox: 6 / 6 / 5 / 5 -> 8 / 8 / 8 / 6.
- Management report, late game: 7 / 8 / 6 / 5 -> 8 / 8 / 8 / 6.
- Dashboard, late game: 8 / 8 / 7 / 7 -> 9 / 8 / 8 / 7.

**Known issues left:**
- Home & fire still pays out about 97% of premium before reinsurance across long games; with strong reinsurance it roughly breaks even or makes money. This is intended (flood risk), but it is the hardest product.
- The early game is a long climb for a player who prices at market: capital can sit at RM 4–6m for several years. The new warning explains this. Whether to speed it up is a question for the owner.

**Checks:** simulator 200 games: 0% busts, 0 bug flags. Presets rebuilt; all saves load. Replay exact. UI smoke test passes (new step: report range, inbox filter, grouped products). 72 screenshots; no JavaScript errors. Browser fast-forward test from the level 8 and level 12 saves: no errors, no bug flags.

## Iteration 9: balance, climate change, pandemic and the 20-year career (tag `iter-09`)

The handover's iteration 9 (balance pass), plus a **climate trend**, a **pandemic shock** and a **20-year career ending**, added at the owner's request.

**Problems found:**
1. The game had no end and no score, so there was nothing to aim for after level 12.
2. Floods were equally likely in 2027 and 2047. Climate change, one of the biggest real issues for Malaysian insurers, was missing.
3. Reinsurance always cost the same, even right after a disaster.
4. There was no pandemic, though one is a classic shock that hits some products and helps others.
5. Balance: with these new risks, the game had to stay hard but winnable.

**What changed:**
- **Climate trend:** each year floods become about 2% more likely and 1% more severe. Competitors' prices don't include this, as in real markets that price from past claims, so flood-exposed products slowly get squeezed.
- **Climate stress test:** at level 8 the regulator writes once. It tests your company against a flood costing twice your worst month of claims in the last 3 years. The letter shows what your disaster reinsurance would pay back, and what the flood would do to your solvency.
- **Reinsurance prices move:**
  - about 10% dearer after a year with a flood;
  - 6% cheaper after each quiet year;
  - never more than 40% above normal.
  - The Reinsurance screen shows a card ("Reinsurance prices are 25% above normal") with a plain explanation.
- **Pandemic shock:** rare (it can only start after year 3) and lasts about 8 months.
  - Medical and travel claims jump, and travel sales collapse.
  - Fewer cars on the road, so motor claims drop.
  - A decision card follows: pay every reasonable claim, or apply the pandemic exclusion strictly.
- **20-year career ending:** after 20 years a fictional newspaper front page ("The Johor Ledger") gives:
  - a career score: yearly grades, level reached and final capital;
  - a rank (Survivor, Steady hand, Respected CEO, Legendary CEO);
  - your best and hardest year, floods weathered, customers and decisions taken;
  - a choice: **Start a new company** or **Keep playing**.
- **Prudent autopilot:** when it answers a decision card for you and capital is thin, it now picks the cheapest option, not the default.
- Glossary: *climate change*, *exclusion*, *hard market*.

**Balance (sensible bot, 150 games x 20 years, same seeds):**
| | Before (new risks off) | After |
|---|---|---|
| Went bust | 0% | 2.7% (official simulator, 200 games: 1.5%) |
| Median final capital | RM 321m | RM 171m |
| Median yearly combined ratio | 89.1% | 91.9% |
| Level 12 reached | year 14.3 | year 15 |
| Median career score | 2,725 | 2,575 |
A bot that never changes prices, or prices 28% under market, still goes bust in every game.

Every bust left is the same story. Claims ran above premiums in the first 2–3 years, the company stayed too small to buy the next licence, and it limped on for years before failing. A real player can see this coming (the regulator writes, the dashboard warns) and change course.

Each new product now changes which shocks hurt you:
- home insurance brings floods and the climate trend;
- travel and medical bring the pandemic;
- marine brings the port strike.

**Bugs caught:**
- The simulator's bot bought *strong* reinsurance whenever capital was thin. Strong cover costs more each month, which thinned capital further: a death spiral that caused most of the early busts. It now buys strong cover only once it sells home insurance.
- The climate letter at first ignored reinsurance, so a well-protected company was told it would breach the minimum. It now takes off what disaster cover pays back. It also showed "RM 19,803,936"; it now says "RM 19.8m".
- The career page always said "20 years", even for a save already past year 20. It now uses the real number.
- The Reinsurance screen's new card touched the cards above it. Spacing fixed.
- *(Tooling:)* the UI smoke test closed the game-over pop-up before checking it. Fixed in the test.

**Scores (clarity / professional / easy / fun):**
- Career page (new): 8 / 8 / 9 / 9.
- Reinsurance screen: 7 / 7 / 7 / 5 -> 8 / 8 / 8 / 6.
- Inbox (climate letter): learning value 6 -> 8.
- Long-game motivation (is there a reason to keep playing?): 4 -> 8.

**Known issues left:**
- The climate trend and the pandemic numbers are illustrative, not forecasts.
- The pandemic is rare (about 4 in 10 twenty-year games see one). Use Developer > Trigger event to see it.

**Checks:** simulator 200 games x 20 years: 1.5% busts, 0 bug flags. Presets rebuilt; all saves load. Replay exact (including decision cards). UI smoke test passes. 72 screenshots plus career, climate letter, reinsurance prices and pandemic card; no JavaScript errors.

## Iteration 8: Johor map and claim stories (tag `iter-08`)

The handover's iteration 8 (a stylised map of Johor Bahru), plus **claim stories**, added at the owner's request.

**Problems found:**
1. The 14 Johor areas existed in the game (each claim has a location, each area a flood risk), but they were only a filter on the Claims desk. Nobody could see *where* things happen.
2. Floods hit low-lying areas harder, but nothing showed that. "Price by flood zone" was invisible.
3. Claims were rows of numbers. Nothing reminded the player that each claim is a person or a business.

**What changed:**
- **New "Johor map" screen**, an original stylised drawing, not a real map:
  - land, the Straits of Johor, Singapore (grey, for orientation), the Johor river, the two crossings and main roads;
  - **customer circles** sized by roughly how many customers live in each area;
  - **claim pins** coloured by product family (motor, home and property, people and health, business), with large claims bigger and outlined;
  - **during a flood**, low-lying areas fill with rippling blue water and the map says "Flood in progress";
  - **"Show flood risk"** draws dashed rings sized by how flood-prone each area is;
  - **click an area** (or Tab to it and press Enter) to see about how many customers live there, its claims and their cost, its flood risk with a plain explanation, and its biggest claim stories;
  - period buttons: last month, 3 months, 12 months.
- **Claim stories:** every claim gets a one-line story built from its product, item, cause and area, e.g. "A burst pipe flooded Ah Seng's terrace house in Tebrau. Home & fire · Paid RM 305k".
  - Names are fictional and mixed; business lines name a type of firm ("a palm oil trader").
  - Each claim always tells the same story.
  - The story list mixes products, so one product doesn't take over.
- **Dashboard:** "From the claims desk" shows two stories from last month, with an "Open the map" button.
- The map has its own first-visit tip.

**Bugs caught:**
- The first story list showed only fleet claims, because the biggest claims were all fleets. It now takes the biggest claim of each product in turn.
- Item names were lower-cased, so "SUV" became "suv". Acronyms and engine sizes now keep their case.
- Area labels around central JB overlapped (Larkin, Kempas, JB City Centre, Permas Jaya). Each now has its own label position.
- *(Tooling, not the game:)* my screenshot script waited 30 seconds on every pop-up without a heading label and timed out. Fixed in the script.

**Scores (clarity / professional / easy / fun):**
- New Johor map: 8 / 8 / 8 / 8.
- Dashboard: 9 / 8 / 9 / 7 -> 9 / 8 / 9 / 8.
- Learning value of flood risk: 5 -> 8.

**Known issues left:**
- In the 12-month view, older paid claims have been trimmed from the save (it keeps the latest 300), so it can show fewer pins than really happened. The map says so.
- Customers per area are an estimate from each area's population weight. The game doesn't track a home area for each customer.

**Checks:** simulator 200 games: 0 busts, 0 bug flags. Saves load. Replay exact. UI smoke test passes (new step: open the map, click an area, turn on flood risk). Screenshot tool now includes the map; no JavaScript errors on any screen.

## Iteration 7: game feel and decision cards (tag `iter-07`)

The handover's iteration 7 (game feel), plus **decision cards**, added at the owner's request to make the game less like watching dashboards.

**Problems found:**
1. The player only moved price sliders and pressed "Next month": no choices with trade-offs, no sense of running a company.
2. Big moments felt flat. A level-up was a heading and a few confetti pieces. A flood looked like any other news. A licence was a plain pop-up.
3. Numbers jumped silently when a month passed, so it was hard to see what had changed.
4. Sounds were planned in the handover but missing.
5. Pop-up titles were small: the same size as body text.

**What changed:**
- **9 decision cards**, brought by a member of your team (claims manager, head of sales, compliance officer…). Each has 2–3 options showing their cost as RM and as a share of cash:
  - flood claims piling up;
  - a logistics company wants a discount;
  - a workshop padding repair bills;
  - a complaint goes viral;
  - the biggest agency wants more commission;
  - a radio advertising offer;
  - a regulator review;
  - a new claims system;
  - a flood-relief donation.
- **How the cards work:**
  - A card appears about every 3–4 months, and always after a flood starts.
  - A result pop-up shows what happened.
  - **"Decisions in effect"** on the Dashboard lists running effects (e.g. "+60% claims team capacity (all products) until Jun 2034").
  - All costs and effects are in `config.js`, marked ASSUMED.
- **Flood:** rain and rising water on the news banner, with the text on a solid colour so it stays readable.
- **Level-up:** an animated level badge and twice as much confetti.
- **Licence granted:** an "Approved" stamp.
- **Top bar:** cash and capital count up or down when a month passes, briefly tinted green or red.
- Pop-ups slide in gently, and pop-up titles are larger.
- **Optional sounds**, off by default ("Sounds" at the bottom of the menu): a soft tick each month, chimes for a profitable quarter and for levelling up, rain and thunder for floods, and a stamp for licences. They're generated in the browser, so there are no sound files and nothing to download.
- "Reduce motion" in the operating system turns all animations off.

**Bugs caught:**
- Points from decisions were added mid-quarter, so the automatic check flagged "level lower than points allow" 51 times in 200 simulated games. Decision points are now banked and shown as their own line in the next quarterly report.
- Playing a quarter would have skipped past a decision card and auto-answered it. Play now stops at a card, as it already did for news.
- A saved game with an unanswered card now shows the card again on load.

**Scores (clarity / professional / easy / fun):**
- Overall feel: 7 / 8 / 8 / 5 -> 8 / 8 / 8 / 7.
- Flood moment: 6 / 7 / 8 / 5 -> 8 / 8 / 8 / 8.
- Level-up: 7 / 7 / 9 / 6 -> 8 / 8 / 9 / 8.

**Balance:**
- No option is a trap: always first, last, default or random choices all give 0 busts over 100 fifteen-year games, within about 2 points of combined ratio.
- Sensible bot: 0 busts in 200 games, median yearly combined ratio 90.8%.

**Checks:** simulator 200 games: 0 busts, 0 bug flags. Saves load. Replay exact (new test: a decision answered mid-quarter). UI smoke test passes (new step: answer a card, see the effect on the Dashboard). No JavaScript errors on any screen.

## Iteration 6: onboarding and learning (tag `iter-06`)

**Problems found** (I played the first quarter as a beginner, screenshot by screenshot):
1. After the welcome tip, nothing told a new player what to do next, or in which order.
2. **Contradiction:** the dashboard said "Healthy" in green while the light next to it said "paying out more than you take in" (combined ratio 100-105% fell between the two rules).
3. It judged the company after 1 month, when one big claim swings everything.
4. Harsh start: the game begins in January, mid-monsoon, so a flood could hit in month 1. A hands-off first year lost money even with no flood, so the first report a beginner saw was usually red, with no explanation.
5. Tips could cover a pop-up's Continue button. Only the Pricing desk had a first-visit explanation. The pricing tip still talked about a column that iteration 4 removed. There was no quick way to turn tips off.

**What changed:**
- **First steps checklist** on the Dashboard: 6 steps that tick themselves off, with a progress bar and a "Go" button on the next step. The steps: open the Pricing desk, play a month, open the Claims desk, change a price, read the first quarterly report, look up a word in the Glossary. It hides when done, after 2 years, or with "Hide".
- **Start screen:** "how it works in 3 steps" with a pasar malam analogy, and a "Show tips" checkbox.
- **Dashboard advice:**
  - "Too early to judge" for the first 2 months.
  - A new "Roughly breaking even" message for a combined ratio of 97-105%.
  - "Healthy" only when it really is.
- **First quarterly report** gets a green "Reading your first report" box. It explains the combined ratio and why January-March runs high (monsoon, Chinese New Year, and a small book swinging on one big claim).
- **First-visit tips** for the Claims desk, Policy register, Management report, Licences and Reinsurance, each with an everyday analogy. There's a "First steps done" tip at the end.
- **Tips never cover pop-ups:** a tip waits while a pop-up is open and comes back afterwards. Every tip has a "Turn tips off" button.
- The chart with only one month of data now says "Play another month to see the trend", not a lone dot.
- **Balance:** no shocks in the first 4 months. The starting car book is priced 8% above market (ASSUMED, flagged in config).

**Bugs caught:**
- The "solvency warning" tip existed but nothing ever triggered it. It now shows the first time solvency drops to amber or worse.
- The pricing tip pointed to a column that no longer exists.
- Tips covering pop-up buttons.

**Scores (clarity / professional / easy / fun):**
- Start screen: 6 / 6 / 7 / 5 -> 8 / 7 / 9 / 7.
- First 10 minutes overall: 5 / 7 / 5 / 6 -> 8 / 8 / 9 / 7.
- Dashboard: 8 / 8 / 8 / 7 -> 9 / 8 / 9 / 7.

**Effect on balance:** sensible-bot median yearly combined ratio 92.2% -> 91.1%, 0 busts in 200 games. Hands-off first year: median combined ratio about 102% (it was about 106%).

**Known issues left:** none for onboarding. Iteration 9 (balance) should re-check that the first year isn't now too gentle for experienced players.

**Checks:** simulator 200 games: 0 busts, 0 bug flags. Saves load (the old fixture too). Replay exact. UI smoke test passes. No JavaScript errors on any screen.

## Iteration 5: charts and reports (tag `iter-05`)

**Problems found:**
1. The year-end report scrolled, and it opened scrolled down: the focus jumped to the Continue button, so the title and grade were off-screen.
2. The reports had no comparison with the previous quarter or year. A real management report always shows "this period vs last".
3. The reports had no charts, just a plain profit-and-loss list. Nothing showed which products made or lost money.
4. The ratio explanations repeated the number ("Loss ratio 67%: … RM 67 …") and had nothing visual.
5. The reports couldn't be printed or kept as a PDF.

**What changed:**
- **Quarterly report:** four headline tiles, each with last quarter's figure. The ratios now have bars with the 100% line marked. There's a profit-and-loss table with *This quarter / Last quarter / Change*, and the points list is in its own box with the total.
- **Year-end report:**
  - The header with the grade stays pinned while you scroll, and the grade now says why ("Grade B for profitable underwriting, profitable growth").
  - New charts: **combined ratio by quarter** (columns, red above 100%) and **loss ratio by product** (bars against a 70% line).
  - Profit and loss vs last year. The fourth-quarter points and year-end points sit side by side.
  - **Print or save as PDF** button; the report fits on one A4 page.
- **Management report screen:** new "Loss ratio by product, last 4 quarters" chart.
- Products with under 3% of the premium are marked "small, jumpy", so a tiny line's 100%+ ratio doesn't cause panic.
- The "Change" column colours by whether the change helped profit. Costs show the change in size, so claims going up 44% is red "+44%", not a confusing green "-44%".

**Bugs caught:**
- Modals opened scrolled to the bottom (focus scrolling).
- The first version of the Change column coloured rising claims green.

**Scores (clarity / professional / easy / fun):**
- Quarterly report: 6 / 6 / 7 / 6 -> 8 / 8 / 8 / 7.
- Year-end report: 5 / 6 / 5 / 6 -> 9 / 9 / 8 / 8.
- Management report: 7 / 7 / 7 / 6 -> 8 / 8 / 8 / 6.

**Decisions:** the product chart uses claims as first reported (an estimate), and says so in a footnote. Re-estimating every claim per product would need more saved history.

**Known issues left:** the Management report's small ratio chart has tightly packed x-axis labels when there are 20+ quarters.

**Checks:** simulator 200 games: 0 busts, 0 bug flags. Saves load. Replay exact. UI smoke test passes (selector updated for the new report header). No JavaScript errors on any screen.

## Iteration 4: pricing desk (tag `iter-04`)

**Problems found:**
1. The 10-column table was too wide. Even at 1440 px the expected-profit column was cut off.
2. A wall of numbers: nothing showed the customers-vs-profit trade-off or where the market price sat on the slider.
3. With 11 products the page was very long, with no way to jump between them.
4. **Bug:** typing in the RM box acted on every keystroke, so typing "3" on the way to "3000" instantly snapped to the minimum price.
5. Jargon ("risk x1.6"), and no hint whether the "actual loss ratio" was trustworthy or just luck.

**What changed:**
- **Product tabs**, each showing its expected loss ratio in colour, so underpriced products stand out (e.g. medical card 101% in the late-game save).
- Each product shows four totals: customers now -> in 12 months, expected premium, expected loss ratio, expected profit.
- Each customer group is one row with three parts:
  - **who they are**, in plain words ("claims a lot more than average") plus the actual loss ratio marked *reliable*, *some luck* or *few claims: mostly luck*;
  - **your price**: an RM box, the % above or below market, a slider with a **market price marker**, and -5% / Market / +5% buttons;
  - **what this price will do**: customers in 12 months, a **loss-ratio bar with the 60-70% target band shaded**, the expected profit, and a verdict ("Healthy price", "Too cheap…").
- The RM box now applies only on Enter or when you leave the box, then shows the value after limits. The slider updates live.
- The previews now say they leave out shocks like floods.

**Bugs caught:** the keystroke-by-keystroke price box (above).

**Scores (clarity / professional / easy / fun):** Pricing desk 6 / 7 / 6 / 6 -> 9 / 8 / 9 / 7. No other screen changed.

**Decisions:** a loss ratio under 55% counts as "very expensive" (amber), because customers drift away. The 60-70% band matches the rule of thumb for 25-35% running costs.

**Known issues left:** none for this screen. (Balance: market prices drift below cost for medical over time. That's intended medical inflation; it gets checked in iteration 9.)

**Checks:** simulator 200 games: 0 busts, 0 bug flags. Saves load. Replay exact. UI smoke test (now also tests the price box and nudge buttons) passes. No JavaScript errors.

## Iteration 3: claims desk and policy register (tag `iter-03`)

**Problems found:**
1. Claims rows were two lines tall, so only about 10 claims fit on screen.
2. The Open / Investigating / Paid / Rejected boxes looked clickable but did nothing.
3. Big claims were lost among small ones: no large-claim filter, highlight or claim-number search.
4. Statuses were told apart by colour only.
5. The policy register ran off the side at 1024 px and didn't show "who joined and left after price changes", which the brief asks for.

**What changed:**
- **Claims desk:** the status boxes are now one-click filters (click again to clear). New: claim-number search, a "Large claims (RM 50k+)" switch, a "Clear filters" button, and a running total of the filtered claims. Rows are one line with short dates (Feb '38). Claims of RM 100k+ are highlighted. Each status has a symbol as well as a colour (● Open, ◆ Investigating, ✓ Paid, ✕ Rejected). Sort arrows show on every sortable column; "+RI" marks claims a reinsurer shares; "(late)" marks claims reported long after the accident.
- **Policy register:** totals for the last 12 months (joined, left, renewal rate); a "Book by product" table where clicking a product opens its customer groups; prices shown against the market; the renewal calendar in its own table that fits at 1024 px; and a new **"Price changes and customer reactions"** table comparing new customers and renewal rate in the 3 months before and after each price change.
- **Engine:** each customer group now keeps 12 months of joiners and leavers, plus a log of price changes. Old saves load fine and show "collecting data" until the history fills. Presets regenerated.

**Bugs caught:**
- **"Replay this quarter" was not exact** when fast-forward stopped mid-quarter, or when you changed prices or used a developer action after the quarter started. Replay now keeps a journal of your decisions (prices, reinsurance, licences) and repeats them at the right month; a developer action restarts the replay point. New test `tools/test-replay.js` confirms identical results, including replaying twice.
- Two smoke-test checks broke on the new status symbols and pop-up order; the tests are fixed.

**Scores (clarity / professional / easy / fun):**
| Screen | Before | After |
|---|---|---|
| Claims desk | 7 / 7 / 6 / 5 | 8 / 8 / 8 / 6 |
| Policy register | 6 / 6 / 6 / 5 | 8 / 8 / 8 / 6 |
No screen got worse.

**Decisions:** the large-claim threshold is RM 50k for the filter and RM 100k for highlighting. The price-change table shows the newest 12 changes.

**Known issues left:** the pricing table scrolls sideways at 1024 px (iteration 4). Autopilot price nudges also appear in the price-change table. That's correct, but busy in long fast-forwards.

**Checks:** simulator 200 games: 0 busts, 0 bug flags. Presets (regenerated) and the V1 fixture save load and play. Replay test, UI smoke test: pass. No JavaScript errors.

## Iteration 2: home dashboard (tag `iter-02`)

**Problems found:**
1. Eight numbers of equal weight, so the five that matter (cash, reserves, premiums in, claims out, loss ratio) didn't stand out.
2. In a crisis (near-bankruptcy save) nothing told you what was wrong or what to do.
3. Sparklines showed shape but not direction (no "up/down vs last month").
4. The tall warning-lights panel pushed products, goals and events below the fold.
5. The loss ratio wasn't coloured even at 105%; solvency had no picture of how close it was to the 100% / 150% lines. The satisfaction light read like a warning even when all was fine.

**What changed:**
- **Status banner** at the top with the single most urgent message and a button to fix it: capital below zero, solvency warnings, losing money, a licence you can now buy, your first month, or "Healthy". When pricing is the problem it names the worst-priced customer group, but only groups with enough claims (about 15+ a year) to be meaningful.
- **Five hero numbers** (cash, reserves, premiums in, claims out, loss ratio), each with a coloured ▲/▼ change and a sparkline. "Up" is green for money in and red for claims.
- **Warning lights** in one compact strip of five.
- **Company health** panel: capital, combined ratio, customers, satisfaction, and a solvency gauge with 100% and 150% markers.
- Blank values at the start now say when they will fill in ("After month 1", "After March").

**Bugs caught:** the "worst group" advice blamed a low-volume marine group (loss ratio 398%) for one unlucky large claim. Fixed with the claim-count filter above.

**Scores (clarity / professional / easy / fun):** Dashboard 8 / 8 / 7 / 6 -> 9 / 8 / 9 / 7. No other screen changed.

**Decisions:** dashboard advice shows only the most urgent issue, not a list, so it stays readable.

**Known issues left:** pricing table scrolls sideways at 1024 px (iteration 4).

**Checks:** simulator 200 games: 0 busts, 0 bug flags. Presets and old save load. UI smoke test passes. No JavaScript errors.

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
