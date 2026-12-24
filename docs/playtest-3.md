# Playtest 3: motivation and interface (25 December 2026)

Played on iteration 46. The fixes and the wishes are in iterations 47 to 49.

## What ran

| Check | Amount | Result |
|---|---|---|
| AI players with 60 different personalities (31 desktop, 29 phone) | 60 of 60 finished | 151 reports, 90 different ones |
| Checkers who tried to disprove every report | 1 merged the reports, 14 checked them | 14 confirmed, 24 meant to be so, 11 opinions, 41 wrong |
| Reviewers drawn at random from the 60 | 20 | marks and words below |
| Scripted bots on the new screens | 19 games, 5,684 button presses, 489 months | no faults |
| Whole careers, saved and loaded on the way | 48 careers, 11,262 months, 632 comparisons | no faults |
| Balance: 200 careers of 20 years | 1.5% bust, median combined ratio 91.1% | same as before |

No player crashed the game or lost a save.

## The marks

Average out of 10:

| | Round 1, iteration 39 (10 reviewers) | Round 2, iteration 43 (20) | Round 3, iteration 46 (20) |
|---|---|---|---|
| Motivation | not asked | not asked | **5.3** |
| Interface | not asked | not asked | **5.7** |
| Fun | 4.6 | 4.5 | **5.1** |
| Good to look at | 5.4 | 5.5 | **6.3** |
| Easy to use | 5.3 | 5.7 | **5.8** |
| Clear | 5.6 | 5.9 | **5.9** |

Compare the rounds with care. Each round had other reviewers, and this time they were not told that the owner wants a livelier game with less text, as they were in round 2. A change of half a point can be luck.

**Nobody has marked iterations 47 to 49 yet.**

## What the reviewers wrote, and what was built

| What they said | What was built |
|---|---|
| Nothing to chase; "what do I do next?" (most of the 20) | Iteration 49: "Within reach" on the Dashboard: the next level, the next rival and the next wish, each with a bar |
| Time passes and nothing shows what changed | Iteration 49: "What changed" after every turn, with the most important reason |
| Notes and pop-ups cover the buttons | Iteration 49: a note moves to the top, leaves when you touch the page, and never lies on a pop-up |
| A long menu, a dense first screen | Iteration 49: the menu is grouped, with small pictures; settings are folded; the five numbers moved to the Money tab |
| A goal that is behind gives no next step | Iteration 49: a button to the screen that helps |
| Small text is hard to read | Iteration 49: "Bigger text" under Settings |
| The claims table does not fit on a phone | Iteration 49: one small card for each claim |
| More pictures, fewer tables | Iterations 47 and 48: the office in 3D |

The 3D office and the shop are **the owner's idea**. The reviewers were not told about it, and none of them asked for it by name.

## Fixed

- Prices could still be changed after game over.
- "A lorry with a lorry load" in a claim story.
- Uncle Tan's story said "He can sell without one" without saying what.
- "Losing money" on the Dashboard mixed 3 months with 12. It now names both periods, and says when a few big claims did it.
- The small "?" needed a mouse. It now opens with a tap or the keyboard.
- The regulator's stress test read as if its own flood were your worst month.
- Loss ratios by product looked wrong beside the quarterly table: they are first estimates, before reinsurance pays. The page now says so, and the help text no longer says the opposite.
- The claims list on a phone showed only three of its eight columns.
- A note could cover the second and third reward card.
- Two combined ratios on the Dashboard did not say which period they cover.
- An opened word in the Glossary left holes in the grid.
- "Paid 300 lately" on the Claims desk was only the length of the list. The tile now says "of the last 300 closed".
- The street picture was cut off at both sides on a phone.

Confirmed but left as it is: the solvency in the December row of the quarterly table can differ from the top of the screen by a point or two, because the yearly motor pool levy is charged just after the quarter closes. Moving it would change the balance of saved games.

`tools/test-playtest.js` has new checks for these faults. They fail on iteration 46 and pass now.

## The twenty reviewers in their own words

Marks: motivation, interface, fun, good to look at, easy to use, clear.

### P7: Number-obsessed accountant (desktop)

**6 / 6 / 5 / 7 / 6 / 6**

