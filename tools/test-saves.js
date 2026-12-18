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
    console.log((flags.length ? 'FLAGS' : 'ok   ').padEnd(6), f, flags.length ? JSON.stringify(flags.slice(0, 3)) : '', st.flags.gameOver ? '(game over, expected for nearbust)' : '');
    if (flags.length) bad++;
  } catch (e) { bad++; console.log('FAIL  ', f, e.message); }
}
process.exitCode = bad ? 1 : 0;
