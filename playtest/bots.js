/* =====================================================================
   SCRIPTED BOTS - habits, not brains. They press only buttons that are on
   the page, in the real page, and check it after every press.
     node playtest/bots.js [seconds] [first-seed] [step]
     node playtest/bots.js 60 0 1 --only 'random:7:level50'     (repeat one)
   Exit code 1 if anything was found.
   ===================================================================== */
'use strict';
const path = require('path');
const { chromium, devices } = require('playwright');
const ROOT = process.env.GAME_ROOT || path.join(__dirname, '..');
const [secs, first, step] = [Number(process.argv[2]) || 60, Number(process.argv[3]) || 0, Number(process.argv[4]) || 1];
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(':') : null;
const HABITS = ['random', 'spender', 'miser', 'pricer', 'idle', 'fickle'];
const STARTS = ['new', 'new', 'level20', 'level50', 'level100', 'year35', 'nearbust'];

// Runs in the page
async function playGame({ habit, seed, presses }) {
  let x = (seed * 2654435761 + 12345) >>> 0; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)], found = [], trail = [], A = IT.App;
  const note = (kind, text) => { if (!found.some(f => f.kind === kind && f.text === text)) found.push({ kind, text: String(text).slice(0, 260), at: trail.slice(-6).join(' > '), t: A.state && A.state.t }); };
  const SKIP = /^(download|upload|print|backup-copy|backup-paste|new-game|preset|ff|jump|dev.*|start-continue|skip|tips-off)$/;
  const LOVE = { spender: /licen|buy|open-district|hire|it|partner|unlock|team/i, miser: /reins|invest|strength/i, pricer: /price|nudge|market/i };
  const clean = s => { const o = JSON.parse(s); delete o.savedAt; if (o.meta) delete o.meta.savedAt; if (o.state && o.state.meta) delete o.state.meta.savedAt; return JSON.stringify(o); };
  const num = (o, p, d) => { if (d > 6) return; for (const k in o) { const v = o[k]; if (typeof v === 'number') { if (!Number.isFinite(v)) return note('not-a-number', p + '.' + k + '=' + v); } else if (v && typeof v === 'object') num(v, p + '.' + k, d + 1); } };
  const real = el => el.checkVisibility({ visibilityProperty: true });   // not its size: a pop-up starts at 0 px while it opens
  let n = 0;
  for (; n < presses && A.state; n++) {
    try {
      const modal = document.querySelector('#modal-root .modal');
      let els = [...(modal || document).querySelectorAll('[data-action]')].filter(e => !e.disabled && !SKIP.test(e.dataset.action) && real(e));
      if (modal && !els.length) { note('stuck-pop-up', modal.innerText.slice(0, 100)); break; }
      const playB = els.filter(e => e.dataset.action === 'play'), love = LOVE[habit] ? els.filter(e => LOVE[habit].test(e.dataset.action)) : [];
      let el = modal ? pick(els) : habit === 'idle' ? pick(playB) : rnd() < 0.22 && playB.length ? pick(playB) : love.length && rnd() < 0.5 ? pick(love) : pick(els);
      if (!modal && rnd() < (habit === 'pricer' ? 0.35 : habit === 'idle' ? 0 : 0.12)) {   // sliders, drop-downs, boxes
        const inp = pick([...document.querySelectorAll('#screen input:not([type=checkbox]), #screen select')].filter(e => !e.disabled && real(e)));
        if (inp) { trail.push('set ' + (inp.id || inp.className || inp.type)); inp.value = inp.tagName === 'SELECT' ? pick([...inp.options]).value : inp.type === 'range' ? String(+inp.min + rnd() * (inp.max - inp.min)) : pick(['0', '-5', '99999999', '12.5', 'abc', '']);
          inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); el = null; }
      }
      if (el) { trail.push((el.dataset.action + ' ' + (el.dataset.screen || el.dataset.kind || el.dataset.key || el.dataset.i || el.dataset.id || '')).trim()); el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }
      else if (!modal && !els.length) { note('nothing-to-press', A.screen); break; }
      if (!A.state) break;
      const txt = document.getElementById('app').innerText + '\n' + document.getElementById('modal-root').innerText + '\n' + document.getElementById('toast-root').innerText;
      const odd = txt.match(/.{0,40}(undefined|\bNaN\b|\[object|Infinity|\bnull\b).{0,40}/); if (odd) note('odd-text', A.screen + ': ' + odd[0]);
      const s = A.state;
      if (s.checks.length) note('self-check', JSON.stringify(s.checks[0]));
      if (n % 5 === 0 && document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) note('too-wide', A.screen + (modal ? ' pop-up' : '') + ' ' + document.documentElement.scrollWidth);
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id), dup = ids.find((d, i) => ids.indexOf(d) !== i); if (dup) note('same-id-twice', dup + ' on ' + A.screen);
      if (n % 40 === 39 && !s.flags.gameOver) {      // save, load, play on = never saved
        num(s, 'state', 0);
        const text = IT.save.serialize(s, 'x'), a = IT.save.deserialize(text), b = JSON.parse(JSON.stringify(s));
        for (let i = 0; i < 2; i++) { IT.turn.playMonth(a); IT.turn.playMonth(b); }
        const ka = clean(IT.save.serialize(a, 'x')), kb = clean(IT.save.serialize(b, 'x'));
        if (ka !== kb) { let i = 0; while (ka[i] === kb[i]) i++; note('save-changes-game', ka.slice(Math.max(0, i - 80), i + 50) + ' <> ' + kb.slice(i, i + 50)); }
      }
      if (s.flags.gameOver && !document.querySelector('.modal') && rnd() < 0.2) break;
    } catch (e) { note('crash', e.message + ' ' + String(e.stack).split('\n').slice(1, 3).join(' ')); }
    if (n % 25 === 0) await new Promise(r => setTimeout(r));
  }
  return { found, presses: n, t: A.state ? A.state.t : -1, level: A.state ? A.state.level : 0 };
}