- **Motivation:** The numbers keep me checking and I like the RM 100 breakdown. But this screen is a reconciliation exercise, not a reason to play another month, and nothing here tells me what to do next.
- **Interface:** The page is clean and well laid out, with a clear chart and bar, but the 'Show the tables' toggle hides the detail I need to check the sums. The product bars look authoritative without showing the basis, so they invite a reconciliation I can't finish on screen.
- **Fun:** Watching the combined ratio chart is pleasant, but checking figures isn't much of a game.
- **Good to look at:** Tidy and calm, with a readable colour scheme and good use of space.
- **Easy to use:** Easy to find the reports and to switch between quarterly and yearly views.
- **Clear:** The explanations under 'What they mean' are good, but the mismatch between the product bars and the quarterly table is left unexplained.
- **One more month?** Interesting enough to check the sums once, but I would not come back for it alone. I would want a clear next action and numbers that reconcile across screens.
- **Bored when:** The Management report after the first pass, when I was just reading figures I had already checked and nothing new was asked of me.
- **Wishes:** A short note under the product bars that says which claims basis they use and what total it sums to; Totals row on the quarterly table and the product table, so I can check them in one glance; A 'what to do next' hint on the Management report, for example which product is losing money and why; Colour-blind-safe status markers on the loss ratio bars.

### P10: Exploit hunter and speedrunner (phone)

**4 / 5 / 4 / 4 / 5 / 5**

- **Motivation:** I got no pull to play another month. Rewards every level are the only hook, and each one is a single one-off pick. Nothing made me want to come back tomorrow.
- **Interface:** Popups stack on top of each other and a click can fail while another popup covers the button. Button numbers change after every command, which made me look again before every press. The dashboard has too many labelled sections before the next action is clear.
- **Fun:** Reward picks give a small jolt, but they are capped and not repeatable, so the loop felt thin for someone hunting for limitless gains.
- **Good to look at:** Plain text-heavy layout. I could not judge colour or pictures from text output, and I did not take screenshots, so this mark is weak.
- **Easy to use:** Simple numbered controls work, but the text version is long and the pricing screen is dense. Knowing what to press next was not obvious.
- **Clear:** Terms like 'combined ratio', 'loss ratio' and 'aim last year' appear without much explanation. The pricing note contradicts the aim figure beside it.
- **One more month?** Not really. The only thing that pulled me forward was the chance of a big cash reward, and those came once each, so there was nothing to chase after level 24.
- **Bored when:** Reward popup chain at levels 21 to 23: pick, next reward, pick, next reward, with nothing else happening between them.
- **Wishes:** A visible way to see the map and money at once, not only as text; Rewards that repeat or scale so there is a reason to push further; Clearer single next-step prompt on the dashboard.

### P12: Procrastinator (desktop)

**3 / 6 / 4 / 7 / 6 / 5**

- **Motivation:** I did not feel the pull to play one more month. Nothing on screen asked me for a decision, and the claims cards simply piled up. The only thing that would have pulled me back is a clear reason to act.
- **Interface:** The Claims desk is clear enough: coloured cards with the claim type, place and status. The Dashboard is text-heavy with many small labels. Pressing Next quarter moves the game on but the screen does not show what changed beyond the header numbers.
- **Fun:** Not much fun while I was passive. The cartoon cards are amusing, yet there was no reward for ignoring them.
- **Good to look at:** The Claims desk pictures and the header look clean and cheerful. The side menu is plain and tidy.
- **Easy to use:** Buttons are easy to find and labelled. Tips and 'Got it' bubbles are helpful, but there were too many notes and pop-ups to dismiss.
- **Clear:** Open, Investigating, Paid and Rejected counts are clear. Solvency and 'Still to pay' are harder to read as to what they mean for me.
- **One more month?** Only the cards and the Next quarter button. I had no reason to come back for a specific thing.
- **Bored when:** Around the second and third time I pressed Next quarter on the Claims desk: the backlog went from 502 to 560 with no screen telling me to deal with it.
- **Wishes:** A plain warning on the Dashboard when the open claims backlog grows for two quarters in a row; A short daily or quarterly 'to do' list that says what is waiting for me; A clearer colour change on the Solvency number as it drops; A reason to act each quarter, such as a small reward for clearing the open claims.

### P13: Empire builder (phone)

**6 / 5 / 6 / 5 / 6 / 6**

- **Motivation:** I wanted to open every district, and the three free permits made the first few openings feel rewarding. After that the wait for level 60 districts killed the urge, since they are greyed out with 'From level 60' on the map.
- **Interface:** The map is the centre of the play, but on a phone the news flash covers its lower half, so I could not see Batu Pahat and Muar well. The text screens are long, and the buy buttons are easy to find once you know where to look.
- **Fun:** Buying the Travel licence and then opening three districts was fun for about five minutes; then it became a number-watching game.
- **Good to look at:** The map and the satellite-like picture look fine, but the rest is plain text lists with few colours or pictures.
- **Easy to use:** Clear buy-and-confirm steps, with the cost and cash left shown in the confirmation box. Opening a district takes three taps.
- **Clear:** The licence and permit rules are clear. The capital requirement for a district is only shown after you select it.
- **One more month?** Seeing the next district open and new products unlock; at level 56 the map still has many greyed-out districts, so I would want one more clear goal to reach for.
- **Bored when:** The Licences screen and the long district list, where most of the screen is locked products and greyed-out districts with no clear next step.
- **Wishes:** A clear next-step bar telling me which district or licence I can afford now; Map that stays visible above the news flash; Faster access to the 'Open' button from the map.

