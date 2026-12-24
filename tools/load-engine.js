/* Loads the game engine into Node exactly as the browser does
   (same files, same order), so tests run the real game code. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const FILES = [
  'js/config.js', 'js/config-office.js',
  'js/engine/rng.js', 'js/engine/products.js', 'js/engine/market.js', 'js/engine/claims.js',
  'js/engine/reinsurance.js', 'js/engine/investments.js', 'js/engine/districts.js', 'js/engine/reserves.js', 'js/engine/oversight.js', 'js/engine/partners.js', 'js/engine/takaful.js', 'js/engine/ops.js', 'js/engine/events.js', 'js/engine/luck.js', 'js/engine/ladder.js', 'js/engine/office.js', 'js/engine/progression.js', 'js/engine/rivals.js', 'js/engine/board.js',
  'js/engine/reports.js', 'js/engine/checks.js', 'js/engine/save.js', 'js/engine/people.js', 'js/engine/dilemmas.js', 'js/engine/signoff.js', 'js/engine/nemesis.js', 'js/engine/because.js', 'js/engine/bot.js',
  'js/engine/turn.js', 'js/engine/game.js'
];

function load() {
  if (globalThis.IT && globalThis.IT.game) return globalThis.IT;
  for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
  return globalThis.IT;
}
module.exports = { load, FILES, ROOT };
