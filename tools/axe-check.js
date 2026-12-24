/* Accessibility check: runs axe-core on every screen and the main pop-ups.
     node tools/axe-check.js        (exit code 1 if axe reports any problem)
   axe-core is not part of the game or this repository. Install it outside the
   repository and point to it, for example:
     mkdir -p ~/axe && (cd ~/axe && npm install axe-core)
     AXE_PATH=~/axe/node_modules/axe-core/axe.min.js node tools/axe-check.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');

let axePath = process.env.AXE_PATH;
if (!axePath) { try { axePath = require.resolve('axe-core/axe.min.js'); } catch (e) { /* not found */ } }
if (!axePath || !fs.existsSync(axePath)) {
  console.error('axe-core not found. Install it outside the repository and set AXE_PATH (see the top of this file).');
  process.exit(2);
}
const AXE = fs.readFileSync(axePath, 'utf8');

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const all = {};
  const run = async (label) => {
    await page.addScriptTag({ content: AXE }).catch(() => {});
    const r = await page.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map(v => ({
      id: v.id, impact: v.impact, n: v.nodes.length, help: v.help,
      ex: v.nodes.slice(0, 3).map(n => n.target.join(' ') + ' :: ' + (n.failureSummary || '').split('\n').slice(1, 2).join(' ')) })));
    r.forEach(v => { all[v.id] = all[v.id] || { impact: v.impact, help: v.help, where: {}, ex: v.ex }; all[v.id].where[label] = v.n; });
  };
  await page.goto(URL + '#preset=year35&screen=dashboard');
  await page.evaluate(() => { IT.App.prefs.tips = false; document.querySelectorAll('.tipcard').forEach(e => e.remove()); });
  for (const s of ['dashboard', 'office', 'pricing', 'claims', 'ops', 'map', 'people', 'policies', 'reports', 'licences', 'reinsurance', 'invest', 'oversight', 'partners', 'takaful', 'inbox', 'learn', 'saves', 'dev']) {
    await page.click(`nav [data-screen="${s}"]`); await page.waitForTimeout(150); await run(s);
  }
  await page.click('nav [data-screen="dashboard"]'); await page.click('.mp-handle'); await page.waitForTimeout(2800); await run('map panel');   // after the live show has played
  await page.keyboard.press('Escape'); await page.waitForTimeout(600);
  const modal = async (label, fn) => { await page.evaluate(fn); await page.waitForTimeout(400);
    // wait until every one-time fade has finished, or half-faded text looks like weak contrast
    await page.evaluate(() => Promise.race([Promise.all(document.getElementById('modal-root').getAnimations({ subtree: true }).filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => 0))), new Promise(r => setTimeout(r, 6000))])); await run(label); await page.evaluate(() => IT.App.closeModal()); };
  await modal('modal:career', () => { IT.App.queue.push({ type: 'career', c: IT.reports.career(IT.App.state) }); IT.App.flush(); });
  await modal('modal:flood', () => { const s = IT.App.state; IT.events.start(s, 'flood'); IT.App.queue.push({ type: 'event', ev: s.events.active.slice(-1)[0], def: IT.events.def('flood') }); IT.App.flush(); });
  await modal('modal:confirm', () => { IT.ui.spendCheck(IT.App, { cost: 2000000, title: 'Buy a test licence?', yes: 'Yes, buy the licence' }, () => {}); });
  await modal('modal:goodnews', () => { const s = IT.App.state; IT.App.queue.push({ type: 'goodnews', story: { tone: 'good', art: 'overtake', title: 'You climb to number 2', sub: 'A test headline', t: s.t - 1, means: '<p>Test.</p>' } }); IT.App.flush(); });
  await page.evaluate(() => { IT.ui.news.flash(IT.App, { tone: 'bad', art: 'dengue', title: 'Dengue outbreak', sub: 'A test flash' }); IT.App.view.inbox = { f: 'clips', limit: 40 }; IT.App.screen = 'inbox'; IT.App.render(); });
  await page.waitForTimeout(500); await run('news flash + clippings');
  await page.click('.bell'); await page.waitForTimeout(150); await run('notes tray'); await page.keyboard.press('Escape');
  await page.evaluate(() => { IT.App.prefs.tips = true; IT.App.tipQueue = ['reserves']; IT.App.showTip(); }); await run('tip'); await page.evaluate(() => { IT.App.prefs.tips = false; IT.App.tipQueue = []; IT.App.showTip(); });
  await page.click('nav [data-screen="dashboard"]'); for (const t of ['rivals', 'money', 'products']) { await page.click(`[data-tab="${t}"]`); await run('dashboard ' + t); }
  await page.evaluate(() => { IT.save.setPref('priceMore', true); }); await page.click('nav [data-screen="pricing"]'); await page.waitForTimeout(150); await run('pricing with all numbers');
  await modal('modal:dilemma', () => { const s = IT.App.state; s.dilemma = null; IT.dilemmas.roll(s, { events: [{ id: 'flood' }] }, null); IT.App.queue.push({ type: 'dilemma' }); IT.App.flush(); });
  await modal('modal:claim story', () => { const s = IT.App.state; IT.App.replaceModal({ type: 'claim', id: s.claims.closed.at(-1).id }); });
  await modal('modal:person', () => { const s = IT.App.state; s.dilemma = null; IT.dilemmas.makePending(s, IT.dilemmas.def('tan_sign'), null); IT.App.replaceModal({ type: 'dilemma' }); });
  await modal('modal:pick', () => { const st = IT.App.state; IT.ladder.ensure(st).picks = [{ l: 7, o: ['news', 'voucher', 'training'] }]; IT.App.replaceModal({ type: 'pick' }); });
  await modal('modal:welcome', () => IT.App.replaceModal({ type: 'welcome', since: new Date(Date.now() - 2 * 864e5).toISOString() }));
  await modal('modal:goals', () => { const st = IT.App.state; const t = st.t; st.t = Math.floor(t / 12) * 12; IT.board.setGoals(st, true); IT.App.replaceModal({ type: 'goals' }); st.t = t; });
  await modal('modal:duel', () => { const st = IT.App.state; st.people.seen.helena_hello = [1, 0, 1]; IT.App.render(); IT.App.replaceModal({ type: 'year', y: Object.assign({}, st.history.years[st.history.years.length - 1], { duel: { you: .9, her: .93, won: true, wins: 2, losses: 1, newBiz: 1.03, months: 6 } }) }); });
  await modal('modal:month', () => { IT.App.replaceModal({ type: 'month', n: 1 }); });
  await modal('modal:signoff', () => { const s = IT.App.state, c = s.claims.open.find(x => x.st === 'O'); s.signoff.pending = { id: c.id, t: s.t - 1, clues: [['bad', 0], ['good', 1]] }; IT.App.replaceModal({ type: 'signoff' }); });
  await page.click('nav [data-screen="claims"]'); await page.waitForTimeout(150); await run('claims desk with a claim to sign');
  await modal('modal:backup text', () => { IT.App.replaceModal({ type: 'backupText', text: 'ITSAVE1:abc', ok: false }); });
  await modal('modal:backup paste', () => { IT.App.replaceModal({ type: 'backupPaste' }); });
  await modal('modal:quarter', () => { const s = IT.App.state; IT.App.queue.push({ type: 'quarter', q: s.history.quarters.at(-1) }); IT.App.flush(); });
  await modal('modal:year', () => { const s = IT.App.state; IT.App.queue.push({ type: 'year', y: s.history.years.at(-1), q: s.history.quarters.at(-1) }); IT.App.flush(); });
  // phone layout: the bottom bar and the fold-away menu
  await page.setViewportSize({ width: 412, height: 915 });
  await page.click('[data-action="nav-toggle"].navtoggle'); await page.waitForTimeout(400);
  await page.click('nav [data-screen="pricing"]'); await page.waitForTimeout(300); await run('phone: pricing');
  await page.click('.navtoggle'); await page.waitForTimeout(400); await run('phone: menu open');
  await b.close();
  for (const [k, v] of Object.entries(all)) console.log(`[${v.impact}] ${k}: ${v.help}\n   on ${JSON.stringify(v.where)}\n   e.g. ${v.ex.join('\n        ')}`);
  errors.forEach(e => console.log('JS error: ' + e));
  const bad = Object.keys(all).length + errors.length;
  console.log(bad ? `${Object.keys(all).length} kinds of problem, ${errors.length} JS errors` : 'axe: no problems found');
  process.exit(bad ? 1 : 0);
})();