### P15: Map lover (desktop)

**6 / 6 / 7 / 8 / 6 / 6**

- **Motivation:** The map pulls me in and I want to see what happens in Pontian and Kluang next. But the rest of the game is hidden behind dashboards and text, so I would not stay on it for long. The 12-month view gives a lot to think about.
- **Interface:** Good: the whole-state map, the flood toggle and the time buttons are all in one place. The NEWS bar cuts off the bottom of the map and the Pontian label is lost under pins. Greater JB turns into a list that I have to read rather than look at.
- **Fun:** Looking at the map and the flood drops is fun. Taking a permit and seeing a district light up would be the hook, and I could not test that in this session.
- **Good to look at:** The map colours are nice and the drops and circles add life. The text panels look corporate in comparison.
- **Easy to use:** Turning layers on and off, and changing time spans, worked on the first try. I could not tell which pins belong to which district when they bunch together.
- **Clear:** The text under the map explains flood risk well, but the labels for Kulai and Johor Bahru collide with the pins and the list view does not match the picture.
- **One more month?** A zoomable map where each district shows its own colour, claims and flood risk, and where I can tap a + district to see what a permit would bring. I would play one more month to open Pontian.
- **Bored when:** Greater JB view: after the map, the page turns into a list of 14 rows of numbers, with no picture beside it.
- **Wishes:** Zoom into the map from the state view with a scroll or buttons, and keep the picture on screen; Show what a permit would earn in each + district when I hover or tap it; A simple legend that stays on screen while I scroll; Fix the bottom edge so districts under the NEWS bar can be seen.

### P18: Competitive show-off (desktop)

**6 / 6 / 5 / 6 / 6 / 6**

- **Motivation:** Four random quarters took me from level 51 to 57 and the race moved in my favour, so I wanted another round. But the league table keeps me 4th at 8% of the market, and that gap is what I want to close. The to-do list gives me a next target without much effort.
- **Interface:** The dashboard shows the right things in one place: league table, race score, goals and the to-do list. The Pricing desk is harder to read, and Helena's pop-up covers the loss-ratio bar and the 'Watch it' text for the Young drivers group, so I could not see the full message. I am not sure what 'You 2 : 0' counts.
- **Fun:** The race against Helena is a good hook, and her one-liners give it character. Watching the random quarters play out is not much fun on its own, because I do not choose much.
- **Good to look at:** The pricing screen has good colours and clear icons, and the category chips are easy to scan. The pop-up overlap spoils it a little.
- **Easy to use:** Each screen says what to press next and the tips can be dismissed. The numbers are dense and some labels do not match each other.
- **Clear:** I understand the combined ratio and the loss ratio from the tips. I do not understand how the race score is worked out when the table puts me 4th.
- **One more month?** The race against Helena. I want to see if I can move from 4th to 3rd in the table, and I need to see the gap to the next rival at a glance.
- **Bored when:** In the random run, the quarters went by without any decisions from me, and the cards were answered for me. The best moment was when the league table came up, and the worst was the dashboard with no clear way to climb.
- **Wishes:** A clear rank-up target on the league table, such as 'Tanjung is 1 point of market share ahead of you'; A race score that explains itself, with the rule on hover; Helena's pop-up that can be moved or dismissed without losing the numbers beneath it; A way to see my own share of the market trend over the last 4 quarters.

### P26: Comeback hero (phone)

**3 / 5 / 3 / 6 / 5 / 5**

- **Motivation:** I did not want to play one more month. Repricing felt like the one real lever, and after it nothing else gave me a reason to keep going. The run ended in GAME OVER before I could try the rescue properly.
- **Interface:** The pricing desk is easy to read, but the dashboard has too many numbers at once. The GAME OVER label is small and only in the top bar, and nothing on the screen explained it first.
- **Fun:** Setting prices and watching the loss ratio move was satisfying for a few minutes. Then the quarter ran and the game ended with no chance to respond.
- **Good to look at:** Clean on the phone and the pricing faces are nice. The floating claim notice is ugly and sits over the controls.
- **Easy to use:** The sliders and the market buttons are simple. Finding the next step after a quarter is unclear.
- **Clear:** The tips are clear, but 'Watch it' and the red solvency figure do not agree. I could not tell whether I was safe or about to lose.
- **One more month?** Something showing how many quarters I have before GAME OVER, and a clear chance to recover capital before the end.
- **Bored when:** Between setting the prices and running the quarters, when nothing happened on screen but a single claim notice.
- **Wishes:** A countdown to the licence revocation, shown next to Solvency; A rescue plan panel that lists what raises capital fastest; Warning before GAME OVER with what to change.

