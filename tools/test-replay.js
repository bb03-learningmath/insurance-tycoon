/* Replay must be exact: same seed + same decisions = same result.  node tools/test-replay.js */
const { load } = require('./load-engine'); const IT = load();
const s = IT.game.newGame({ seed: 5 });
IT.game.playMonth(s);                       // Jan, snapshot at t=0
IT.game.setPrice(s, 'car', 0, 3000);        // mid-quarter price change
IT.game.playMonth(s);
IT.game.dev.triggerEvent(s, 'flood');       // dev action mid-quarter
IT.game.setPrice(s, 'car', 1, 1500);
IT.game.playMonth(s); IT.game.playMonth(s); // into next quarter
IT.game.setPrice(s, 'car', 2, 900);
const r = IT.game.replayQuarter(s);
console.log('t', s.t, r.state.t, 'cash', Math.round(s.cash), Math.round(r.state.cash), 'rng', s.rng === r.state.rng, 'price', r.state.products.car.segments[2].price);
const r2 = IT.game.replayQuarter(r.state);
console.log('again identical:', Math.round(r2.state.cash) === Math.round(s.cash));
process.exitCode = (Math.round(r.state.cash) === Math.round(s.cash) && s.rng === r.state.rng && Math.round(r2.state.cash) === Math.round(s.cash)) ? 0 : 1;

// A decision card answered mid-quarter must replay exactly too
{
  const g = IT.game.newGame({ seed: 11 });
  while (g.t < 60 && !g.dilemma) { if (g.t % 3 === 0) IT.bot.adjustPrices(g, 'sensible'); IT.game.playMonth(g); }
  if (!g.dilemma) { console.log('no decision card in 5 years: FAIL'); process.exitCode = 1; }
  else {
    // move to the start of a quarter-aligned replay window, then decide
    const id = g.dilemma.id, choice = IT.dilemmas.def(id).choices.length - 1;
    IT.game.chooseDilemma(g, choice);
    IT.game.playMonth(g);
    const rr = IT.game.replayQuarter(g);
    const ok = rr && Math.round(rr.state.cash) === Math.round(g.cash) && rr.state.rng === g.rng && rr.state.dilemmaLog.length === g.dilemmaLog.length;
    console.log('decision', id, 'choice', choice, 'replay identical:', ok);
    if (!ok) process.exitCode = 1;
  }
}

// Opening a district mid-quarter must replay exactly too
{
  const g = IT.game.newGame({ seed: 21 });
  g.level = IT.CONFIG.districtPermitLevels[0]; g.cp = IT.CONFIG.levelThresholds[g.level - 1]; g.cash += 5e6;   // enough for a permit and the fee
  IT.game.playMonth(g);
  const r = IT.game.openDistrict(g, 'pontian');
  IT.game.playMonth(g); IT.game.playMonth(g); IT.game.playMonth(g);
  const rr = IT.game.replayQuarter(g);
  const ok = r.ok && rr && IT.districts.isOpen(rr.state, 'pontian') && Math.round(rr.state.cash) === Math.round(g.cash) && rr.state.rng === g.rng;
  console.log('district opened:', r.ok, 'replay identical:', ok);
  if (!ok) process.exitCode = 1;
}

// Changing the investment style mid-quarter must replay exactly too (iteration 19)
{
  const g = IT.game.newGame({ seed: 31 });
  g.level = IT.CONFIG.investments.unlockLevel; g.cp = IT.CONFIG.levelThresholds[g.level - 1];
  IT.game.playMonth(g);
  const ok1 = IT.game.setInvestStyle(g, 'bold');
  const twice = IT.game.setInvestStyle(g, 'balanced');   // not allowed in the same quarter
  IT.game.playMonth(g); IT.game.playMonth(g); IT.game.playMonth(g);
  const rr = IT.game.replayQuarter(g);
  const ok = ok1 && !twice && rr && rr.state.invest.style === 'bold' && Math.round(rr.state.cash) === Math.round(g.cash) && rr.state.rng === g.rng;
  console.log('investment style changed:', ok1, 'second change refused:', !twice, 'replay identical:', ok);
  if (!ok) process.exitCode = 1;
}

// Changing reserve strength mid-quarter, through a December audit, must replay exactly too (iteration 20)
{
  const g = IT.game.newGame({ seed: 41 });
  for (let i = 0; i < 10; i++) IT.game.playMonth(g);         // Nov, mid-quarter
  const ok1 = IT.game.setReserveStrength(g, 'optimistic');
  const twice = IT.game.setReserveStrength(g, 'cautious');   // not allowed in the same quarter
  IT.game.playMonth(g); IT.game.playMonth(g);   // Nov and Dec (the audit), all in the replayed quarter
  const rr = IT.game.replayQuarter(g);
  const ok = ok1 && !twice && rr && rr.state.oversight.audits.length === g.oversight.audits.length && rr.state.oversight.strength === g.oversight.strength &&
    Math.round(rr.state.cash) === Math.round(g.cash) && Math.round(rr.state.finance.reserves) === Math.round(g.finance.reserves) && rr.state.rng === g.rng;
  console.log('reserve strength changed:', ok1, 'second change refused:', !twice, 'audit', JSON.stringify(g.oversight.audits[0]), 'replay identical:', ok);
  if (!ok) process.exitCode = 1;
}

