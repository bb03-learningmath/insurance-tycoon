/* =====================================================================
   HEADLESS SIMULATION
   Plays many complete games with the bot, no screens, and reports:
   how often the company goes bust, how fast levels are reached, and any
   bug flags. Use it after changing js/config.js.
     node tools/simulate.js --games 200 --years 20 [--style sensible|reckless|hold] [--seed 1]
   ===================================================================== */
'use strict';
const { load } = require('./load-engine');
const IT = load();

function arg(name, d) { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : d; }
const GAMES = Number(arg('games', 200)), YEARS = Number(arg('years', 20)), STYLE = arg('style', 'sensible');
const SEED0 = Number(arg('seed', 1));
const quiet = process.argv.includes('--quiet');
IT.bot.investStyle = arg('invest', 'balanced');   // safe | balanced | bold
IT.bot.reserveStrength = arg('reserves', 'normal');   // cautious | normal | optimistic
IT.bot.salesPartner = arg('partner', 'dealers');
IT.bot.goals = arg('goals', null);                       // board goals: hard | easy | (as set)
{ const pk = arg('pick', '0'); IT.bot.pick = pk === 'mixed' ? pk : Number(pk); }   // level rewards: 0, 1, 2 or mixed
IT.bot.buyIT = arg('it', 'yes') !== 'no';             // --it no: never buy IT systems
IT.bot.tkFee = arg('tk-fee') ? Number(arg('tk-fee')) : null;          // takaful wakalah fee, e.g. 0.35
IT.bot.tkShare = arg('tk-share') ? Number(arg('tk-share')) : null;    // participants' share of a surplus, e.g. 0.9
IT.bot.retakaful = arg('retakaful', null);                             // none | standard | strong
// --luck off: no market moods, cost jumps or good/bad years; --luck mood|jumps|years: only that one (to compare)
const LUCK = arg('luck', 'on');
if (LUCK === 'off') IT.CONFIG.luck = null;
else if (LUCK !== 'on') {
  const Lk = IT.CONFIG.luck;
  if (LUCK !== 'mood') Lk.cycle.firstYear = 1e9;
  if (LUCK !== 'jumps') Lk.jumps.chance = 0;
  if (LUCK !== 'years') Lk.yearLuck = Object.assign({}, Lk.yearLuck, { sd: 0 });
}
IT.bot.staff = arg('staff', 'auto');                   // auto | lean | generous      // dealers | bank | online | none
if (process.argv.includes('--no-districts')) IT.CONFIG.districtPermitLevels = [];   // compare: never expand beyond JB and Kulai