### P30: Older person with weak eyes (phone)

**6 / 6 / 5 / 6 / 5 / 5**

- **Motivation:** I would play another month to see whether the board goals come good, but the text-heavy panels make it tiring. The goal list is useful but I had to read it slowly.
- **Interface:** The main buttons (Next month, Next quarter, Save, Undo) are big and easy to find. The small grey labels, tiny "more" links and small close buttons are hard for weak eyes. Pressing a button does give a clear change on screen, like the claim popup.
- **Fun:** The street picture and the office floor are the most pleasant parts. The numbers and tables are dull to me.
- **Good to look at:** Pleasant colours and a friendly street scene; the pale blue and grey text lacks contrast.
- **Easy to use:** I could move around, but there are many small targets and I was not always sure what to press next.
- **Clear:** The dashboard says "Healthy" or "Roughly breaking even" in plain words, which helps. Some labels like "Loss ratio" and "Combined ratio" need explaining.
- **One more month?** The board goals and the rewards list give me something to aim for, so I would come back to see the grade.
- **Bored when:** On the pricing desk, reading the long numbers block for each customer group (Young drivers, Family drivers, Experienced drivers), with the faint small text.
- **Wishes:** A larger text setting or bigger font on the pricing and dashboard pages; Higher-contrast grey labels; Bigger tap areas for the close and bell buttons; A short "what to press next" line on the dashboard.

### P32: Micromanager (desktop)

**5 / 7 / 5 / 7 / 7 / 6**

- **Motivation:** Running the teams by hand is satisfying for about two quarters, then it turns into bookkeeping. Nothing I did on Operations felt like it changed the next month enough to make me want to come back tomorrow.
- **Interface:** Layout and order are good, the busy bars and recommended sizes tell me what to press. But the confirm pop-up for a RM 500k order states the cash and capital after, and then the solvency line silently drops to 'below comfort level' with no explanation of why. The Johor map tab tucked on the right edge is easy to miss and overlaps content.
- **Fun:** Hiring and firing is a little fun, but there is no reward for optimising staff, and the IT systems are only bars that barely move for six months.
- **Good to look at:** Clean white cards, tidy icons, and the little staff figures are charming. The yellow warning badge clashes a bit with the rest of the palette.
- **Easy to use:** Buttons are big and labelled. The only friction was figuring out whether a click had registered, because feedback is a tiny toast at the bottom.
- **Clear:** The text says '92% busy: stretched' and 'No queue' at the same time, which contradicts itself. Solvency movement after a purchase is not explained.
- **One more month?** Seeing the claims team's busy bar and the IT system progress move in a way I can act on. A clear reason for each quarter's result would make me want one more month.
- **Bored when:** After the four-quarter run, Operations was just a list of numbers with nothing new to react to, and I was waiting on the bar of the Online policy portal to fill.
- **Wishes:** A short line under the bar that says what changed after each click, like 'Claims team now 11: queue risk up'; Show what solvency drops to before confirming an IT order, with the reason; A visible progress bar on IT systems that moves each month; A daily or weekly staffing report on the dashboard so I can see the effect of hires.

### P34: Pricing nerd on a phone (desktop)

**7 / 6 / 7 / 7 / 6 / 7**

- **Motivation:** I want to tweak a few more prices and watch the loss-ratio bars move, because the feedback is immediate. Nothing on this desk shows what I gain by playing another month, though.
- **Interface:** Product chips are compact and show each loss ratio, which is useful. The 'Show all the numbers' toggle exposes the aim and last-year figures. Each group card is long, and the controls are far from the chips, so on a phone I scroll a lot between choosing a product and changing its price.
- **Fun:** The emoji faces and the coloured bar (claims, agents, yours) against the aim band are satisfying. The payoff is small each time.
- **Good to look at:** Clean and coloured, with a sensible palette for the loss-ratio bar and a proper pricing tip card. The Johor map tab is cramped against the right edge.
- **Easy to use:** Buttons are big enough to tap. The -5%, Market and +5% row is easy, and Set all to market is handy for resetting. The card text is small on a phone.
- **Clear:** The loss ratio explanation is clear. 'Watch it' with 'last year really ran at 99%' sits oddly next to a 61% product loss ratio, and I was not sure which number to trust.
- **One more month?** The bars and faces give me a reason to try prices, but I need something to chase: a goal per product, a visible profit target, or a reason to care about the next quarter.
- **Bored when:** Scrolling down the Motor page to reach Delivery riders and then the sliders for each group, with nothing changing from one tweak to the next.
- **Wishes:** A sticky mini-bar showing the selected group's loss ratio while I scroll the sliders; One-tap nudge buttons that show the effect on profit before I commit; A short trend line of last year's loss ratio per group, not just one number; A notice when a group's loss ratio leaves the 60 to 70 band.

