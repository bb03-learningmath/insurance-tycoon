/* Faults found by the swarm playtest (docs/playtest-1.md): each check failed before its fix.
     node tools/test-playtest.js      (exit code 1 if anything fails) */
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = process.env.GAME_ROOT || path.join(__dirname, '..');
const IT = require(path.join(ROOT, 'tools/load-engine.js')).load();
const { chromium } = require('playwright');
let bad = 0;
const ok = (name, cond, got) => { if (!cond) bad++; console.log((cond ? 'ok    ' : 'FAIL  ') + name + (cond || got === undefined ? '' : '  got: ' + String(got).slice(0, 200))); };
const preset = id => { const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'presets', id + '.json'))); return IT.save.deserialize(p.save || p); };

// ---- rules ----
{ const st = IT.game.newGame({ seed: 5 }), mkt = IT.products.marketPrice(st, 'car', 0), seg = st.products.car.segments[0];
  seg.price = Math.round(mkt * 0.45); const was = seg.price; IT.game.setPrice(st, 'car', 0, was * 0.95);
  ok('-5% on a price below the floor does not raise it', seg.price <= was, was + ' -> ' + seg.price); }
ok('a combined ratio of 99.7% does not read "100%: under 100%"', !/100%: under/.test(IT.reports.explain('cr', 0.997)) && !/100%: over/.test(IT.reports.explain('cr', 1.003)), IT.reports.explain('cr', 0.997));
{ const st = IT.game.newGame({ seed: 5 }), l = IT.reports.regulatorLetter(st, 'amber', 1.498);
  ok('the regulator does not call 150% "below 150%"', /149%, below/.test(l.body), l.body);
  ok('the formal notice asks for nothing the game cannot do', !/submit/.test(IT.reports.regulatorLetter(st, 'red', 1.06).body)); }
{ let wrong = 0; for (let t = 0; t < 480; t++) { const st = { t, news: [], rng: 1, meta: { seed: 1 } }; IT.events.flavour(st); const said = st.news.some(n => /Hari Raya next month/.test(n.text)), n = t + 1, is = n % 12 === IT.products.rayaMonth(Math.floor(n / 12)); if (said !== is) wrong++; }
  ok('"Hari Raya next month" is true every time', !wrong, wrong + ' months wrong'); }
{ const st = preset('level100'); while (st.t % 12 !== 11) { st.dilemma = null; IT.game.playMonth(st); } st.dilemma = null; IT.game.playMonth(st); const e = st.takaful.log.slice(-1)[0];
  ok('the takaful refund rate matches the table beside it', !e || !e.refund || Math.abs(st.takaful.refundRate - e.refund / e.contrib) < 0.001, e && st.takaful.refundRate + ' vs ' + e.refund / e.contrib); }
ok('no decision title has two colons', !IT.CONFIG.dilemmas.some(d => d.title.includes(':')), IT.CONFIG.dilemmas.filter(d => d.title.includes(':')).map(d => d.title));

// ---- screens ----
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.setDefaultTimeout(4000);
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  const go = async (id, screen) => { await p.goto('about:blank'); await p.goto('file://' + path.join(ROOT, 'index.html') + `#preset=${id}&dev=0&screen=${screen}`); await p.waitForTimeout(120); await p.evaluate(() => { document.getElementById('modal-root').innerHTML = ''; IT.App.modalOpen = false; IT.App.queue = []; }); };
  const text = s => p.locator(s || '#screen').innerText();
  const draw = f => p.evaluate(f).then(() => p.evaluate(() => IT.App.render()));
  try {
    await go('level50', 'pricing');
    await draw(() => { const s = IT.App.state.products.car.segments[0]; s.hist.prem = Array(12).fill(1e5); s.hist.claims = Array(12).fill(1.2e5); });
    const row = await p.locator('.price-row').first().innerText();
    ok('no "Healthy price" beside a trusted loss ratio of 120%', /120%/.test(row) && !/Healthy price/.test(row), row);
    await draw(() => { const s = IT.App.state.products.car.segments[0]; s.price = Math.round(IT.products.marketPrice(IT.App.state, 'car', 0) * 0.4); });
    ok('the slider can show a price below the floor', await p.evaluate(() => { const r = document.querySelector('.price-row input[type=range]'), n = document.querySelector('.price-row input[type=number]'); return r.value === n.value; }));
    await go('level100', 'pricing');
    ok('plurals: no "businesss"', await p.evaluate(() => { const A = IT.App; return IT.products.activeKeys(A.state).every(k => { A.view.pricing = { product: k }; A.render(); return !/sss|\)s /.test(document.getElementById('screen').innerText); }); }));
    ok('a product that still wins customers is not "drifting away"', await p.evaluate(() => { const A = IT.App; return IT.products.activeKeys(A.state).every(k => { A.view.pricing = { product: k }; A.render(); return [...document.querySelectorAll('.price-row')].every(r => !(/drift away/.test(r.innerText) && /\(\+/.test(r.innerText))); }); }));
    await go('level50', 'inbox');
    await draw(() => { IT.game.playQuarter(IT.App.state); for (let i = 0; i < 16; i++) { IT.App.state.dilemma = null; IT.game.playMonth(IT.App.state); } IT.App.view.inbox = { f: 'all', limit: 400 }; });
    const ys = (await p.locator('.inbox-year').allInnerTexts()).map(Number);
    ok('inbox years run in order, each once', ys.length > 1 && ys.every((y, i) => !i || y < ys[i - 1]), ys);
    await go('level50', 'dashboard');
    ok('January calls last year\'s investment income "last year"', !/this year so far/i.test(await text()));
    await go('level50', 'map'); await draw(() => { IT.App.view.map.district = 'muar'; });
    ok('Muar waits because it is far, not because of floods', !/60 \(serious flood/i.test(await text()));
    await go('level20', 'partners'); ok('no "about RM 0 a year"', !/about RM 0 a year/.test(await text()));
    await go('level100', 'takaful'); ok('the yearly limit is told before the change', /once every 12 months|change this again/.test(await text()));
    ok('backup file name keeps the whole company name', await p.evaluate(() => { let n; const A = IT.App, d = A.download; A.download = (f) => { n = f; }; return Promise.resolve(IT.ui.backup.saveFile(A)).then(() => { A.download = d; return /Berhad/.test(n); }); }));
    await go('level50', 'claims');
    await p.evaluate(() => { const A = IT.App, st = A.state, c = st.claims.open.find(x => x.st === 'O'); st.signoff.pending = { id: c.id, t: st.t, clues: [['good', 0], ['good', 1]] }; A.play('month'); });
    ok('a claim left on the desk: you hear what Aishah did', await p.evaluate(() => /Aishah handled/.test(document.body.innerHTML + (IT.ui.notes ? (IT.ui.notes.open(IT.App), document.getElementById('notes-tray').innerText) : ''))));
  } catch (e) { ok('screens could be opened', false, e.message); }
  ok('no page errors', !errors.length, errors[0]);
  await b.close();
  console.log(bad ? `\n${bad} FAILED` : '\nAll playtest checks passed'); process.exitCode = bad ? 1 : 0;
})();
