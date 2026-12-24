/* =====================================================================
   WHOLE CAREERS without the page: random but legal decisions, many years.
   Checks: crashes, self-checks, numbers that are not finite, and that a
   game that was saved and loaded goes on exactly like one that was not.
     node playtest/careers.js [seconds] [first-seed] [step] [years]
   ===================================================================== */
'use strict';
const IT = require('../tools/load-engine.js').load();
const [secs, first, step, years] = [2, 3, 4, 5].map((i, k) => Number(process.argv[i]) || [50, 0, 1, 40][k]);
const G = IT.game, clean = s => JSON.stringify(JSON.parse(IT.save.serialize(s, 'x')).state).replace(/"playedAt":\d+/g, '');
const all = {}; let games = 0, months = 0, bust = 0, checks = 0;
const note = (k, seed, t, x) => { const key = k + ' ' + String(x).replace(/\d+/g, '#').slice(0, 120); (all[key] = all[key] || { n: 0, ex: `seed ${seed} month ${t}: ${String(x).slice(0, 300)}` }).n++; };
const finite = (o, p, seed, t) => { for (const k in o) { const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) note('not finite', seed, t, p + '.' + k); else if (v && typeof v === 'object') finite(v, p + '.' + k, seed, t); } };
const end = Date.now() + secs * 1000;
for (let seed = first; Date.now() < end; seed += step) {
  let x = (seed * 7919 + 17) >>> 0; const rnd = () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296, pick = a => a[Math.floor(rnd() * a.length)];
  const wild = seed % 4 === 0, busy = 0.1 + 0.3 * (seed % 3), s = G.newGame({ seed, companyName: 'C' + seed }); let twin = null;
  try {
    while (s.t < years * 12 && !s.flags.gameOver) {
      if (s.t % 3 === 0) IT.bot.adjustPrices(s, 'sensible');
      if (rnd() < busy) {
        const keys = IT.products.activeKeys(s), k = pick(keys), n = s.products[k].segments.length;
        const acts = [() => wild && G.setPrice(s, k, Math.floor(rnd() * n), IT.products.marketPrice(s, k, 0) * (0.3 + 2 * rnd())),
          () => G.setReinsurance(s, pick(IT.CONFIG.reinsurance.map ? IT.CONFIG.reinsurance.map(o => o.id) : Object.keys(IT.CONFIG.reinsurance.options || { none: 1 }))),
          () => G.setInvestStyle(s, pick(['safe', 'balanced', 'bold'])), () => G.setReserveStrength(s, pick(['cautious', 'normal', 'optimistic'])),
          () => G.setAutoStaff(s, rnd() < 0.8), () => G.setTeam(s, pick(['claims', 'sales']), Math.floor(rnd() * 12)), () => G.buyIT(s),
          () => IT.CONFIG.products.forEach(p => { if (!s.products[p.key].active && rnd() < 0.5) G.buyLicence(s, p.key); }),
          () => IT.CONFIG.districts.forEach(d => { if (rnd() < 0.5) G.openDistrict(s, d.key); }),
          () => G.setTakaful(s, 'fee', pick([0.2, 0.25, 0.3, 0.35])), () => { const o = IT.board.canChoose(s) && IT.board.offers(s); if (o) G.setGoals(s, [o[0]].concat(o.slice(1).sort(() => rnd() - 0.5).slice(0, 2)).map(g => ({ k: g.k, hard: rnd() < 0.5 }))); }];
        for (let i = 0; i < 3; i++) pick(acts)();
      }
      IT.bot.planActions && rnd() < 0.7 && IT.bot.planActions(s, 'sensible');
      if (s.dilemma && rnd() < 0.9) G.chooseDilemma(s, Math.floor(rnd() * IT.dilemmas.view(s).choices.length));
      if (IT.signoff.view(s) && rnd() < 0.9) G.signClaim(s, pick(['pay', 'inv', 'offer']));
      if (s.t % 18 === 7) { twin = IT.save.deserialize(IT.save.serialize(s, 'x')); }      // the copy that went through a save
      IT.turn.playMonth(s); months++;
      if (twin) { const b = twin; twin = null; IT.turn.playMonth(b); checks++; const A = clean(s), B = clean(b); if (A !== B) { let i = 0; while (A[i] === B[i]) i++; note('SAVE CHANGES GAME', seed, s.t, A.slice(Math.max(0, i - 70), i + 40) + ' <> ' + B.slice(i, i + 40)); } }
      if (s.checks.length) { note('self-check', seed, s.t, JSON.stringify(s.checks[0])); s.checks = []; }
      if (s.t % 24 === 0) finite(s, 's', seed, s.t);
    }
  } catch (e) { note('CRASH', seed, s.t, e.message + ' ' + e.stack.split('\n').slice(1, 3).join(' ')); }
  games++; if (s.flags.gameOver) bust++;
}
console.log(`${games} careers, ${months} months, ${checks} save comparisons, ${bust} went bust`);
Object.entries(all).sort((a, b) => b[1].n - a[1].n).forEach(([k, v]) => console.log(`${v.n}x ${k}\n     ${v.ex}`));
process.exitCode = Object.keys(all).length ? 1 : 0;
