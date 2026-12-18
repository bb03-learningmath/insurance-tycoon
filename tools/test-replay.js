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
