# Summary

The full end-of-project summary will go here after iteration 12. For now, this file holds **ideas that are not built**, as the handover asks.

## Ideas not built (yet)

### Headcount, hiring and operations
*Raised by the owner after iteration 4. Not part of the handover.*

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
- Scope: about 2 iterations' worth of work, which would delay the agreed polish iterations 7–12.

**Recommendation:** build it after iteration 12 as its own milestone, with auto-staff on by default. Then balance, saves and replay can be tested properly, without rushing it into a polish iteration.

### Takaful (Islamic insurance)
Proposed by the owner; not built yet. Planned for after iteration 12 (version 2).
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
