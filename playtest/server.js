/* =====================================================================
   PLAYTEST SERVER - one headless browser, one private tab per player.
   Players talk to it through play.js. It presses the real buttons of the
   real page and never changes the game's files.
     node playtest/server.js [work-folder]      (port 4777)
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const ROOT = process.env.GAME_ROOT || path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(require('os').tmpdir(), 'playtest'));
const PORT = Number(process.env.PORT || 4777);
fs.mkdirSync(OUT, { recursive: true });
const players = {};
let browser;
const readNum = f => { try { return Number(fs.readFileSync(path.join(OUT, f), 'utf8')) || 0; } catch (e) { return 0; } };

// Runs in the page: what a player sees, as text. Every control gets a number.
function snapshot(full) {
  document.querySelectorAll('[data-pt]').forEach(e => e.removeAttribute('data-pt'));
  const modal = document.querySelector('#modal-root .modal');
  let n = 0; const out = [];
  const shown = el => { const r = el.getBoundingClientRect(), c = getComputedStyle(el); return c.visibility !== 'hidden' && c.display !== 'none' && (r.width > 0 || r.height > 0); };
  const label = el => (el.getAttribute('aria-label') || (el.labels && el.labels[0] && el.labels[0].innerText) || el.title || el.placeholder || el.id || '').replace(/\s+/g, ' ').trim().slice(0, 90);
  const tagIt = el => { el.setAttribute('data-pt', ++n); return n; };
  const walk = el => {
    if (el.nodeType === 3) { const t = el.nodeValue.replace(/\s+/g, ' '); if (t.trim()) out.push(t); return; }
    if (el.nodeType !== 1 || /^(script|style|title|desc)$/i.test(el.tagName)) return;
    if (el.classList.contains('ticker')) return;
    if (!shown(el) || el.getAttribute('aria-hidden') === 'true' && !el.querySelector('[data-action]')) return;
    const tag = el.tagName.toLowerCase();
    if (/^(input|select|textarea)$/.test(tag)) {
      const ty = tag === 'input' ? el.type : tag;
      const v = ty === 'checkbox' || ty === 'radio' ? (el.checked ? 'ON' : 'off') : String(el.value).slice(0, 60);
      const more = ty === 'range' || ty === 'number' ? ` range ${el.min}..${el.max}` : tag === 'select' ? ' options: ' + [...el.options].map(o => o.value + '=' + o.text).join(' | ').slice(0, 300) : '';
      out.push(` {${tagIt(el)} ${ty} "${label(el)}" = ${v}${more}${el.disabled ? ' DISABLED' : ''}} `); return;
    }
    if (tag === 'svg' || tag === 'img') { const t = el.getAttribute('aria-label') || el.alt; if (t) out.push(` (picture: ${t.slice(0, 160)}) `);
      el.querySelectorAll('[data-action]').forEach(a => { if (shown(a)) out.push(` [${tagIt(a)} ${(a.getAttribute('aria-label') || a.textContent || a.dataset.action).replace(/\s+/g, ' ').trim().slice(0, 80)}] `); }); return; }
    if (tag === 'button' || tag === 'a' || tag === 'summary' || el.dataset.action) {
      const t = (el.innerText || el.getAttribute('aria-label') || el.title || '').replace(/\s+/g, ' ').trim().slice(0, 220) || el.getAttribute('aria-label') || el.dataset.action;
      out.push(` [${tagIt(el)} ${t}${el.disabled ? ' (GREYED OUT)' : ''}${el.classList.contains('active') || el.getAttribute('aria-pressed') === 'true' ? ' (selected)' : ''}] `); return;
    }
    if (/^(span|b|small|em|i|strong)$/.test(tag)) out.push(' ');
    const block = /^(div|p|h\d|li|ul|ol|tr|table|section|header|main|nav|article|footer|label|figure)$/.test(tag);
    if (block) out.push('\n' + (/^h\d$/.test(tag) ? '## ' : '')); else if (/^t[dh]$/.test(tag)) out.push(' | '); else if (tag === 'br' || /^d[dt]$/.test(tag)) out.push(' ');
    el.childNodes.forEach(walk);
    if (block) out.push('\n'); else if (/^(span|b|small|em|i|strong)$/.test(tag)) out.push(' ');
  };
  if (modal) { out.push('=== POP-UP OPEN (covers the page) ===\n'); walk(modal); }
  else walk(document.getElementById('app'));
  document.querySelectorAll('.mp.open, #toast-root > *').forEach(e => { out.push('\n--- floating on top: '); walk(e); });
  let t = out.join('').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim();
  const s = globalThis.IT && IT.App && IT.App.state;
  const cap = full ? 40000 : 7000;
  if (t.length > cap) t = t.slice(0, cap) + `\n... (${t.length - cap} more letters; use "look all")`;
  const bad = t.match(/.{0,40}(undefined|NaN|\[object|Infinity|RM -\b(?!\d)).{0,40}/);
  return { t, bad: bad && bad[0], checks: s ? s.checks.length : 0, last: s && s.checks.length ? JSON.stringify(s.checks.slice(-1)[0]).slice(0, 200) : '', over: !!(s && s.flags.gameOver), modal: !!modal };
}

async function start(name, seed, mode, preset) {
  if (players[name]) await players[name].ctx.close().catch(() => {});
  const phone = mode === 'phone', d = phone ? { ...devices['Pixel 7'] } : { viewport: { width: 1440, height: 900 } };
  delete d.defaultBrowserType;
  const ctx = await browser.newContext({ ...d, acceptDownloads: true });
  const page = await ctx.newPage(); page.setDefaultTimeout(2500);
  const p = players[name] = { ctx, page, errors: [], seen: new Set(), t0: Date.now(), dl: null, shots: 0, phone };
  page.on('pageerror', e => p.errors.push('CRASH ' + e.message + ' ' + String(e.stack).split('\n').slice(1, 3).join(' ')));
  page.on('console', m => { if (m.type() === 'error' || /No handler/.test(m.text())) p.errors.push('CONSOLE ' + m.text()); });
  page.on('download', async dl => { p.dl = path.join(OUT, name + '-backup.json'); await dl.saveAs(p.dl).catch(() => {}); });
  page.on('filechooser', fc => { if (p.dl) fc.setFiles(p.dl).catch(() => {}); });
  page.on('dialog', x => x.accept().catch(() => {}));
  await page.addInitScript(sd => { window.print = () => {}; document.addEventListener('DOMContentLoaded', () => { if (!globalThis.IT) return; const g = IT.game.newGame; IT.game.newGame = o => g({ ...(o || {}), seed: o && o.seed != null ? o.seed : sd }); }); }, Number(seed) || 1);
  await page.goto('file://' + path.join(ROOT, 'index.html') + (preset && preset !== 'new' ? `#preset=${preset}&dev=0` : ''));
  await page.waitForTimeout(150);
}

async function look(p, full) {
  const s = await p.page.evaluate(snapshot, !!full);
  const w = [];
  p.errors.splice(0).forEach(e => w.push('!! PAGE ERROR: ' + e));
  if (s.bad) w.push('!! ODD TEXT ON SCREEN: ' + s.bad);
  if (s.checks && !p.seen.has(s.last)) { p.seen.add(s.last); w.push('!! GAME SELF-CHECK FAILED: ' + s.last); }
  return (w.length ? w.join('\n') + '\n' : '') + s.t;
}

async function one(p, name, cmd) {
  const [op, a, ...rest] = cmd.trim().split(/\s+/), b = rest.join(' '), pg = p.page;
  const el = n => pg.locator(`[data-pt="${Number(n)}"]`);
  const num = async n => { if (!await el(n).count()) throw new Error('there is no control number ' + n + ' now; use "look"'); };
  if (op === 'look') return look(p, a === 'all');
  if (op === 'click') { await num(a);
    if (await el(a).evaluate(x => x.disabled)) return 'That button is greyed out.';
    try { await el(a).click(); } catch (e) { return 'THE CLICK DID NOT GET THROUGH (something covers the button, or it is off the screen): ' + e.message.split('\n').filter(l => /intercepts|outside|not visible|stable/.test(l)).slice(0, 2).join(' ') + '\n' + await look(p); }
    await pg.waitForTimeout(120); return look(p); }
  if (op === 'set') { await num(a);
    await el(a).evaluate((x, v) => { if (x.tagName === 'SELECT' && ![...x.options].some(o => o.value === v)) throw new Error('not one of the options');
      if (x.type === 'checkbox') { x.click(); return; } x.focus(); x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); }, b);
    if (await el(a).count() && await el(a).evaluate(x => /number|text/.test(x.type))) await pg.keyboard.press('Enter');
    await pg.waitForTimeout(80); return look(p); }
  if (op === 'key') { await pg.keyboard.press(a); await pg.waitForTimeout(120); return look(p); }
  if (op === 'open') { // the menu, in one step
    if (await pg.evaluate(() => IT.App.modalOpen)) return 'A pop-up is open: deal with it first.\n' + await look(p);
    if (p.phone) { await pg.click('[data-action="nav-toggle"]').catch(() => {}); await pg.waitForTimeout(250); }
    const l = pg.locator(`nav [data-screen="${a}"]`); if (!await l.count()) return 'Screens: ' + (await pg.evaluate(() => [...document.querySelectorAll('nav [data-screen]')].map(x => x.dataset.screen))).join(' ');
    await l.click(); await pg.waitForTimeout(120); return look(p); }
  if (op === 'run') { // run <quarters> [first|last|random|ask]: press Next quarter, close reports, answer cards this way
    const want = Math.min(40, Number(a) || 1), how = b || 'ask'; const log = []; let done = 0, k = 7;
    const st = () => pg.evaluate(() => { const s = IT.App.state, h = s.history.quarters.slice(-1)[0]; return { t: s.t, over: s.flags.gameOver, q: s.history.quarters.length, line: h ? `${h.label}: customers ${h.policies ?? '?'}, cash RM ${Math.round(s.cash / 1000)}k, combined ratio ${Math.round(h.cr * 100)}%, level ${s.level}` : '' }; });
    const q0 = (await st()).q;
    for (let i = 0; i < want * 40; i++) {
      const m = await pg.evaluate(() => { const x = document.querySelector('.modal'); return x && { ch: x.querySelectorAll('.choice:not([disabled])').length, close: !!x.querySelector('[data-action="close"]'), h: (x.querySelector('h2') || x).innerText.slice(0, 90) }; });
      if (m && m.ch) { if (how === 'ask') break; const j = how === 'first' ? 0 : how === 'last' ? m.ch - 1 : (k = k * 31 % 1009) % m.ch; const c = pg.locator('.modal .choice:not([disabled])').nth(j); log.push(`card "${m.h}" -> ${(await c.innerText()).split('\n')[0]}`); await c.evaluate(x => x.click()); continue; }
      if (m) { if (!m.close) break; await pg.locator('.modal [data-action="close"]').last().evaluate(x => x.click()); continue; }
      const s = await st(); if (s.q > q0 + done) { done = s.q - q0; log.push(s.line); }
      if (done >= want || s.over) break;
      await pg.locator('.topbar [data-action="play"][data-kind="quarter"]').evaluate(x => x.click());
    }
    return log.slice(-45).join('\n') + '\n--- now:\n' + (await look(p)).slice(0, 2500); }
  if (op === 'shot') { const f = path.join(OUT, `${name}-${++p.shots}.jpg`); await pg.waitForTimeout(500); await pg.screenshot({ path: f, type: 'jpeg', quality: 70, scale: 'css', fullPage: a === 'full' }); return 'Screenshot saved. Look at it with the Read tool: ' + f; }
  if (op === 'reload') { await pg.goto('about:blank'); await pg.goto('file://' + path.join(ROOT, 'index.html')); await pg.waitForTimeout(150); return look(p); }
  return 'Unknown command. Commands: look, look all, click N, set N value, key X, open SCREEN, run QUARTERS first|last|random|ask, shot, shot full, reload';
}

(async () => {
  browser = await chromium.launch();
  http.createServer((req, res) => {
    let body = ''; req.on('data', d => { body += d; }); req.on('end', async () => {
      let out = '';
      try {
        const { name, cmds } = JSON.parse(body);
        const dl = readNum(/^P\d/.test(name) ? 'deadline' : 'check-deadline'), over = dl && Date.now() > dl;   // players are P1..P60
        let p = players[name];
        const budget = p && p.limit ? Date.now() - p.t0 > p.limit : false;
        if (over || budget) out = 'TIME IS UP. Stop playing and give your report now.';
        else for (const c of cmds) {
          fs.appendFileSync(path.join(OUT, name + '.log'), JSON.stringify({ at: Date.now(), c }) + '\n');
          const m = c.trim().split(/\s+/);
          try {
            if (m[0] === 'new') { const lim = players[name] && players[name].limit, t0 = players[name] && players[name].t0; await start(name, m[1], m[2], m[3]); p = players[name]; p.limit = (Number(m[4]) || 0) * 1000 || lim || 0; if (t0 && lim) p.t0 = t0; out = await look(p); }
            else if (!p) out = 'No game yet. Start with: new SEED desktop|phone new|level20|level50|level100|year35|nearbust';
            else out = (cmds.length > 1 && out ? out.split('\n').filter(l => l.startsWith('!!') || l.startsWith('THE CLICK')).join('\n') + '\n' : '') + await one(p, name, c);
          } catch (e) { out += '\nThat command failed (the test tool, not the game): ' + e.message.split('\n')[0]; }
        }
      } catch (e) { out = 'Tool error: ' + e.message; }
      res.end(out);
    });
  }).listen(PORT, '127.0.0.1', () => console.log('playtest server on ' + PORT + ', files in ' + OUT));
})();
