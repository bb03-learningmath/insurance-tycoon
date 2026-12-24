/* =====================================================================
   WORD CHECK (iteration 44) - too much text was the owner's first
   complaint, so it is measured. Counts the words a player can see (text
   inside pictures, folded text and plain numbers do not count):
     in view = without scrolling, on a 1440 x 900 screen;  all = the page.
     node tools/word-check.js [--presets start,level50] [--limit 0]
   Exit code 1 when a screen or pop-up is over its limit.
   GAME_ROOT=/other/copy checks another copy of the game.
   ===================================================================== */
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const ROOT = process.env.GAME_ROOT || path.join(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
// limits: [in view, whole page]; the Glossary is a book, and the Developer menu is not part of the game;
// Pricing repeats its few labels for each product and customer group, so its limit is higher
const LIMIT = { screen: [135, 330], popup: [75, 75] }, OWN = { pricing: [215, 245], inbox: [150, 330], month: [90, 90], quarter: [110, 110], year: [130, 330], signoff: [130, 130], dilemma: [120, 120] };
const SCREENS = ['dashboard', 'office', 'pricing', 'claims', 'ops', 'map', 'people', 'policies', 'reports', 'licences', 'reinsurance', 'invest', 'oversight', 'partners', 'takaful', 'inbox', 'saves'];
const POPUPS = {
  levelup: () => { const st = IT.App.state; IT.App.replaceModal({ type: 'level', res: { from: st.level - 1, to: st.level, levelUp: true, newlyAvailable: ['travel'], newPermits: 1, rewards: [] } }); },
  unlock: () => IT.App.replaceModal({ type: 'unlock', key: 'travel' }),
  district: () => IT.App.replaceModal({ type: 'district', key: 'pontian' }),
  month: () => { IT.game.playMonth(IT.App.state); IT.App.replaceModal({ type: 'month', n: 1 }); },
  quarter: () => { const st = IT.App.state; st.dilemma = null; IT.game.playQuarter(st); IT.App.replaceModal({ type: 'quarter', q: st.history.quarters.slice(-1)[0] }); },
  year: () => { const st = IT.App.state; let r; do { st.dilemma = null; if (st.signoff) st.signoff.pending = null; r = IT.game.playMonth(st); } while (!r.year); IT.App.replaceModal({ type: 'year', y: r.year, q: r.quarter }); },
  dilemma: () => { const st = IT.App.state; st.dilemma = null; IT.dilemmas.makePending(st, IT.dilemmas.def('helena_hello'), null); IT.App.replaceModal({ type: 'dilemma' }); },
  signoff: () => { const st = IT.App.state; if (!st.claims.open.some(x => x.st === 'O')) for (let i = 0; i < 2; i++) IT.game.playMonth(st); const c = st.claims.open.find(x => x.st === 'O'); st.signoff.pending = { id: c.id, t: st.t - 1, clues: [['bad', 0], ['good', 1]] }; IT.App.replaceModal({ type: 'signoff' }); }
};
function count(sel) {
  const root = document.querySelector(sel); if (!root) return null;
  let all = 0, view = 0; const w = document.createTreeWalker(root, 4);
  while (w.nextNode()) {
    const e = w.currentNode.parentElement, n = (w.currentNode.data.match(/\p{L}[\p{L}'’-]+/gu) || []).filter(x => x !== 'RM').length;
    if (!n || e.closest('svg,option,script,style,.sr-only') || !e.checkVisibility()) continue;
    all += n; const r = document.createRange(); r.selectNodeContents(w.currentNode); const b = r.getBoundingClientRect();
    if (b.top < innerHeight - 40 && b.bottom > 0) view += n;
  }
  return [view, all];
}
(async () => {
  const browser = await chromium.launch(), rows = [], bad = [];
  await Promise.all(arg('presets', 'start,level50').split(',').map(async pre => {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    page.on('pageerror', e => bad.push('PAGE ERROR ' + e.message));
    const go = async s => { await page.goto('about:blank'); await page.goto('file://' + path.join(ROOT, 'index.html') + `#preset=${pre}&dev=0&screen=${s}`); await page.waitForTimeout(250); };
    const add = (name, c, lim) => { const over = !c || c[0] > lim[0] || c[1] > lim[1]; rows.push([pre, name, c, over]); if (over && arg('limit', '1') !== '0') bad.push(`${pre} ${name}: ${c} (limit ${lim})`); };
    for (const s of SCREENS) { await go(s); await page.evaluate(() => { document.getElementById('modal-root').innerHTML = ''; }); add(s, await page.evaluate(count, 'main'), OWN[s] || LIMIT.screen); }
    for (const k in POPUPS) { await go('dashboard'); await page.evaluate(() => { IT.App.queue = []; }); await page.evaluate(`(${POPUPS[k]})()`); await page.waitForTimeout(350); add('pop-up ' + k, await page.evaluate(count, '.modal'), OWN[k] || LIMIT.popup); }
  }));
  await browser.close();
  rows.forEach(([p, n, c, o]) => console.log(`${o ? '!' : ' '} ${p.padEnd(8)} ${n.padEnd(16)} in view ${String(c && c[0]).padStart(5)}   all ${String(c && c[1]).padStart(5)}`));
  if (bad.length) { console.log('\nTOO MANY WORDS:\n' + bad.join('\n')); process.exit(1); }
  console.log(arg('limit', '1') === '0' ? 'Counted only; limits were not applied' : 'Every screen and pop-up is within its limit');
})();