### P35: Religious customer who came for takaful (desktop)

**6 / 6 / 5 / 6 / 6 / 6**

- **Motivation:** I would check the fund each year to see whether customers get a refund, so there is a reason to return. But the game gives no feeling that I am building something beyond the numbers, and the takaful page is mostly a fund I cannot change except once a year.
- **Interface:** The levers are clear and selected states are obvious (15% and 90% highlighted in the shot). The text panel is long, and 'More about the fund' and the year table need scrolling. The pot bar and its three numbers are the best part.
- **Fun:** Some fun in watching the refund jump from 6.46m to 16.8m after I moved the surplus to 90%. Otherwise the choices feel like spreadsheet tuning.
- **Good to look at:** Clean and calm, with a warm kampung banner and the bar chart. Little colour beyond the banner and the bar.
- **Easy to use:** Two clicks change the fee and the surplus share. The 'change once every 12 months' note is clear.
- **Clear:** The pot bar and the 'How it works' text explain it well. The fee plus retakaful segment is combined, which blurs the two costs.
- **One more month?** Seeing the surplus paid out each December and a clear sense of whether the fund is healthy would bring me back; right now only the year table tells me that.
- **Bored when:** After the first quarter on the takaful page, nothing changed until the next December, so I wandered back to the dashboard.
- **Wishes:** A short December summary of the refund and my share, shown as a card; Split the fee and retakaful segments in the pot bar; A simple healthy/short fund indicator on the takaful page.

### P39: Student cramming for an insurance exam (desktop)

**4 / 6 / 3 / 6 / 6 / 8**

- **Motivation:** Nothing on this screen pulls me to play another month. The glossary is useful revision material, but it sits outside the game loop, so I read it and then go back to the dashboard. I would only return to it during exam week.
- **Interface:** The grid is readable and the one-tile-open-at-a-time behaviour keeps the page short. But the 'Tap a word.' line suggests words in the text are tappable and they are not. There is no search, no A-Z index and no way to mark a term as learned, which a student needs. The orphan Co-insurance tile and the uneven rows make the grid look unfinished.
- **Fun:** Few of the definitions are playful. A few have good everyday analogies, like the kenduri for co-insurance and the caterer for float, and those made me smile. Everything else is dry.
- **Good to look at:** Tidy and consistent with the rest of the game, but plain. The glossary has no icons, colour or pictures for the terms, so it feels like the most corporate part of the game, which is what the owner was worried about.
- **Easy to use:** Opening a term is one tap and the text is easy to scan. Finding a specific term needs scrolling through an unsorted grid with no search.
- **Clear:** The definitions are mostly clear and the examples help. Two points are worth checking: the Expense ratio lists reinsurance as an expense, and the Commission figures (8% to 25%) are not supported anywhere else in the game.
- **One more month?** Nothing on this screen. I would come back for the stories in the game, not for the glossary alone. The glossary would be more useful if each term linked to the screen where I could see it working, like Reserves linking to the Claims desk.
- **Bored when:** The Glossary screen as a whole: a long grid of 76 identical white tiles, each opened one at a time. After the first few entries I stopped reading and only skimmed the titles.
- **Wishes:** Make words inside the definitions tappable and open the related term; Add a search box and an A-Z or category filter above the grid; Show a small 'see it on the Pricing desk' link on terms like Soft market or Premium; Mark terms as learned so the exam student can track progress.

### P40: Overconfident business graduate (desktop)

**6 / 6 / 5 / 7 / 7 / 6**

- **Motivation:** The level bar and points (572 of 610) pull me forward and reaching level 14 felt like progress. But with random card answers and no clear feedback on whether a price change helped, I was playing numbers more than a story.
- **Interface:** The left menu of 17 screens is well ordered and the top bar shows cash, capital and solvency at a glance. The pricing screen is busy; the loss ratio bar with the aim band is readable in the screenshot but the 'last year' marker and the three colours need a moment to understand.
- **Fun:** Raising premiums and watching the customer faces change was a small satisfying loop. Random quarter runs felt passive.
- **Good to look at:** Clean flat style with friendly illustrations on the pricing cards and a satellite-free but tidy header. It looks more like a finance app than a game, which matches the owner note that it reads corporate.
- **Easy to use:** Setting a price is one number box. The Run 4 quarters option is quick, but I could not tell from the dashboard what the next best action was once the to-do list changed.
- **Clear:** Loss ratio, combined ratio and reserves are explained in tips, but the dashboard uses a 3-month window while the tables show a year, which made the numbers feel inconsistent.
- **One more month?** Level bar and the next unlock (motorcycle at level 6) kept me going. I wanted to see the motorcycle launch and the next district permit at level 20.
- **Bored when:** The Next quarter run after my price changes: four quarters passed with no visible story beat, just a number changing on the top bar.
- **Wishes:** A short news or event beat each quarter so I know what the market did; A one-line 'what changed' summary after each quarter showing the effect of my price change; Map or satellite view on the dashboard so I can see districts unlock.

