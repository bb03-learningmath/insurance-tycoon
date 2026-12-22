/* Checks that every preset and every old save in tests/fixtures still
   loads and plays a full year without bug flags.
     node tools/test-saves.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { load, ROOT } = require('./load-engine');
const IT = load();
let bad = 0;
const files = fs.readdirSync(path.join(ROOT, 'presets')).filter(f => f.endsWith('.json')).map(f => 'presets/' + f)
  .concat(fs.readdirSync(path.join(ROOT, 'tests/fixtures')).filter(f => f.endsWith('.json')).map(f => 'tests/fixtures/' + f));
for (const f of files) {
  try {
    const st = IT.save.deserialize(fs.readFileSync(path.join(ROOT, f), 'utf8'));
    const flags = [];
    for (let i = 0; i < 12 && !st.flags.gameOver; i++) { if (st.t % 3 === 0) IT.bot.adjustPrices(st, 'sensible'); flags.push(...IT.turn.playMonth(st).flags); }
    const again = IT.save.deserialize(IT.save.serialize(st)); // round-trip
    if (again.t !== st.t || again.cash !== st.cash) throw new Error('save round-trip changed the game');
    // every product and district of today's game must work in an old save too
    const all = IT.save.deserialize(fs.readFileSync(path.join(ROOT, f), 'utf8'));
    if (!all.flags.gameOver) {
      IT.districts.list().forEach(d => IT.game.dev.openDistrict(all, d.key));
      IT.products.list().forEach(p => { if (!IT.products.isUnlocked(all, p.key)) IT.game.dev.unlock(all, p.key); });
      for (let i = 0; i < 12 && !all.flags.gameOver; i++) { if (all.t % 3 === 0) IT.bot.adjustPrices(all, 'sensible'); flags.push(...IT.turn.playMonth(all).flags); }
    }
    console.log((flags.length ? 'FLAGS' : 'ok   ').padEnd(6), f, flags.length ? JSON.stringify(flags.slice(0, 3)) : '', st.flags.gameOver ? '(game over, expected for nearbust)' : '');
    if (flags.length) bad++;
  } catch (e) { bad++; console.log('FAIL  ', f, e.message); }
}
// nothing about a claim may get lost in a save: compare every open claim before and after
{
  const st = IT.save.deserialize(fs.readFileSync(path.join(ROOT, 'presets/level100.json'), 'utf8'));
  st.claims.open.slice(0, 5).forEach(c => { c.sh = true; });
  const norm = c => JSON.stringify(Object.keys(c).filter(k => c[k]).sort().map(k => [k, c[k]]));
  const back = IT.save.deserialize(IT.save.serialize(st));
  const lost = st.claims.open.filter((c, i) => norm(c) !== norm(back.claims.open[i])).length;
  console.log(lost ? 'FAIL   ' + lost + ' claims changed by saving' : 'ok     every claim detail survives saving (' + st.claims.open.length + ' open claims)');
  if (lost) bad++;
}
process.exitCode = bad ? 1 : 0;