// Signing a sales partner and leading a shared risk mid-quarter must replay exactly too (iteration 21)
{
  const g = IT.game.newGame({ seed: 51 });
  g.level = 80; g.cp = IT.CONFIG.levelThresholds[g.level - 1]; g.cash += 3e8;   // enough for the marine cargo licence
  IT.game.buyLicence(g, 'marine');
  // play until a co-insurance offer arrives (other decision cards get their default answer)
  let n = 0;
  while (n++ < 120 && !(g.dilemma && g.dilemma.id === 'coins_offer')) { if (g.dilemma) IT.game.chooseDilemma(g, IT.dilemmas.def(g.dilemma.id).def || 0); IT.game.playMonth(g); }
  const offered = !!(g.dilemma && g.dilemma.id === 'coins_offer');
  if (offered) IT.game.chooseDilemma(g, 0);                 // lead it
  const ok1 = IT.game.setSalesPartner(g, 'dealers', true);
  const twice = IT.game.setSalesPartner(g, 'dealers', false);   // not allowed in the same quarter
  IT.game.playMonth(g);
  const rr = IT.game.replayQuarter(g);
  const ok = offered && ok1 && !twice && rr && IT.partners.signed(rr.state, 'dealers') && rr.state.partners.deals.length === g.partners.deals.length &&
    g.partners.deals.some(d => d.role === 'lead') && Math.round(rr.state.cash) === Math.round(g.cash) && rr.state.rng === g.rng;
  console.log('offer after', n, 'months:', offered, 'sales partner signed:', ok1, 'second change refused:', !twice, 'replay identical:', ok);
  if (!ok) process.exitCode = 1;
}

// Staff changes mid-quarter (auto-staff off, a bigger claims team, an IT system) must replay exactly too (iteration 22)
{
  const g = IT.game.newGame({ seed: 61 });
  g.cash += 2e6;                                          // enough for the first IT system (before the replayed quarter)
  for (let i = 0; i < 13; i++) IT.game.playMonth(g);      // into February; the replayed quarter starts in January
  const a = IT.game.setAutoStaff(g, false);
  const b = IT.game.setTeam(g, 'claims', g.ops.teams.claims.n + 3);
  const before = g.ops.teams.claims.n;
  const c = IT.game.buyIT(g);
  IT.game.playMonth(g); IT.game.playMonth(g);            // to the end of the quarter (the new handlers are still on their way)
  const rr = IT.game.replayQuarter(g);
  const ok = a && b && c && rr && rr.state.ops.auto === false && g.ops.teams.claims.n + IT.ops.pending(g, 'claims') === before + 3 && rr.state.ops.teams.claims.n === g.ops.teams.claims.n && IT.ops.pending(rr.state, 'claims') === IT.ops.pending(g, 'claims') && !!rr.state.ops.it.building &&
    Math.round(rr.state.cash) === Math.round(g.cash) && rr.state.rng === g.rng;
  console.log('auto-staff off:', a, 'claims team grown:', b, 'IT bought:', c, 'handlers', g.ops.teams.claims.n, 'replay identical:', ok);
  if (!ok) process.exitCode = 1;
}

// A December (rivals pick next year's prices, the board sets its goals) must replay exactly too
{
  const g = IT.game.newGame({ seed: 31 });
  while (g.t < 21) { if (g.t % 3 === 0) IT.bot.adjustPrices(g, 'sensible'); IT.game.playMonth(g); }   // snapshot at t=21 (October)
  IT.game.setPrice(g, 'car', 0, g.products.car.segments[0].price + 50);
  IT.game.playMonth(g); IT.game.playMonth(g); IT.game.playMonth(g); IT.game.playMonth(g);
  const rr = IT.game.replayQuarter(g);
  const goals = s => JSON.stringify(s.board) + JSON.stringify(s.rivals.list);
  const ok = rr && Math.round(rr.state.cash) === Math.round(g.cash) && rr.state.rng === g.rng && goals(rr.state) === goals(g) && g.board.goals.length === 3 && g.board.year === 2;
  console.log('December: board goals', g.board.goals.map(x => x.k).join('/'), 'rival stances', g.rivals.list.map(r => r.stance).join('/'), 'replay identical:', ok);
  if (!ok) process.exitCode = 1;
}

