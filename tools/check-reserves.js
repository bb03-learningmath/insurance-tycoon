/* Long-tail check (iteration 16): are the reserves for claims not yet reported (IBNR) sensible?
   Plays games with every product and district open (developer setup) and the sensible bot's prices,
   then compares, for each long-tail product:
   - the IBNR estimate at each year-end (years 5-20) with the claims that really were still unreported;
   - the final cost of the claims from each accident year with that year's premium ("ultimate loss ratio").
   Usage: node tools/check-reserves.js [--games 10] [--products pl,prodl,pi,cyber,wc,eng]
   Fails (exit 1) if an IBNR estimate is below 0.6 or above 1.8 times the real unreported claims. */
'use strict';
const IT = require('./load-engine').load();
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const N = Number(arg('games', 10)), keys = arg('products', 'pl,prodl,pi,cyber,wc,eng').split(',');
const ult = {}, prem = {}, est = {}, real = {};
const add = (o, k, y, v) => { (o[k] = o[k] || {})[y] = (o[k][y] || 0) + v; };
const t0 = Date.now();
for (let g = 0; g < N; g++) {
  const s = IT.game.newGame({ seed: 700000 + g });
  s.level = 12; s.cash = 2e9; s.meta.dev = true;
  IT.districts.list().forEach(d => { s.districts[d.key] = { open: true, at: 0 }; });
  keys.forEach(k => IT.progression.unlock(s, k, true));
  while (s.t < 360 && !s.flags.gameOver) {
    if (s.t % 3 === 0) IT.bot.adjustPrices(s);
    const id0 = s.claims.nextId, r = IT.turn.playMonth(s), y = Math.floor((s.t - 1) / 12);
    // new claims are added at the end of the open list (cost after reinsurance, as reserved)
    for (let i = s.claims.open.length - 1; i >= 0 && s.claims.open[i].id >= id0; i--) { const c = s.claims.open[i]; add(ult, c.p, Math.floor(c.occ / 12), c.amt - c.rec); }
    Object.entries(r.record.byProduct || {}).forEach(([k, b]) => add(prem, k, y, b.premium));
    if (s.t % 12 === 0 && s.t >= 60 && s.t <= 240) keys.forEach(k => {
      const P = IT.products, pr = s.products[k]; let m = 0;
      pr.segments.forEach((sg, si) => { m += P.policiesIn(sg) * P.expectedClaimCost(s, k, si) / 12; });
      est[k] = (est[k] || 0) + m * P.get(k).reportLagMonths;
      real[k] = (real[k] || 0) + s.claims.open.filter(c => c.p === k && c.rep >= s.t).reduce((a, c) => a + c.amt - c.rec, 0);
    });
  }
}
const lr = (k, a, b) => { let u = 0, p = 0; for (let y = a; y <= b; y++) { u += (ult[k] || {})[y] || 0; p += (prem[k] || {})[y] || 0; } return p ? (u / p * 100).toFixed(1) + '%' : '-'; };
console.log(`${N} games x 30 years, ${Date.now() - t0} ms`);
console.log('product   reports after  ultimate loss ratio: years 3-10  11-20   IBNR estimate / real unreported');
let bad = 0;
keys.forEach(k => {
  const ratio = est[k] / real[k], ok = ratio >= 0.6 && ratio <= 1.8; if (!ok) bad++;
  console.log(`${k.padEnd(9)} ${String(IT.products.get(k).reportLagMonths).padStart(4)} months  ${lr(k, 2, 9).padStart(28)} ${lr(k, 10, 19).padStart(6)}   ${ratio.toFixed(2).padStart(5)}  ${ok ? 'ok' : 'OUT OF RANGE'}`);
});
process.exit(bad ? 1 : 0);
