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
