/* =====================================================================
   PHONE CHECK - opens every screen as a phone would (Pixel 7 and
   iPhone 13, portrait) and reports anything wider than the screen, so
   the page never has to zoom out or scroll sideways. Wide tables are
   allowed to scroll inside their own box. Saves screenshots too.
     node tools/phone-check.js [out-folder] [--presets level50] [--screens dashboard,pricing] [--shots 0]
   ===================================================================== */
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium, devices } = require('playwright');
const ROOT = path.join(__dirname, '..');

function arg(name, d) { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : d; }
const outName = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'phone-latest';
const PRESETS = arg('presets', 'start,level50,year35').split(',');
const SCREENS = arg('screens', 'dashboard,office,pricing,claims,ops,map,people,policies,reports,licences,reinsurance,invest,oversight,partners,takaful,inbox,learn,saves,dev,menu,mappanel,breaking,signoff,claimstory,month,levelup,quarter,goals,duel,helena,welcome,later').split(',');
const SHOTS = arg('shots', '1') !== '0';
const PHONES = ['Pixel 7', 'iPhone 13'];

(async () => {
  const dir = path.join(ROOT, 'screenshots', outName);
  if (SHOTS) fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const errors = [], problems = [];
  let n = 0;
  for (const phone of PHONES) {
    const d = { ...devices[phone] }; delete d.defaultBrowserType;
    const ctx = await browser.newContext({ ...d, deviceScaleFactor: SHOTS ? 2 : 1 });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`${e.message}`));
    for (const p of PRESETS) {
      for (const s of SCREENS) {
        const special = ['menu', 'mappanel', 'breaking', 'signoff', 'claimstory', 'month', 'levelup', 'quarter', 'goals', 'duel', 'helena', 'welcome', 'later'].includes(s);
        await page.goto('about:blank');
        await page.goto('file://' + path.join(ROOT, 'index.html') + `#preset=${p}&screen=${special ? 'dashboard' : s}`);
        await page.waitForTimeout(200);
        await page.evaluate(() => document.querySelectorAll('.tipcard').forEach(e => e.remove()));
        if (s === 'menu') { await page.click('[data-action="nav-toggle"]'); await page.waitForTimeout(300); }
        if (s === 'mappanel') { await page.evaluate(() => IT.ui.mapPanel.toggle(IT.App, true)); await page.waitForTimeout(2600); }
        if (s === 'breaking') { await page.evaluate(() => { IT.App.queue = []; const st = IT.App.state, before = IT.ui.news.snapshot(st); IT.events.start(st, 'flood'); IT.App.handleReports([{ events: [st.events.active.slice(-1)[0]], letters: [] }], before); }); await page.waitForTimeout(700); }
        if (s === 'signoff') await page.evaluate(() => { IT.App.queue = []; const st = IT.App.state; if (!st.claims.open.some(x => x.st === 'O')) for (let i = 0; i < 2; i++) IT.game.playMonth(st); const c = st.claims.open.find(x => x.st === 'O'); st.signoff.pending = { id: c.id, t: st.t - 1, clues: [['bad', 0], ['good', 1]] }; IT.App.replaceModal({ type: 'signoff' }); });
        if (s === 'levelup') await page.evaluate(() => { IT.App.queue = []; const st = IT.App.state, n = st.level + 1; IT.ladder.ensure(st).picks = [{ l: n, o: ['news', 'voucher', 'training'] }];
          IT.App.replaceModal({ type: 'level', res: { from: n - 1, to: n, levelUp: true, newlyAvailable: [], rewards: [] } }); });
        if (s === 'quarter') await page.evaluate(() => { IT.App.queue = []; const st = IT.App.state; if (!st.history.quarters.length) { IT.game.setPrice(st, 'car', 0, st.products.car.segments[0].price * 1.08); IT.game.playQuarter(st); st.dilemma = null; } IT.App.replaceModal({ type: 'quarter', q: st.history.quarters[st.history.quarters.length - 1] }); });
        if (s === 'goals') await page.evaluate(() => { IT.App.queue = []; const st = IT.App.state; if (st.t % 12) { st.t = (Math.floor(st.t / 12) + 1) * 12; } IT.board.setGoals(st, true); const o = IT.board.offers(st).filter(x => x.on); IT.game.setGoals(st, o.map((x, i) => ({ k: x.k, hard: i === 0 }))); IT.App.replaceModal({ type: 'goals' }); });
        if (s === 'duel') await page.evaluate(() => { IT.App.queue = []; const st = IT.App.state; st.people.seen.helena_hello = [0, 0, 1]; let r; do { st.dilemma = null; if (st.signoff) st.signoff.pending = null; r = IT.game.playMonth(st); } while (!r.year); IT.App.queue = []; IT.App.replaceModal({ type: 'year', y: r.year, q: r.quarter }); });
        if (s === 'duel') await page.evaluate(() => { const d = document.querySelector('.modal .duel'); if (d) d.scrollIntoView({ block: 'center' }); });
        if (s === 'helena') await page.evaluate(() => { IT.App.queue = []; const st = IT.App.state; st.dilemma = null; IT.dilemmas.makePending(st, IT.dilemmas.def('helena_hello'), null); IT.App.replaceModal({ type: 'dilemma' }); });
        if (s === 'welcome') await page.evaluate(() => { IT.App.queue = []; IT.App.replaceModal({ type: 'welcome', since: new Date(Date.now() - 3 * 864e5).toISOString() }); });
        if (s === 'later') await page.evaluate(() => { IT.App.queue = []; const st = IT.App.state; st.dilemma = null; st.people.seen.tan_retire = [st.t, 0, 1]; IT.dilemmas.makePending(st, IT.dilemmas.def('mei_app'), null); IT.App.replaceModal({ type: 'dilemma' }); });
        if (s === 'month') { await page.evaluate(() => { IT.App.queue = []; const st = IT.App.state; if (!st.history.months.length) IT.game.playMonth(st); IT.App.replaceModal({ type: 'month', n: 1 }); }); await page.waitForTimeout(1900); }
        if (s === 'claimstory') await page.evaluate(() => { IT.App.queue = []; const st = IT.App.state; if (!st.claims.closed.length) for (let i = 0; i < 3; i++) IT.game.playMonth(st); IT.App.replaceModal({ type: 'claim', id: st.claims.closed[0].id }); });
        if (['levelup', 'quarter', 'signoff', 'claimstory', 'goals', 'duel', 'helena', 'welcome', 'later'].includes(s)) await page.waitForTimeout(450);   // let the pop-up finish opening
        const r = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth, out = [];
          const scroller = el => { for (let a = el.parentElement; a; a = a.parentElement) { const cs = getComputedStyle(a); if (/(auto|scroll|hidden)/.test(cs.overflowX) && a !== document.body && a !== document.documentElement && a.id !== 'screen') return true; } return false; };
          for (const el of document.querySelectorAll('#app *, #modal-root *')) {
            const b = el.getBoundingClientRect();
            if (!b.width || b.right <= vw + 1 || scroller(el)) continue;
            if (el.closest('.ticker-move, .mp:not(.open)')) continue;
            out.push(`${el.tagName.toLowerCase()}.${String(el.className.baseVal ?? el.className).split(' ').slice(0, 2).join('.')} right=${Math.round(b.right)}`);
          }
          return { vw, inner: window.innerWidth, sw: document.documentElement.scrollWidth, out: out.slice(0, 6), total: out.length };
        });
        if (r.sw > r.vw + 1 || r.total) problems.push(`${phone} ${p} ${s}: page ${r.sw}px on a ${r.vw}px screen; ${r.total} wide: ${r.out.join(', ')}`);
        if (SHOTS) await page.screenshot({ path: path.join(dir, `${p}_${s}_${phone.replace(/\s+/g, '').toLowerCase()}.jpg`), type: 'jpeg', quality: 72 });
        n++;
      }
    }
    await ctx.close();
  }
  await browser.close();
  console.log(`${n} phone views checked${SHOTS ? ' (screenshots in screenshots/' + outName + ')' : ''}`);
  console.log(problems.length ? 'TOO WIDE:\n' + problems.join('\n') : 'Nothing wider than the screen');
  const uniq = [...new Set(errors)];
  console.log(uniq.length ? 'JS ERRORS:\n' + uniq.join('\n') : 'No JavaScript errors');
  process.exitCode = problems.length || uniq.length ? 1 : 0;
})();