(async () => {
  const end = Date.now() + secs * 1000, browser = await chromium.launch(), all = {}; let games = 0, presses = 0, months = 0;
  for (let i = first; Date.now() < end; i += step) {
    const habit = only ? only[0] : HABITS[i % HABITS.length], start = only ? only[2] : STARTS[Math.floor(i / HABITS.length) % STARTS.length], seed = only ? Number(only[1]) : i, phone = i % 3 === 2;
    const d = phone ? { ...devices['Pixel 7'] } : { viewport: { width: 1440, height: 900 } }; delete d.defaultBrowserType;
    const ctx = await browser.newContext(d), page = await ctx.newPage(), errs = [];
    page.on('pageerror', e => errs.push({ kind: 'crash', text: e.message + ' ' + String(e.stack).split('\n').slice(1, 3).join(' '), at: '' }));
    page.on('console', m => { if (/No handler/.test(m.text())) errs.push({ kind: 'dead-button', text: m.text(), at: '' }); });
    await page.goto('file://' + path.join(ROOT, 'index.html') + (start === 'new' ? '' : `#preset=${start}&dev=0`));
    const seeded = await page.evaluate(({ s, isNew }) => { IT.ui.feel.play = () => {}; IT.App.prefs.sound = false; IT.ui.sound.sync(IT.App); if (isNew) { document.getElementById('modal-root').innerHTML = ''; IT.App.modalOpen = false; IT.App.newGame('Bot ' + s, s); } return !!IT.App.state; }, { s: seed, isNew: start === 'new' });
    if (!seeded) errs.push({ kind: 'crash', text: 'no game', at: '' });
    const t0 = await page.evaluate(() => IT.App.state.t);
    const r = await page.evaluate(playGame, { habit, seed, presses: 300 }).catch(e => ({ found: [{ kind: 'crash', text: e.message, at: '' }], presses: 0, t: 0 }));
    games++; presses += r.presses; months += Math.max(0, r.t - t0);
    r.found.concat(errs).forEach(f => { const k = f.kind + ' | ' + f.text.replace(/\d+/g, '#').slice(0, 110); (all[k] = all[k] || { n: 0, ex: { ...f, game: `${habit}:${seed}:${start}${phone ? ' (phone)' : ''}` } }).n++; });
    await ctx.close(); if (only) break;
  }
  await browser.close();
  console.log(`${games} games, ${presses} presses, ${months} months played`);
  Object.entries(all).sort((a, b) => b[1].n - a[1].n).forEach(([k, v]) => console.log(`${v.n}x ${k}\n     game ${v.ex.game} month ${v.ex.t}: ${v.ex.text}\n     after: ${v.ex.at}`));
  process.exitCode = Object.keys(all).length ? 1 : 0;
})();