### P41: Daydreamer with little attention (phone)

**5 / 5 / 5 / 6 / 5 / 6**

- **Motivation:** I played about 20 game months and did not feel a pull to keep going. The numbers are readable but nothing made me want tomorrow's month. Pricing sliders feel like homework.
- **Interface:** Pop-ups block everything underneath, and the Undo button sits in the same bar as Next month, so I hit it by accident and lost a month. The map is nice but I could not tell which pin to tap. The text blocks are long and I skipped most of them.
- **Fun:** The map and claim stories are the most interesting part, but they are small. The pricing page is a wall of sliders with almost no feedback on what I gain.
- **Good to look at:** Clean and calm, with a sensible colour scheme and a satellite-style map. It looks more corporate than playful, with little colour outside the map.
- **Easy to use:** Next month and Next quarter are clear. Undo and the pop-ups make a distracted player lose progress or get stuck.
- **Clear:** The tips explain loss ratio well. But the dashboard says the last 3 months while the tables show 12, and I could not tell what Undo would reverse.
- **One more month?** A clearer reason to play: a visible goal for the next month, and a sign of what my last click changed.
- **Bored when:** The Pricing desk after the first pop-up: a long column of sliders with 'Healthy price' lines, and I did not know which one mattered.
- **Wishes:** A short 'what next' line on the dashboard; Undo that asks before going back a month; Pop-ups that can be closed with one tap from anywhere; Map pins that show what they are, not just counts.

### P42: Daydreamer on a phone (desktop)

**6 / 5 / 6 / 7 / 5 / 5**

- **Motivation:** The street scene and the claim stories made me curious about what happens next. The long lists of partners and reinsurance under them made me drift off, so I only stayed for a few minutes.
- **Interface:** There are 22 menu entries plus checkboxes in one column, and tip banners on almost every screen. Pressing things was easy, but I never knew which one to press next, and the map is below the fold.
- **Fun:** The map colours and claim pins are the most fun, and the claim stories are fun to read. Quarters running fast is a bit flat, since the numbers just change.
- **Good to look at:** The cartoon shops and rainy street are charming and colourful. The text pages are plain grey and white, so the look only works in the dashboard.
- **Easy to use:** Clicking tabs and buttons works. Some tip buttons and the map side tab are hard to see and reach on a phone-sized screen.
- **Clear:** The dashboard says Healthy and then Losing money a quarter later with no clear explanation of what changed, and the text on each page is dense.
- **One more month?** The map and the street scene pull me back. I would stay one more month to see another district open, if the next step on the map were clearer.
- **Bored when:** Opening Partners and Takaful after the dashboard, where long text lists with small grey print fill the whole screen with nothing to press.
- **Wishes:** A clear next-step card on the dashboard that says what to do this month; Colour and pictures on the text pages too, not only the street scene; Fewer or collapsible tip banners that remember when I tap No tips; Map visible without scrolling, with unlocked districts easy to spot.

### P46: Sceptical journalist (desktop)

**6 / 6 / 5 / 6 / 6 / 6**

- **Motivation:** I'd play another month to see whether the Motorcycle and Third-party loss ratios (97% and 104%) get fixed, but the screens don't tell me why they are losing money, so the pull is weak. The goal list is clear enough.
- **Interface:** Good structure in the sidebar, and the management report's 53/31/16 bar explains the profit in one glance. The Products table is dense and I had to scan it. Clicking the goal and ticker panels needed the exact control numbers, which is fiddly.
- **Fun:** Checking the numbers was satisfying: the RM 1.87m, the reserves (RM 6.94m) and the capital chart all matched. Being able to check a claim like that is the most fun part for me, and the game allows it.
- **Good to look at:** The screenshot of the management report is clean and well-coloured, with a clear combined-ratio chart and a readable capital chart. The sidebar is plain but tidy.
- **Easy to use:** Navigating by number is quick once you know the controls, but the numbers change after every command, so I always had to look again first.
- **Clear:** The ratio explanations are good. The news ticker is confusing: a headline about a yearly race does not say which race, and it does not match the rival named on the rivals panel.
- **One more month?** The clean numbers and a clear board verdict would keep me reading one more month, but I want a reason to care about the losing motor products.
- **Bored when:** The Products and news panel: a long table of numbers with no visual, and then the news list ends at a few lines with no follow-through.
- **Wishes:** Show a short sentence on the dashboard explaining why Motorcycle and Third-party are losing money; Make the news headlines name the rival and the metric they refer to; A small chart of the monthly claims cost in the Products panel.