// Takaful choices made mid-quarter must replay exactly too
{
  const g = IT.game.newGame({ seed: 41 });
  while (g.t < 126) { if (g.t % 3 === 0) { IT.bot.adjustPrices(g, 'sensible'); IT.bot.planActions(g, 'sensible'); } IT.game.playMonth(g); }
  if (!IT.takaful.active(g)) { g.level = Math.max(g.level, 50); g.cash += 3e7; IT.progression.unlock(g, 'tcar'); }
  IT.game.playMonth(g); IT.game.playMonth(g); IT.game.playMonth(g);   // t=129: a quarter starts, snapshot taken
  IT.game.playMonth(g);
  const a = IT.game.setTakaful(g, 'fee', 0.35), b = IT.game.setTakaful(g, 'retakaful', 'strong'), c = IT.game.setTakaful(g, 'fee', 0.15);
  IT.game.playMonth(g); IT.game.playMonth(g);
  const rr = IT.game.replayQuarter(g);
  const ok = rr && Math.round(rr.state.cash) === Math.round(g.cash) && rr.state.rng === g.rng && rr.state.takaful.fund === g.takaful.fund && rr.state.takaful.fee === 0.35 && rr.state.takaful.re === 'strong';
  console.log('takaful: fee set', a, 'retakaful set', b, 'second fee change refused', !c, 'fund', g.takaful.fund, 'replay identical:', ok);
  if (!ok || !a || !b || c) process.exitCode = 1;
}

// Signing a big claim mid-quarter (each of the three choices) must replay exactly too (iteration 34)
for (const ch of ['pay', 'inv', 'offer']) {
  const g = IT.game.newGame({ seed: 71 });
  let n = 0;
  while (n++ < 60 && !(IT.signoff.view(g) && g.t % 3 !== 0)) { if (g.dilemma) IT.game.chooseDilemma(g, IT.dilemmas.def(g.dilemma.id).def || 0); IT.game.playMonth(g); }
  const row = IT.game.signClaim(g, ch), again = IT.game.signClaim(g, ch);   // the second press finds nothing to sign
  IT.game.playMonth(g);
  const rr = IT.game.replayQuarter(g);
  const ok = row && !again && rr && Math.round(rr.state.cash) === Math.round(g.cash) && rr.state.rng === g.rng && JSON.stringify(rr.state.signoff) === JSON.stringify(g.signoff);
  console.log('claim signed:', ch, 'after', n, 'months, replay identical:', !!ok);
  if (!ok) process.exitCode = 1;
}

// Picking a level reward mid-quarter must replay exactly too (iteration 37)
{
  const g = IT.game.newGame({ seed: 91 });
  let n = 0;
  while (n++ < 60 && !(IT.ladder.waiting(g).length && g.t % 3 === 1)) IT.game.playMonth(g);
  const w = IT.ladder.waiting(g)[0], id = w.options[w.options.length - 1].id;
  const bad = IT.game.pickReward(g, w.level, 'nothing'), res = IT.game.pickReward(g, w.level, id), again = IT.game.pickReward(g, w.level, id);
  IT.game.playMonth(g);
  const rr = IT.game.replayQuarter(g);
  const ok = res && !bad && !again && rr && Math.round(rr.state.cash) === Math.round(g.cash) && rr.state.rng === g.rng && JSON.stringify([rr.state.picks, rr.state.mods, rr.state.voucher]) === JSON.stringify([g.picks, g.mods, g.voucher]);
  console.log('level reward picked:', id, 'at level', w.level, 'second pick refused:', !again, 'replay identical:', !!ok);
  if (!ok) process.exitCode = 1;
}

// Your own mix of board goals, and a December race with Madam Helena, must replay exactly too (iteration 38)
{
  const g = IT.game.newGame({ seed: 101 });
  while (g.t < 11) IT.game.playMonth(g);
  g.people.seen.helena_hello = [5, 0, 1];
  IT.game.playMonth(g);                                          // December: the race, and January's offers
  const O = IT.board.offers(g), off = O.filter(o => !o.on), on = O.filter(o => o.on);
  const picks = [{ k: 'cr', hard: true }, { k: on[1].k }, { k: (off[0] || on[2]).k, hard: !!(off[0] || on[2]).hard }];
  const wrong = IT.game.setGoals(g, picks.slice(0, 2)) || IT.game.setGoals(g, [picks[1], picks[1], picks[2]]) || IT.game.setGoals(g, [{ k: 'cr' }, { k: 'x' }, picks[1]]);
  const good = IT.game.setGoals(g, picks), raced = g.nemesis.wins + g.nemesis.losses === 1;
  IT.game.playMonth(g);
  const late = IT.game.setGoals(g, picks);                       // February: too late
  IT.game.playMonth(g);
  const rr = IT.game.replayQuarter(g);
  const ok = good && !wrong && !late && raced && rr && Math.round(rr.state.cash) === Math.round(g.cash) && rr.state.rng === g.rng && JSON.stringify([rr.state.board, rr.state.nemesis]) === JSON.stringify([g.board, g.nemesis]) && g.board.goals[0].cp === IT.CONFIG.board.cp.cr * 2;
  console.log('goals chosen:', g.board.goals.map(x => x.k + (x.hard ? '+' : '')).join('/'), 'wrong lists refused:', !wrong, 'too late refused:', !late, 'race run:', raced, 'replay identical:', !!ok);
  if (!ok) process.exitCode = 1;
}