const t0 = Date.now();
let bust = 0; const invYears = [], invShare = []; const pa = { lead: 0, follow: 0, pass: 0, prem: 0, claims: 0, asks: 0, left: 0, books: 0, bookCost: 0, levy: 0, poolLoss: 0, signedEnd: 0 };
const opx = { months: 0, sat: 0, backlog: 0, salesCap: 0, staff: 0, prem: 0, re: 0, claimsN: 0, salesN: 0, it: 0 };
const ov = { audits: 0, objections: 0, inspections: 0, clean: 0, warnings: 0, fines: 0, fineGames: 0 }; const bustYears = [], levelMonths = {}, unlockMonths = {}, flags = {}, finalLevels = [], finalCapital = [], crs = [], grades = {};
const nm = { w: 0, l: 0 };
const flagExamples = [], districtMonths = {};
const tk = { games: 0, at: [], contrib: 0, fees: 0, refund: 0, opShare: 0, lent: 0, repaid: 0, qardEnd: 0, years: 0, surplusYears: 0, lentYears: 0, customers: 0 };
const lk = { moods: { soft: [], normal: [], hard: [] }, jumps: 0, years: 0, luckyNotes: 0, unluckyNotes: 0 };
const rv = { overtook: {}, finalRank: {}, goals: 0, met: 0, years: 0, allMet: 0, lifted: 0, kinds: {} };
for (let g = 0; g < GAMES; g++) {
  const s = IT.game.newGame({ seed: SEED0 * 100000 + g });
  let lastLevel = 1, yrRet = 0;
  while (s.t < YEARS * 12 && !s.flags.gameOver) {
    if (s.t % 3 === 0) { IT.bot.adjustPrices(s, STYLE); IT.bot.planActions(s, STYLE); }
    const r = IT.turn.playMonth(s);
    if (s.level > lastLevel) { for (let l = lastLevel + 1; l <= s.level; l++) (levelMonths[l] = levelMonths[l] || []).push(s.t); lastLevel = s.level; }
    r.flags.forEach(f => { flags[f.code] = (flags[f.code] || 0) + 1; if (flagExamples.length < 10) flagExamples.push('game ' + g + ' ' + IT.reports.monthLabel(f.t) + ': ' + f.msg); });
    if (r.record) { yrRet = (yrRet || 0) + (r.record.investRate || 0); const m = r.record; opx.months++; opx.sat += m.satisfaction; if (m.backlog > 0) opx.backlog++; if (m.salesFactor < 0.999) opx.salesCap++; opx.staff += m.staff; opx.prem += m.premium; opx.re += m.reCost || 0; }
    if (r.year) { invYears.push(yrRet); yrRet = 0; if (r.year.premium > 0) invShare.push((r.year.invest || 0) / r.year.premium); crs.push(r.year.cr); if (r.year.luck) { const L = r.year.luck; lk.years++; (lk.moods[L.mood] || []).push(r.year.cr); lk.jumps += L.jumps.length; lk.luckyNotes += L.lucky.length; lk.unluckyNotes += L.unlucky.length; } grades[r.year.grade.letter] = (grades[r.year.grade.letter] || 0) + 1;
      const b = r.year.board; if (b) { rv.years++; rv.goals += b.of; rv.met += b.met; if (b.allMet) rv.allMet++; if (b.lifted) rv.lifted++; b.goals.forEach(x => { const k = x.k; const e = rv.kinds[k] || (rv.kinds[k] = [0, 0]); e[0]++; if (x.met) e[1]++; }); } }
  }
  Object.keys(s.products).forEach(k => { const u = s.products[k].unlockedAt; if (s.products[k].active && u > 0) (unlockMonths[k] = unlockMonths[k] || []).push(u); });
  Object.keys(s.districts || {}).forEach(k => { const d = s.districts[k]; if (d.open && d.at > 0) (districtMonths[k] = districtMonths[k] || []).push(d.at); });
  if (s.oversight) { const o = s.oversight; ov.audits += o.audits.length; ov.objections += o.audits.filter(a => !a.clean).length; ov.inspections += o.inspections.length;
    ov.clean += o.inspections.filter(i => i.result === 'clean').length; ov.warnings += o.inspections.filter(i => i.result === 'warning').length; ov.fines += o.inspections.filter(i => i.result === 'fine').length; if (o.fines > 0) ov.fineGames++; }
  if (s.ops) { opx.claimsN += s.ops.teams.claims.n; opx.salesN += s.ops.teams.sales.n; opx.it += s.ops.it.level; }
  if (s.partners) { const q = s.partners, st = q.stats; pa.lead += st.lead; pa.follow += st.follow; pa.pass += st.pass; pa.prem += st.prem; pa.claims += st.claims;
    pa.asks += st.asks; pa.left += st.left; pa.books += q.books.length; pa.bookCost += q.books.reduce((a, b) => a + b.cost, 0); pa.levy += q.pool.levy; pa.poolLoss += q.pool.losses;
    if (Object.keys(q.sales).length) pa.signedEnd++; }
  if (s.takaful && s.products.tcar && s.products.tcar.active) { const t = s.takaful; tk.games++; tk.at.push(s.products.tcar.unlockedAt); tk.qardEnd += t.qard;
    tk.customers += IT.takaful.keys().reduce((a, k) => a + IT.products.productPolicies(s, k), 0);
    t.log.forEach(e => { tk.years++; tk.contrib += e.contrib; tk.fees += e.fee; tk.refund += e.refund; tk.opShare += e.opShare; tk.lent += e.lent; tk.repaid += e.repaid; if (e.refund > 0) tk.surplusYears++; if (e.lent > 0) tk.lentYears++; }); }
  if (s.rivals) { Object.keys(s.rivals.overtaken).forEach(id => (rv.overtook[id] = rv.overtook[id] || []).push(s.rivals.overtaken[id])); const rk = IT.rivals.yourRank(s); rv.finalRank[rk] = (rv.finalRank[rk] || 0) + 1; }
  if (s.flags.gameOver) { bust++; bustYears.push(s.flags.gameOverAt / 12); }
  if (s.nemesis) { nm.w += s.nemesis.wins; nm.l += s.nemesis.losses; }
  finalLevels.push(s.level); finalCapital.push(s.cash - s.finance.reserves);
}
const ms = Date.now() - t0;
const med = a => { if (!a.length) return NaN; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const pct = (a, q) => { if (!a.length) return NaN; const b = a.slice().sort((x, y) => x - y); return b[Math.floor((b.length - 1) * q)]; };
const yrs = m => isNaN(m) ? '  -  ' : (m / 12).toFixed(1).padStart(5);
const out = [];
setTimeout(() => console.log(`Yearly race with Madam Helena: won ${nm.w} of ${nm.w + nm.l}`), 0);
out.push(`Games: ${GAMES} x ${YEARS} years, bot style "${STYLE}", investing ${IT.bot.investStyle}, reserves ${IT.bot.reserveStrength}, ${ms} ms (${(ms / GAMES).toFixed(0)} ms/game)`);
out.push(`Went bust: ${bust} (${(100 * bust / GAMES).toFixed(1)}%)` + (bust ? `, median year ${med(bustYears).toFixed(1)}` : ''));
out.push(`Final level: median ${med(finalLevels)}, min ${Math.min(...finalLevels)}, max ${Math.max(...finalLevels)}`);
out.push(`Final capital: median RM ${(med(finalCapital) / 1e6).toFixed(1)}m`);
out.push(`Yearly combined ratio: median ${(med(crs) * 100).toFixed(1)}%   grades: ${JSON.stringify(grades)}`);
const avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
out.push(`Final capital: average RM ${(avg(finalCapital) / 1e6).toFixed(1)}m`);
out.push(`Investments: average yearly return ${(avg(invYears) * 100).toFixed(1)}% (median ${(med(invYears) * 100).toFixed(1)}%), worst year ${(Math.min(...invYears) * 100).toFixed(1)}%; investment income ${(med(invShare) * 100).toFixed(1)}% of premium (median year)`);
out.push(`Partners: co-insurance ${pa.lead} led, ${pa.follow} followed, ${pa.pass} passed; shared premium RM ${(pa.prem / 1e6).toFixed(1)}m, shared claims RM ${(pa.claims / 1e6).toFixed(1)}m (loss ratio ${pa.prem ? Math.round(pa.claims / pa.prem * 100) : 0}%); sales partner asks ${pa.asks}, left ${pa.left}, still signed at the end in ${pa.signedEnd} games; books bought ${pa.books} (RM ${(pa.bookCost / 1e6).toFixed(1)}m); motor pool levy RM ${(pa.levy / 1e6).toFixed(1)}m + losses RM ${(pa.poolLoss / 1e6).toFixed(1)}m`);
out.push(`Rivals: you overtake (games / median year) ${IT.CONFIG.rivals.list.map(r => r.short + ' ' + (rv.overtook[r.id] || []).length + '/' + yrs(med(rv.overtook[r.id] || [])).trim()).join(', ')}; final rank ${JSON.stringify(rv.finalRank)}`);
out.push(`Board: ${(rv.met / (rv.goals || 1) * 100).toFixed(0)}% of goals met; all met in ${(rv.allMet / (rv.years || 1) * 100).toFixed(0)}% of years (grade lifted in ${rv.lifted}); by goal ${Object.keys(rv.kinds).map(k => k + ' ' + Math.round(rv.kinds[k][1] / rv.kinds[k][0] * 100) + '% of ' + rv.kinds[k][0]).join(', ')}`);
out.push(`Takaful: licensed in ${tk.games} games (median ${yrs(med(tk.at)).trim()} yrs); per game: contributions RM ${(tk.contrib / (tk.games || 1) / 1e6).toFixed(1)}m, your fees RM ${(tk.fees / (tk.games || 1) / 1e6).toFixed(1)}m, surplus share RM ${(tk.opShare / (tk.games || 1) / 1e6).toFixed(1)}m, refunds to customers RM ${(tk.refund / (tk.games || 1) / 1e6).toFixed(1)}m, qard lent RM ${(tk.lent / (tk.games || 1) / 1e6).toFixed(2)}m (repaid ${(tk.repaid / (tk.games || 1) / 1e6).toFixed(2)}m, still owed at the end ${(tk.qardEnd / (tk.games || 1) / 1e6).toFixed(2)}m); surplus shared in ${Math.round(tk.surplusYears / (tk.years || 1) * 100)}% of years, qard lent in ${Math.round(tk.lentYears / (tk.years || 1) * 100)}%; ${Math.round(tk.customers / (tk.games || 1))} takaful customers at the end`);
out.push(`Luck: ${lk.years} years: soft market ${lk.moods.soft.length} (median CR ${(med(lk.moods.soft) * 100).toFixed(1)}%), normal ${lk.moods.normal.length} (${(med(lk.moods.normal) * 100).toFixed(1)}%), hard ${lk.moods.hard.length} (${(med(lk.moods.hard) * 100).toFixed(1)}%); claim cost jumps ${lk.jumps} (one per ${(lk.years / (lk.jumps || 1)).toFixed(1)} years); product-years noted lucky ${lk.luckyNotes}, unlucky ${lk.unluckyNotes}; middle 80% of yearly CRs ${(pct(crs, 0.1) * 100).toFixed(1)}-${(pct(crs, 0.9) * 100).toFixed(1)}%`);
out.push(`Operations: average satisfaction ${(opx.sat / opx.months).toFixed(1)}; claims queue in ${(opx.backlog / opx.months * 100).toFixed(1)}% of months; sales team full in ${(opx.salesCap / opx.months * 100).toFixed(1)}% of months; staff ${(opx.staff / opx.prem * 100).toFixed(1)}% and reinsurance ${(opx.re / opx.prem * 100).toFixed(1)}% of premium; at the end ${Math.round(opx.claimsN / GAMES)} claims handlers, ${Math.round(opx.salesN / GAMES)} underwriters, IT level ${(opx.it / GAMES).toFixed(1)} (averages)`);
out.push(`Oversight: ${ov.objections} audit objections in ${ov.audits} audits; ${ov.inspections} inspections (${ov.clean} clean, ${ov.warnings} warnings, ${ov.fines} fined at once); ${ov.fineGames} games paid a fine`);
out.push('Level reached (games reaching it / median year):');
// 200 levels: show every 10th, the chapter starts would crowd the list
for (let l = 10; l <= IT.CONFIG.levelThresholds.length; l += 10) { const a = levelMonths[l] || []; out.push(`  L${String(l).padStart(3)}: ${String(a.length).padStart(4)} games  ${yrs(med(a))} yrs`); }
out.push('Product bought (games / median year):');
IT.CONFIG.products.forEach(p => { if (p.key === 'car') return; const a = unlockMonths[p.key] || []; out.push(`  ${p.short.padEnd(18)} ${String(a.length).padStart(4)}  ${yrs(med(a))} yrs`); });
out.push('District opened (games / median year):');
IT.CONFIG.districts.forEach(d => { if (d.open) return; const a = districtMonths[d.key] || []; out.push(`  ${d.name.padEnd(18)} ${String(a.length).padStart(4)}  ${yrs(med(a))} yrs`); });
const fl = Object.keys(flags);
out.push('Bug flags: ' + (fl.length ? JSON.stringify(flags) : 'none'));
flagExamples.forEach(e => out.push('   ' + e));
console.log(out.join('\n'));
process.exitCode = fl.length ? 1 : 0;