### P48: Factory boss (desktop)

**5 / 6 / 5 / 7 / 6 / 6**

- **Motivation:** The pricing sliders and per-group loss-ratio bars give me something to tune, but after four quarters the backlog grew and I had no clear next target, so I was not pulled to play another month.
- **Interface:** The sidebar is clear and the cartoon claim stories are easy to read. The Claims desk tiles and the long text-line layout are dense, and the Undo button appears with no explanation.
- **Fun:** Watching the claim picture stories is fun for a few clicks; the pricing faces and the random cards feel more like reading than playing.
- **Good to look at:** Bright cartoon street and claim illustrations are nice and friendly, and the flood picture reads well.
- **Easy to use:** Pricing sliders with the market baseline and 5% steps are easy to use. Finding the next action from the Claims desk is less clear.
- **Clear:** Loss ratio aims (60 to 70) are well explained. The claims tiles and paid counts do not match the story text.
- **One more month?** A clear target on the Claims desk, such as a backlog number that I can drive down, would make me want to play one more month.
- **Bored when:** Claims desk after the first two quarters, where I just watched the open count go up while answering random cards.
- **Wishes:** A backlog target or trend arrow on the Claims desk tile; One-line explanation next to Undo; A linked-claims view that groups claims from the same flood or supplier; Quick link from a liability product to its open claims.

### P50: Claims detective on a phone (phone)

**6 / 5 / 6 / 7 / 5 / 6**

- **Motivation:** The claim stories are the hook: a mosquito, a timeline, a reinsurer share. But the desk sits on a long scroll of tiles and a table, and I ran out of cases to open quickly, so I could not see a clear next step.
- **Interface:** The tiles and picture cards are clear enough, but the filters are buried under the cards and only show after 'See all' is tapped. Control numbers moved after a dismissed tip and a tap landed on the wrong filter, which made me distrust the screen.
- **Fun:** Opening a story is fun for a moment. The filter and table work is not, because there is no sense of solving anything.
- **Good to look at:** Bright illustrations and friendly status colours; the Open badge and DEV RUN overlap the cards a little on the phone.
- **Easy to use:** Filtering works once found, but the layout hides it and the Next month/Next quarter bar sits over the cards.
- **Clear:** Status words are clear. The filter order and what 'Still to pay' versus 'Not yet reported' mean for me were not obvious.
- **One more month?** Another case with a picture that I could solve, with a result I could see on the desk the same month.
- **Bored when:** Scrolling the table of 3,055 open claims with Product and Large claims filters; the rows look identical.
- **Wishes:** A short case-solving step per claim, where I choose what to check; Filters above the picture cards, collapsed by default; A list view that uses cards on a phone instead of a table.

### P55: Stubborn arguer (phone)

**5 / 5 / 5 / 5 / 6 / 6**

- **Motivation:** I can see why I would keep going: the goals and next product give a target. But the screens I visited are mostly tables and sliders, and nothing on them made me want to press on tomorrow.
- **Interface:** The text version is long and flat; sections like Coming next, Districts and Your company all run into each other. The picture popups in the screenshot are the most lively part, and they arrive mid-flow and block the screen.
- **Fun:** Overruling the game feels safe; the branch warning was the only moment of tension, and then nothing followed from it.
- **Good to look at:** The screenshot is clean, with a muted palette and comic-style pictures, but the rest of the screens are plain text blocks with few colours.
- **Easy to use:** Tapping a greyed item gives a clear reason in a popup, which helps. Slider numbers are small and the control numbers change after every command, so I had to look again each time.
- **Clear:** Each number has a short reason underneath, which is good. The branch popup contradicts the dashboard on the capital demand, which made me doubt the numbers.
- **One more month?** The next product and next district permit gave me a target, so I would play one more month to hit level 24. But that is about the number, not the screens.
- **Bored when:** The Pricing desk with the sliders for each customer group: many rows of numbers and small buttons, with no sense of what to do next.
- **Wishes:** A one-line summary of what changed after each action, not just the new numbers; Clear next-step buttons on greyed-out cards such as Balanced and Bold; A map or picture of my company in the main view, with colour for healthy and worrying states.

### P56: Goal chaser (phone)

**6 / 5 / 6 / 6 / 5 / 6**

- **Motivation:** The goal cards tell me where I stand and the points I would gain, which keeps me going. I got bored in the pricing desk where nothing changed quickly. Pop-ups that cover controls make me want to close the game.
- **Interface:** The goal card gives the status, but the notices stack over the controls, and a click on a covered control fails with no clear reason. The dashboard shows a 98% combined ratio while the goal shows 109.1%, which made me doubt the numbers.
- **Fun:** Rewards and the next product give a reason to push on, but the choices are small.
- **Good to look at:** Clean and friendly, with a face-based pricing tip and coloured chips for each product.
- **Easy to use:** The pricing sliders are reachable only when no note covers them, and I had to guess how to move past the covered area.
- **Clear:** Goal wording is plain. Two numbers for the same ratio on one screen are hard to reconcile.
- **One more month?** Yes, if the board goals stay visible and a goal I am behind on shows a clear next step to fix it.
- **Bored when:** The Pricing desk after the sliders stopped responding, sitting under the floating claim note.
- **Wishes:** A 'Fix this goal' button next to each Behind goal that opens the matching screen; Notes that dismiss themselves or move out of the way of the controls; One combined ratio figure on each screen, labelled with its period.

## Wishes not built yet

- Words inside the Glossary that open each other, and a search box.
- A countdown and a rescue plan before the licence is lost.
- A totals row in the quarterly table.
- A picture of what a new district would bring before you open it.
- A goal for the claims backlog.

## Reports that were wrong or meant to be so

- Old company's cash and capital changed after switching back
- Quarter table rows do not match the 'Insurance result' column exactly
- Undo button rewinds a whole month with no clear warning in the main bar
- New company and old company have identical names, so saves are indistinguishable
- Segamat claim wording is unclear for a farmer
- Greater JB detail is a flat text list, no map feel
- Fund year table does not obviously add up with a 90% surplus share
- Open claims backlog keeps growing while I only watched
- Dismissing the tip shifts control numbers and a stray tap selected Rejected
- Map flood overlay not checked before quarters ran
- Takaful home card has a button labelled 'undefined'
- Branch popup warns of a regulator capital demand that never appears
- Pricing screen 'Watch it' note disagrees with the loss ratio aim shown beside it
- Ravi's 2031 crash choice reads as both drivers losing out
- Reward effects not checked on the dashboard after picking
- Buy for Travel licence still listed after clicking buy
- Solvency letter contradicts dashboard
- Ended partner still says 'You can change this again in Apr 2036' with a Details button and no sign option
- Filter controls are hidden below the picture cards on a phone
- Tip banner repeats on every screen and blocks the top of the page
- Settings changes applied and persisted between calls
- Opening pop-up blocks the start-new-company command
- Capital fell by RM 1.65m while the quarter reported profit
- Profitability text says making money at combined ratio 98%
- Bottom of the whole-state map is hidden under the NEWS ticker
- Misspelt 'Newsletter' in inbox heading
- Claim story popup works and reads well
- Board goal 'Grow customers by 5%' shows +0% although customers nearly doubled
- Game ends with GAME OVER and no warning or explanation after a quarter
- Johor map: district labels collide with dots and each other
- Reward line missing a colon or 'as' before the list
- Product filter works, Large claims tick filters the table
- Next goal box stuck at level 24 after reaching level 29
- Bold style accepted despite a capital shortfall warning
- Race scoreboard says I am winning while the league table ranks me 4th
- Johor map side tab overlaps the right edge of the Pricing desk
- Pop-up note covers the pricing sliders and the Set all to market button
- Yearly race headline names Seri Mahkota, but the rivals panel says the race is against Madam Helena
- Expense ratio definition includes reinsurance cost, which the Reinsurance entry treats as separate
- Stray space before full stop on Reinsurance screen
- Loss ratio figures contradict each other across screens
- Monthly picture popup blocks the screen with no skip for the stated reason
- Claim story says the claim should close, but the desk still lists it as open
- Batu Pahat opening cost is not explained before the click
- Training grant reward is a one-off RM cash bonus offered again at a later level
- Dashboard combined ratio (89%) does not match the league table (83%)
- Claim story pop-up has no way to investigate or decide
- Greyed invest style not explained in the Balanced/Bold cards
- Experienced drivers at the floor price shows a huge loss with no clear warning
- Popup covers the page after opening saves
- Segamat permit warning contradicts my level
- Small "more" links and tip-text are hard to read
- Retakaful lever cost not visible from the fee lever
- Max premiums cut the customer book by more than half in one year
- Load error stays on screen after cancelling the paste pop-up
- Licence 'Engineering / construction' shows 'Level 100' while the player is at level 103 and can buy it
- Losing money every quarter with random answers
- Yield percentage does not match money earned on invested cash
- Floating toast hides the Next month/quarter buttons
- Claims team 92% busy shows 'Best size: 12' while the pop-up copy says 'No queue'
- Goal targets shift each year without warning
- Menu drawer covers the top-bar buttons while open
- Price boxes clamp silently, no warning for negative or huge values
- No crop or agriculture product screen found
- Reinsurance returns look thin next to the premium paid
