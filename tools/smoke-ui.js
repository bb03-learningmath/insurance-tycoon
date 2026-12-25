/* UI smoke test: clicks through a real game in a headless browser.
     node tools/smoke-ui.js        (exit code 1 if anything fails) */
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [], fails = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(5000);
  const step = async (name, fn) => { try { await fn(); console.log('ok   ', name); } catch (e) { await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'smoke-fail-' + name.replace(/\W+/g, '-') + '.png') }).catch(() => {}); fails.push(name + ': ' + e.message.split('\n')[0]); console.log('FAIL ', name, e.message.split('\n')[0]); } };
  // close pop-ups; a decision card is answered with its first choice
  const closeAll = async (keepGameOver) => { for (let i = 0; i < 30; i++) {
    if (keepGameOver && await page.locator('.modal .gameover').count()) break;
    const ch = page.locator('.modal .choice'); if (await ch.count()) { await ch.first().click(); continue; }
    const b = page.locator('.modal [data-action="close"]'); if (await b.count() === 0) break; await b.first().click(); } };
  const expectText = async (sel, re) => { const t = await page.locator(sel).first().innerText(); if (!re.test(t)) throw new Error(`"${sel}" text did not match ${re}: ${t.slice(0, 80)}`); };

  const unfold = () => page.evaluate(() => document.querySelectorAll('#screen details').forEach(d => { d.open = true; }));   // read folded text too

  await page.goto(URL);
  await step('start screen shows', () => expectText('.modal', /Start new company/));
  await step('start new company', async () => { await page.fill('#start-name', 'Test Insurance Bhd'); await page.click('[data-action="start-new"]'); await expectText('.company', /Test Insurance Bhd/); });
  await step('welcome tip appears', () => expectText('.tipcard', /Welcome/));
  await step('keyboard only: skip link, menu, play a month, pop-up keeps focus, Escape', async () => {
    await page.evaluate(() => { document.querySelectorAll('.tipcard').forEach(e => e.remove()); IT.App.prefs.tips = false; document.activeElement && document.activeElement.blur(); });
    if (!(await page.evaluate(() => document.querySelector('#app a, #app button, #app input, #app [tabindex]').classList.contains('skip-link')))) throw new Error('the skip link is not the first thing Tab reaches');
    await page.focus('.skip-link'); await page.keyboard.press('Enter');
    if (!(await page.evaluate(() => document.activeElement.id === 'screen'))) throw new Error('skip link does not move focus to the main content');
    await page.focus('nav [data-screen="pricing"]'); await page.keyboard.press('Enter'); await expectText('h1', /Pricing desk/);
    await page.focus('nav [data-screen="dashboard"]'); await page.keyboard.press('Enter');
    await page.focus('#screen'); await page.keyboard.press('n');
    await page.waitForTimeout(200);
    if (await page.locator('.modal').count()) {
      for (let i = 0; i < 12; i++) await page.keyboard.press('Tab');
      if (!(await page.evaluate(() => !!document.activeElement.closest('.modal')))) throw new Error('Tab left the open pop-up');
      if (!(await page.evaluate(() => !!document.querySelector('.modal').getAttribute('aria-labelledby') || !!document.querySelector('.modal').getAttribute('aria-label')))) throw new Error('pop-up has no name');
      await closeAll();
    }
    await expectText('.date .big', /Feb 2027/);
    // undo the month so the following steps see the state they expect
    await page.evaluate(() => { const A = IT.App; A.loadState(IT.game.newGame({ seed: A.state.meta.seed, companyName: A.state.meta.companyName }), true); });
  });
  await step('next month', async () => { await page.click('[data-action="play"][data-kind="month"]'); await closeAll(); await expectText('.date .big', /Feb 2027/); });
  await step('the street and the month in pictures', async () => {
    await page.evaluate(() => { document.querySelectorAll('.tipcard').forEach(e => e.remove()); });
    if (await page.locator('.street-card svg.street').count() !== 1) throw new Error('no street on the Dashboard');
    await page.click('[data-action="watch-month"]');
    if (await page.locator('.month-strip .panel').count() !== 4) throw new Error('not four panels');
    const c = page.locator('button.panel'); if (await c.count()) { await c.first().click(); await page.waitForSelector('.claim-steps'); await page.click('.modal [data-action="close"]'); await page.waitForSelector('.month-strip'); }
    // the money panel must match the real change in cash
    const wrong = await page.evaluate(() => { let bad = 0; IT.PRESETS.forEach(p => { const st = IT.save.deserialize(JSON.parse(JSON.stringify(p.save))); for (let i = 0; i < 6 && !st.flags.gameOver; i++) IT.game.playMonth(st); const h = st.history.months; if (h.length < 5) return; [1, 3].forEach(n => { if (Math.abs(IT.ui.month.sum(st, n).net - (h[h.length - 1].cash - h[h.length - 1 - n].cash)) > 1) bad++; }); IT.ui.month.panels(st, 3); IT.ui.street.scene(st); }); return bad; });
    if (wrong) throw new Error('money panel is wrong in ' + wrong + ' cases');
    // N skips the pictures and plays on; "Never" keeps them away
    const t0 = await page.evaluate(() => IT.App.state.t); await page.evaluate(() => { IT.App.queue = []; }); await page.keyboard.press('n');
    if (await page.evaluate(() => IT.App.state.t) !== t0 + 1) throw new Error('N did not play on from the pictures');
    await closeAll();
    // every cause has a picture that draws
    const miss = await page.evaluate(() => { const out = []; let id = 1; const odd = Object.keys(IT.ui.art.SCENES).length; IT.CONFIG.products.forEach(p => p.causes.forEach(cause => { const c = { id: id++, p: p.key, cause, item: 0, loc: 0 }; if (!/<svg/.test(IT.ui.art.scene(c)) || /undefined|NaN/.test(IT.ui.art.scene(c))) out.push(p.key + ':' + cause); })); return odd < 25 ? ['few'] : out; });
    if (miss.length) throw new Error('no picture for ' + miss.join(', '));
  });
  await step('people: a story card, the next chapter remembers it, the People screen', async () => {
    await page.evaluate(() => { const A = IT.App, s = A.state; A.queue = []; s.dilemma = null; s.people = { seen: {}, trust: {} }; IT.dilemmas.makePending(s, IT.dilemmas.def('rokiah_car'), null); A.replaceModal({ type: 'dilemma' }); });
    await expectText('.modal .kicker', /Makcik Rokiah/i);
    if (await page.locator('.modal svg.scene').count() !== 1) throw new Error('no picture on the card');
    await page.locator('.modal .choice').first().click(); await expectText('.after-face', /Makcik Rokiah/);
    await page.click('.modal [data-action="close"]'); await closeAll();
    const x = await page.evaluate(() => { const s = IT.App.state, P = IT.people, D = IT.dilemmas.def, now = P.ready(s, D('rokiah_video')), t = s.t; s.t += 5; const later = P.ready(s, D('rokiah_video')), text = P.textOf(s, D('rokiah_video')), again = P.ready(s, D('rokiah_car')); s.t = t; return { now, later, again, text }; });
    if (x.now || !x.later || x.again || !/lent me a car/.test(x.text)) throw new Error('the story does not follow on: ' + JSON.stringify(x));
    await page.click('nav [data-screen="people"]'); await unfold(); await expectText('.person', /Lend her a car meanwhile/); await expectText('.unmet', /Agent/);
    // every story card points to a real person, a real picture and a real earlier card
    const wrong = await page.evaluate(() => IT.CONFIG.dilemmas.filter(d => d.who).filter(d => !IT.people.find(d.who) || (d.after && !IT.dilemmas.def(d.after)) || (d.textBy && d.textBy.length !== IT.dilemmas.def(d.after).choices.length) || !(/^(calm|office|class)$/.test(d.pic) || IT.ui.art.SCENES[d.pic])).map(d => d.id));
    if (wrong.length) throw new Error('broken story cards: ' + wrong.join(', '));
    await page.click('nav [data-screen="dashboard"]');
  });
  await step('next quarter shows report', async () => {
    for (let i = 0; i < 4; i++) { await page.click('[data-action="play"][data-kind="quarter"]'); if (await page.locator('.modal .month-strip').count()) await page.click('.modal [data-first]'); const m = await page.locator('.modal .kicker').allInnerTexts(); if (m.some(t => /Quarterly report/i.test(t))) return; await closeAll(); }
    throw new Error('no quarterly report');
  });
  await closeAll();
  await step('pricing slider updates preview', async () => {
    await page.click('[data-action="go"][data-screen="pricing"]');
    const before = await page.locator('[data-cell="preview"]').first().innerText();
    const slider = page.locator('input[type=range][data-price]').first();
    await slider.evaluate(el => { el.value = String(Math.round(Number(el.max) * 0.95)); el.dispatchEvent(new Event('input', { bubbles: true })); });
    const after = await page.locator('[data-cell="preview"]').first().innerText();
    if (before === after) throw new Error('preview did not change');
    // typing in the RM box only applies on Enter, and respects the limits
    const box = page.locator('.price-input').first();
    await box.fill('1'); await box.press('Enter');
    const min = await page.locator('input[type=range][data-price]').first().getAttribute('min');
    if (await box.inputValue() !== min) throw new Error('price box did not clamp to the minimum');
    await page.click('[data-action="nudge"][data-f="market"]');
  });
  await step('claims desk filter', async () => {
    await page.click('[data-action="go"][data-screen="claims"]');
    if (await page.locator('.cl-card').count() !== 8 || await page.locator('.claims-table').count()) throw new Error('the desk should open with 8 picture cards and no table');
    await page.click('[data-action="claims-table"]');
    await page.selectOption('[data-filter="status"]', 'P');
    const st = await page.locator('.claims-table .status').allInnerTexts();
    if (st.some(s => !/Paid/.test(s))) throw new Error('filter not applied');
    await page.click('[data-action="sort"][data-k="amt"]');
    await page.click('[data-action="clear-filters"]');
    await page.click('[data-action="status-filter"][data-st="O"]');
    const st2 = await page.locator('.claims-table .status').allInnerTexts();
    if (st2.some(s => !/Open/.test(s))) throw new Error('status card filter not applied');
    await page.check('[data-filter="large"]');
  });
  await step('policy register product switch', async () => {
    await page.click('[data-action="go"][data-screen="policies"]');
    await expectText('.screen', /Your price changes and what customers did/);
  });
  for (const s of ['ops', 'policies', 'reports', 'licences', 'reinsurance', 'invest', 'oversight', 'partners', 'inbox', 'learn', 'saves']) await step('open ' + s, async () => { await page.click(`[data-action="go"][data-screen="${s}"]`); await expectText('.screen-head h1', /\w/); });
  await step('manual save', async () => { await page.click('[data-action="go"][data-screen="saves"]'); await page.click('[data-action="save-manual"]'); await expectText('.screen', /Manual save/); });
  await step('download save', async () => {
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-action="download"]')]);
    const fs = require('fs'); const p = await dl.path(); const j = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (j.format !== 'insurance-tycoon-save') throw new Error('bad file');
  });
  await step('backup as text: copy it, start another company, paste it back', async () => {
    const was = await page.evaluate(() => IT.App.state.meta.companyName + IT.App.state.cash);
    await page.click('[data-action="backup-copy"]'); await page.waitForSelector('.modal .backup-text');
    const text = await page.inputValue('.backup-text'); await page.click('.modal [data-action="close"]');
    if (!text.startsWith('ITSAVE1:')) throw new Error('no backup text');
    await page.evaluate(() => IT.App.loadState(IT.game.newGame({ seed: 9, companyName: 'Other Co' }), true));
    await unfold();
    await page.click('[data-action="backup-paste"]'); await page.fill('#backup-in', text); await page.click('[data-action="backup-load"]');
    await page.waitForFunction(w => IT.App.state.meta.companyName + IT.App.state.cash === w, was);
    await closeAll(); await unfold(); await expectText('.screen', /Before the last switch|Last backup/);
  });
  await step('a big claim: sign-off card, decide later, sign it from the desk, read its story', async () => {
    await page.evaluate(() => { const A = IT.App; A.prefs.tips = false; const s = IT.game.newGame({ seed: 71 }); for (let i = 0; i < 60 && !IT.signoff.view(s); i++) IT.game.playMonth(s); s.dilemma = null; A.loadState(s, true); });
    if (await page.locator('.modal .clues li').count() !== 2) throw new Error('no clues on the card');
    await page.click('.modal [data-action="close"]');
    await page.click('[data-action="go"][data-screen="claims"]'); await page.click('.desk-now [data-action="open-signoff"]');
    await page.click('.modal [data-ch="inv"]'); await expectText('.modal h2', /Investigator sent/);
    await page.click('.modal [data-action="claim-story"]'); await expectText('.claim-steps', /You sent an investigator/);
    await page.click('.modal [data-action="close"]'); await unfold(); await expectText('.desk-log', /You sent an investigator/);
    await page.click('.cl-card'); await expectText('.claim-steps', /It happened/); await page.click('.modal [data-action="close"]');
    if (!(await page.locator('.claims-table').count())) await page.click('[data-action="claims-table"]');
    await page.locator('.claims-table .linklike').first().press('Enter'); await expectText('.claim-steps', /It happened/);
    await page.click('.modal [data-action="close"]');
  });
  await step('dev menu toggle + fast-forward', async () => {
    await page.evaluate(() => { document.querySelector('.nav-set').open = true; });
    await page.check('[data-pref="dev"]');
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="ff"][data-n="4"]');
    await expectText('.modal', /Autopilot report/);
    await closeAll();
    await expectText('.topbar', /DEV RUN/);
  });
  await step('trigger flood and play', async () => {
    await page.click('[data-action="dev-event"][data-id="flood"]');
    await page.click('[data-action="play"][data-kind="month"]');
    await closeAll();
  });
  await step('replay quarter is identical', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="replay"]');
    await expectText('#toast-root .toast:last-child', /identical/);
  });
  await step('load preset year35 + all screens', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="year35"]'); await closeAll();
    for (const s of ['dashboard', 'pricing', 'claims', 'policies', 'reports', 'licences', 'reinsurance']) await page.click(`[data-action="go"][data-screen="${s}"]`);
    await page.click('[data-action="play"][data-kind="quarter"]'); await closeAll();
  });
  await step('late game: report shows all years, inbox filters, family groups on Dashboard, Pricing, report and map', async () => {
    await page.click('[data-action="go"][data-screen="reports"]');
    await page.click('[data-action="range"][data-r="all"]'); await expectText('.report-range .on', /All \d+ years/);
    await page.click('[data-action="rep-table"]'); await page.click('[data-action="all-q"]');
    await page.click('[data-action="go"][data-screen="inbox"]');
    await page.click('[data-action="inbox-filter"][data-f="letter"]');
    const kinds = await page.locator('.inbox-row').evaluateAll(rs => rs.map(r => r.className));
    if (!kinds.length || kinds.some(c => !c.includes('k-letter'))) throw new Error('Regulator filter shows other items');
    await page.click('[data-action="go"][data-screen="dashboard"]');
    // 25 products: one line per family, a button shows every product under family headings
    await expectText('[data-action="dash-products"]', /Show all \d+ products/);
    await page.click('[data-action="dash-tab"][data-tab="products"]');
    await page.click('[data-action="dash-products"]');
    if (await page.locator('.group-row').count() < 3) throw new Error('products not grouped by family');
    await page.click('[data-action="dash-products"]');
    await page.click('[data-action="go"][data-screen="pricing"]');
    if (await page.locator('.ptab-row').count() < 5) throw new Error('pricing tabs not grouped by family');
    await page.click('[data-action="go"][data-screen="reports"]');
    await expectText('[data-action="rep-products"]', /Show all \d+ products/);
    await page.click('[data-action="go"][data-screen="map"]');
    const pins0 = await page.locator('.statemap .pin').count();
    await unfold(); await page.click('[data-action="map-fam"][data-f="motor"]');
    if (!(await page.locator('[data-action="map-fam"][data-f="motor"][aria-pressed="false"]').count())) throw new Error('map family filter did not switch off');
    await page.click('[data-action="map-fam"][data-f="motor"]');   // the fold stayed open
    if (await page.locator('.statemap .pin').count() !== pins0) throw new Error('map family filter did not come back');
  });
  await step('decision card: answer it and see its effect on the Dashboard', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="level50"]'); await closeAll();
    await page.click('[data-action="go"][data-screen="dashboard"]');
    await page.evaluate(() => { IT.App.prefs.tips = false; const A = IT.App; IT.dilemmas.ensure(A.state);
      A.state.dilemma = { id: 'flood_backlog', t: A.state.t, data: { claims: 300 }, text: 'test' }; A.queue.push({ type: 'dilemma' }); A.flush(); });
    if (!(await page.locator('.modal .choice').count())) throw new Error('no decision card');
    await page.locator('.modal .choice').first().click();
    await expectText('.modal h2', /Hire temporary loss adjusters/);
    await page.locator('.modal [data-action="close"]').click();
    await expectText('.effects', /claims team capacity/);
  });
  await step('Johor map: whole state, a district by keyboard, zoom into greater JB, an area', async () => {
    await page.click('[data-action="go"][data-screen="map"]'); await closeAll();
    if (!(await page.locator('.statemap .dist').count())) throw new Error('no districts on the state map');
    if (!(await page.locator('.statemap .pin').count())) throw new Error('no claim pins on the state map');
    await page.locator('.statemap g[data-action="map-district"][data-k="segamat"]').focus(); await page.keyboard.press('Enter');
    await expectText('.map-panel h2', /Segamat/);
    await page.locator('.statemap g[data-action="map-district"][data-k="jb"]').focus(); await page.keyboard.press('Enter');
    await page.locator('.map-panel [data-action="map-zoom"][data-z="jb"]').click();
    if (!(await page.locator('.jbmap .pin').count())) throw new Error('no claim pins on the greater JB map');
    await page.locator('.jbmap [data-action="map-area"][data-i="3"]').click();
    await expectText('.map-panel h2', /Skudai/);
    await page.locator('[data-map="risk"]').check();
    if (!(await page.locator('.jbmap .risk').count())) throw new Error('flood risk layer missing');
  });
  await step('open a district from the map, then see it in Licences', async () => {
    const k = await page.evaluate(() => { const st = IT.App.state; const d = IT.districts.list().find(x => !IT.districts.isOpen(st, x.key));
      if (!d) return null; IT.game.dev.setLevel(st, IT.ladder.max()); st.cash += 1e9; IT.App.view.map = { zoom: 'state', district: d.key, area: null, months: 1, risk: false }; IT.App.render(); return d.key; });
    if (!k) return;   // every district already open in this preset
    await page.click(`.map-panel [data-action="open-district"][data-k="${k}"]`);
    await page.click('.modal [data-action="confirm-yes"]');   // the double-check (iteration 31)
    await expectText('.modal', /Branch office opens/); await closeAll();
    if (!(await page.evaluate(k => IT.districts.isOpen(IT.App.state, k), k))) throw new Error('district did not open');
    await page.click('[data-action="go"][data-screen="licences"]'); await closeAll();
    await expectText('.district-card', /Districts of Johor/);
  });
  await step('ladder: next rewards on the Dashboard, a level-up with several rewards, badges in Licences', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="start"]'); await closeAll();
    await page.click('[data-action="go"][data-screen="dashboard"]');
    if (await page.locator('.next-rewards li').count() !== 3) throw new Error('Next rewards should list 3 levels');
    await page.evaluate(() => { const A = IT.App, st = A.state; IT.App.prefs.tips = false;
      st.cp = IT.CONFIG.levelThresholds[19]; const res = IT.progression.applyPoints(st, []); A.queue.push({ type: 'level', res }); A.flush(); });
    await expectText('.modal .level-badge', /20/);
    await expectText('.modal', /District permit/);
    if (!(await page.locator('.modal .reward-list li').count())) throw new Error('level-up shows no small rewards');
    await closeAll();
    await page.click('[data-action="go"][data-screen="licences"]'); await closeAll();
    const txt = await page.locator('.company-card').first().textContent();
    if (!/Badges \(\d+\)/.test(txt)) throw new Error('no badges on the Licences screen: ' + txt.slice(0, 120));
  });
  await step('investments: change style, once a quarter, shown on the Dashboard', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="level50"]'); await closeAll();
    await page.click('[data-action="go"][data-screen="invest"]'); await closeAll();
    await page.evaluate(() => { IT.App.state.invest.changedAt = -99; IT.App.render(); });
    const target = await page.evaluate(() => IT.App.state.invest.style === 'bold' ? 'safe' : 'bold');
    await page.click(`[data-action="inv-style"][data-id="${target}"]`);
    if (await page.evaluate(() => IT.App.state.invest.style) !== target) throw new Error('style did not change');
    await expectText('.ri-option.selected', target === 'bold' ? /Bold/ : /Safe/);
    if (await page.locator('[data-action="inv-style"]').count()) throw new Error('style can be changed twice in one quarter');
    await page.click('[data-action="go"][data-screen="dashboard"]'); await closeAll();
    await expectText('.invest-card', target === 'bold' ? /Bold/ : /Safe/);
  });
  await step('audit & regulator: reserve strength, inspection warning on the Dashboard', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="level50"]'); await closeAll();
    await page.click('[data-action="go"][data-screen="oversight"]'); await closeAll();
    await page.evaluate(() => { IT.App.state.oversight.changedAt = -99; IT.App.render(); });
    await page.click('[data-action="ov-strength"][data-id="optimistic"]');
    if (await page.evaluate(() => IT.App.state.oversight.strength) !== 'optimistic') throw new Error('strength did not change');
    await expectText('.ri-option.selected', /Optimistic/);
    await unfold(); await expectText('.screen', /chance the auditor objects/i);
    // a regulator visit finds the optimistic reserves: a warning with a deadline
    await page.evaluate(() => { const st = IT.App.state, h = st.history.months; st.cash += 1e8;   // a healthy company, so the solvency banner does not take priority
      IT.oversight.inspect(st, { letters: [] }, h[h.length - 1]); st.dilemma = null; IT.App.render(); });
    if (!(await page.evaluate(() => IT.App.state.oversight.warnings.some(w => w.kind === 'reserves')))) throw new Error('no reserves warning');
    await page.click('[data-action="go"][data-screen="dashboard"]'); await closeAll();
    await expectText('.status-banner', /Regulator warning/);
    await page.click('[data-action="go"][data-screen="oversight"]'); await closeAll();
    await expectText('.screen', /fix by/);
  });
  await step('level reward: pick one of three, see it work, and read a "Because you" note', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="level20"]'); await closeAll();
    await page.evaluate(() => { const A = IT.App, st = A.state; st.picks = [{ l: 21, o: ['news', 'voucher', 'grant'] }, { l: 22, o: ['award', 'agents', 'safety'] }]; A.queue = []; A.screen = 'dashboard'; A.render(); });
    await page.click('.todo [data-action="next-pick"]');
    if (await page.locator('.modal .pick-card').count() !== 3) throw new Error('there should be three rewards to pick from');
    await page.click('.modal .pick-card[data-id="voucher"]'); await expectText('.modal h2', /licence voucher/i);
    await page.click('.modal [data-action="next-pick"]'); await page.click('.modal .pick-card[data-id="agents"]'); await page.click('.modal [data-action="close"]');
    if (await page.locator('.todo [data-action="next-pick"]').count()) throw new Error('the reminder is still there');
    await page.click('[data-action="go"][data-screen="licences"]'); await expectText('#screen', /Your voucher: 10% off/);
    await page.evaluate(() => { const A = IT.App, st = A.state; IT.game.setPrice(st, 'car', 0, st.products.car.segments[0].price * 1.1); do { IT.game.playMonth(st); } while (st.t % 3 !== 0); st.dilemma = null; st.signoff.pending = null; A.queue = []; A.replaceModal({ type: 'quarter', q: st.history.quarters[st.history.quarters.length - 1] }); });
    await expectText('.modal .because', /Because you raised Car prices/);
    await closeAll();
  });
  await step('January goals: swap one, make one harder, save; the race with Madam Helena in the annual report', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="level20"]'); await closeAll();
    await page.evaluate(() => { const A = IT.App, st = A.state; A.screen = 'dashboard'; st.people.seen.helena_hello = [st.t, 0, 1]; let r; do { st.dilemma = null; st.signoff.pending = null; r = IT.game.playMonth(st); } while (!r.year); st.dilemma = null; st.signoff.pending = null; A.queue = []; A.render(); A.queue.push({ type: 'year', y: r.year, q: r.quarter }, { type: 'goals' }); A.flush(); });
    await expectText('.modal .duel', /Of every RM 100/);
    await page.click('.modal [data-action="close"]');
    await expectText('.modal h2', /Your goals for/);
    const off = page.locator('.modal .goal:not(.on) .goal-main'), on = page.locator('.modal .goal.on .goal-main');
    await on.nth(1).click(); await expectText('.goal-count', /Choose 1 more/);
    await off.last().click(); await page.locator('.modal .goal-hard').first().click();
    if (!(await page.evaluate(() => document.activeElement.classList.contains('goal-hard')))) throw new Error('focus is lost after a tap');
    await expectText('.goal-count', /Worth \d+ points/);
    await page.click('.modal [data-action="goals-save"]');
    await expectText('.board-card', /Harder:/); await expectText('.race-line', /Your race with Madam Helena/);
    await closeAll();
  });
  await step('partners: a sales partner, a shared risk led from a decision card', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="level100"]'); await closeAll();
    await page.click('[data-action="go"][data-screen="partners"]'); await closeAll();
    await page.evaluate(() => { IT.App.state.partners.salesChanged = {}; IT.App.render(); });
    const was = await page.evaluate(() => IT.partners.signed(IT.App.state, 'bank'));
    await page.click(`[data-action="partner-sales"][data-id="bank"][data-on="${was ? 0 : 1}"]`);
    if (await page.evaluate(() => IT.partners.signed(IT.App.state, 'bank')) === was) throw new Error('bank agreement did not change');
    if (await page.locator('[data-action="partner-sales"][data-id="bank"]').count()) throw new Error('agreement can be changed twice in one quarter');
    // a co-insurance offer arrives as a decision card; lead it
    await page.evaluate(() => { const A = IT.App, st = A.state; A.prefs.tips = false; st.dilemma = null;
      IT.partners.coinsCard(st, st.history.months[st.history.months.length - 1]); A.queue.push({ type: 'dilemma' }); A.flush(); });
    await expectText('.modal', /Share a big risk/);
    await page.locator('.modal .choice').first().click();
    await page.locator('.modal [data-action="close"]').click();
    await page.click('[data-action="go"][data-screen="partners"]'); await closeAll();
    await expectText('.screen', /Leader/);
    await expectText('.screen', /Starts/);
  });
  await step('operations: auto-staff off, hire by hand, order an IT system', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="level50"]'); await closeAll();
    await page.click('[data-action="go"][data-screen="ops"]'); await closeAll();
    if (await page.locator('[data-action="ops-team"]').count()) throw new Error('team buttons shown while auto-staff is on');
    await page.click('[data-action="ops-auto"]');
    if (await page.evaluate(() => IT.App.state.ops.auto)) throw new Error('auto-staff still on');
    const before = await page.evaluate(() => IT.App.state.ops.teams.claims.n + IT.ops.pending(IT.App.state, 'claims'));
    await page.click('[data-action="ops-team"][data-k="claims"][data-d="5"]');
    const after = await page.evaluate(() => IT.App.state.ops.teams.claims.n + IT.ops.pending(IT.App.state, 'claims'));
    if (after !== before + 5) throw new Error('hiring did not add 5: ' + before + ' -> ' + after);
    await expectText('.ops-team', /hired/);
    await page.evaluate(() => { IT.App.state.cash += 1e7; IT.App.render(); });
    if (await page.locator('[data-action="ops-it"]').count()) { await page.click('[data-action="ops-it"]'); await page.click('.modal [data-action="confirm-yes"]'); await expectText('.screen', /Ready/); }
    await page.click('[data-action="ops-auto"]');
    if (!(await page.evaluate(() => IT.App.state.ops.auto))) throw new Error('auto-staff did not come back on');
  });
  await step('rivals and board: league table, goals, the December verdict', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="level50"]'); await closeAll();
    await page.click('[data-action="go"][data-screen="dashboard"]'); await closeAll();
    await expectText('.league-card', /\(you\)/);
    await expectText('.board-card', /Board goals/);
    await expectText('.office-card', /staff/);
    let seen = false;
    for (let i = 0; i < 14 && !seen; i++) {   // shocks and decision cards can stop a quarter early
      await page.click('[data-action="play"][data-kind="quarter"]');
      for (let k = 0; k < 30; k++) {
        if (await page.locator('.modal .board-verdict').count()) { seen = true; break; }
        const ch = page.locator('.modal .choice'); if (await ch.count()) { await ch.first().click(); continue; }
        const b = page.locator('.modal [data-action="close"]'); if (await b.count() === 0) break; await b.first().click();
      }
    }
    if (!seen) throw new Error('no board verdict in the annual report');
    await expectText('.modal .board-verdict', /goals met/);
    await closeAll();
    await expectText('.board-card', /Board goals/);
  });
  await step('takaful: the fund, the wakalah fee, retakaful', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="year35"]'); await closeAll();
    await page.click('[data-action="go"][data-screen="takaful"]'); await closeAll();
    await expectText('.screen', /participants' fund now/);
    await page.evaluate(() => { const t = IT.App.state.takaful; t.feeAt = -99; t.shareAt = -99; IT.App.render(); });
    const fee = await page.evaluate(() => IT.App.state.takaful.fee), want = fee === 0.3 ? 0.2 : 0.3;
    await page.click(`[data-action="tk-set"][data-what="fee"][data-v="${want}"]`);
    if (await page.evaluate(() => IT.App.state.takaful.fee) !== want) throw new Error('fee did not change');
    await page.click('[data-action="tk-set"][data-what="retakaful"][data-v="strong"]');
    if (await page.evaluate(() => IT.App.state.takaful.re) !== 'strong') throw new Error('retakaful did not change');
    await expectText('.ri-option.selected', /Strong retakaful/);
    await page.click('[data-action="go"][data-screen="pricing"]'); await closeAll();
    await page.evaluate(() => { IT.App.view.pricing = Object.assign(IT.App.view.pricing || {}, { product: 'tcar' }); IT.App.render(); });
    await expectText('.product-card', /Takaful/);
    await page.click('[data-action="go"][data-screen="dashboard"]'); await closeAll();
    await expectText('.takaful-card', /In the fund/);
  });
  await step('map panel: slides in, shows claims, closes, opens a district', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="level50"]'); await closeAll();
    await page.click('[data-action="go"][data-screen="claims"]'); await closeAll();
    await page.click('.mp-handle');
    await page.waitForSelector('.mp.open .satmap');
    await expectText('.mp-body', /Johor from above/);
    if (await page.locator('.mp-feed li').count() < 1) throw new Error('no claims in the panel feed');
    await page.keyboard.press('Escape');
    if (await page.locator('.mp.open').count()) throw new Error('Escape did not close the panel');
    await page.keyboard.press('m');
    if (!(await page.locator('.mp.open').count())) throw new Error('M did not open the panel');
    await page.click('.mp .area-hit[data-k="muar"]');
    await expectText('.map-panel h2', /Muar/);
    if (!(await page.locator('#mappanel[hidden]').count())) throw new Error('panel should hide on the map screen');
    await page.evaluate(() => IT.ui.mapPanel.toggle(IT.App, false));
  });
  await step('breaking news: comic pop-up, see it on the map, the setting, a flash card', async () => {
    await page.click('[data-action="go"][data-screen="dashboard"]'); await closeAll();
    await page.evaluate(() => { const st = IT.App.state, before = IT.ui.news.snapshot(st); IT.events.start(st, 'flood'); IT.App.handleReports([{ events: [st.events.active.slice(-1)[0]], letters: [] }], before); });
    await expectText('.modal .front', /BREAKING NEWS/);
    if (!(await page.locator('.modal .front img[alt^="Cartoon"]').count())) throw new Error('the comic has no description');
    await page.click('[data-action="news-map"]');
    await page.waitForSelector('.mp.open');
    await page.keyboard.press('Escape');
    await page.evaluate(() => { document.querySelector('.nav-set').open = true; });
    await page.selectOption('select[data-newsmode]', 'none');
    const n = await page.evaluate(() => { const st = IT.App.state, before = IT.ui.news.snapshot(st); IT.events.start(st, 'fraud'); IT.App.handleReports([{ events: [st.events.active.slice(-1)[0]], letters: [] }], before); return document.querySelectorAll('.modal .front').length; });
    if (n) throw new Error('"No pop-ups" still showed a pop-up');
    await page.selectOption('select[data-newsmode]', 'big');
    await page.evaluate(() => { const st = IT.App.state, before = IT.ui.news.snapshot(st); IT.events.start(st, 'dengue'); IT.App.handleReports([{ events: [st.events.active.slice(-1)[0]], letters: [] }], before); });
    await page.waitForSelector('.flash:has-text("Dengue")');
    await page.click('.flash:has-text("Dengue") .flash-x');
    await page.click('[data-action="go"][data-screen="inbox"]'); await closeAll();
    await page.click('[data-action="inbox-filter"][data-f="clips"]');
    if (!(await page.locator('.clip').count())) throw new Error('no news clippings');
  });
  await step('notes: one card at a time, none over a pop-up, the tray behind the bell (iteration 41)', async () => {
    await page.click('nav [data-screen="pricing"]'); await closeAll();
    const r = await page.evaluate(() => { const A = IT.App, N = IT.ui.news; IT.ui.notes.reset(); A.closeModal();
      for (let i = 0; i < 4; i++) N.flash(A, { tone: 'plain', title: 'Note ' + i }); const cards = document.querySelectorAll('.flash').length;
      IT.ui.notes.reset(); A.modal('<h2>Test</h2><button data-action="close">Close</button>', 'test'); N.flash(A, { tone: 'plain', title: 'Under a pop-up' }); const over = document.querySelectorAll('.flash').length;
      A.closeModal(); return { cards, over, after: document.querySelectorAll('.flash').length }; });
    if (r.cards !== 1 || r.over !== 0 || r.after !== 1) throw new Error(JSON.stringify(r));
    await page.click('.bell'); await expectText('#notes-tray', /Under a pop-up/); await page.keyboard.press('Escape');
    if (await page.locator('#notes-tray').isVisible()) throw new Error('Escape did not close the tray');
    // tips sit inside the page, so they cannot cover a button
    if (!(await page.evaluate(() => { const A = IT.App, was = A.prefs.tips; A.prefs.tips = true; A.tipQueue = ['reserves']; A.showTip(); const ok = !!document.querySelector('#screen .tipcard') && !document.querySelector('#toast-root .tipcard'); A.tipQueue = []; A.prefs.tips = was; A.showTip(); return ok; }))) throw new Error('the tip is not inside the page');
  });
  await step('pricing: the RM 100 bar adds up, the numbers open (iteration 42)', async () => {
    const wrong = await page.evaluate(() => { const A = IT.App, out = []; IT.products.activeKeys(A.state).forEach(k => { A.view.pricing = { product: k }; A.render();
      document.querySelectorAll('.money-bar').forEach(b => { const m = b.getAttribute('aria-label').match(/RM (\d+) claims, RM (\d+) [^,]+, RM (\d+) (.+?)\./); if (!m || +m[1] + +m[2] + (m[4] === 'short' ? -m[3] : +m[3]) !== 100) out.push(k + ': ' + b.getAttribute('aria-label')); }); }); return out; });
    if (wrong.length) throw new Error(wrong[0]);
    if (await page.locator('.pv-more').first().isVisible()) throw new Error('numbers should start folded'); await page.click('[data-pricemore]'); if (!(await page.locator('.pr-preview .pv-more').first().isVisible())) throw new Error('numbers did not open'); await page.click('[data-pricemore]');
  });
  await step('licences as a shelf, a celebration, a price limit you can read (iterations 44-46)', async () => {
    await page.evaluate(() => { const A = IT.App, st = A.state; st.dilemma = null; st.level = Math.max(st.level, 12); st.cash += 3e7; IT.reserves.recompute && IT.reserves.recompute(st); A.queue = []; A.screen = 'licences'; A.render(); });
    const n = await page.evaluate(() => IT.products.activeKeys(IT.App.state).length);
    await page.locator('#screen [data-action="buy"]').first().click(); await page.waitForTimeout(200); await page.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].find(x => /Yes, buy/.test(x.innerText)); if (b) b.click(); });
    await page.waitForSelector('.modal .celebrate'); if (await page.evaluate(() => IT.products.activeKeys(IT.App.state).length) !== n + 1) throw new Error('the licence was not bought');
    await page.click('.modal [data-action="won-price"]'); await expectText('h1', /Pricing desk/);
    const box = page.locator('.price-input').first(); await box.fill('1'); await box.press('Enter'); await expectText('#toast-root', /Lowest price here: RM/);
  });
  await step('the map from above: districts, flood risk in colour and drops', async () => {
    await page.evaluate(() => { const A = IT.App; A.screen = 'map'; A.view.map.risk = true; A.render(); });
    const r = await page.evaluate(() => [document.querySelectorAll('.jbmap.full .dist-risk').length, document.querySelectorAll('.jbmap.full .drop').length]);
    if (r[0] !== 10 || r[1] < 15) throw new Error('flood risk: ' + r); if (await page.evaluate(() => { const i = [...document.querySelectorAll('[id]')].map(e => e.id); return i.length !== new Set(i).size; })) throw new Error('two things on the page have the same id'); await page.evaluate(() => { IT.App.view.map.risk = false; IT.App.render(); });
  });
  await step('my office in 3D: every stage, buy, move, turn, wishes, keyboard, without 3D (iterations 47-48)', async () => {
    await closeAll(); await page.click('nav [data-screen="office"]'); await page.waitForSelector('.o3-host .o3-canvas', { timeout: 15000 });
    const painted = () => page.evaluate(() => { const c = IT.ui.office3d.canvas; { const E = IT.ui.office3d; E.place(); E.r.render(E.scene, E.cam); } const x = document.createElement('canvas'); x.width = x.height = 40; const g = x.getContext('2d'); g.drawImage(c, 0, 0, 40, 40); const s = new Set(), d = g.getImageData(0, 0, 40, 40).data; for (let i = 0; i < d.length; i += 4) s.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return s.size; });
    for (let i = 0; i < 5; i++) for (const m of ['in', 'out']) { await page.click(`.of-stages [data-i="${i}"]`); await page.click(`[data-m="${m}"]`); const n = await painted(); if (n < 15) throw new Error(`stage ${i} ${m}: only ${n} colours`); }
    await page.evaluate(() => { const A = IT.App; IT.office.ensure(A.state).coins = 200; A.view.office = { mode: 'in', look: null, tab: 'shop', cat: 'green' }; A.render(); });
    const put = () => page.evaluate(() => JSON.stringify(IT.App.state.deco.put)), cash = await page.evaluate(() => IT.App.state.cash);
    for (const id of ['fern', 'palm', 'fern']) await page.click(`.of-item[data-id="${id}"]`);
    let a = await put(); await page.click('.of-bar [data-x="1"]'); if (await put() === a) throw new Error('the arrow did not move it');
    a = await put(); await page.focus('.o3-canvas'); await page.keyboard.press('ArrowLeft'); if (await put() === a) throw new Error('the keyboard did not move it');
    if (!(await page.evaluate(() => IT.App.state.deco.done.length))) throw new Error('three plants did not make a wish come true');
    await page.click('[data-t="quests"]'); await expectText('.of-done', /[1-9] of 9/); await page.click('.of-bar [data-action="of-store"]'); await expectText('.of-body', /Store room/); await page.click('[data-action="of-unbox"]');
    if (await page.evaluate(() => IT.App.state.cash) !== cash) throw new Error('decorating changed the company cash');
    await page.evaluate(() => { const E = IT.ui.office3d; E.wasInit = E.init; E.ready = false; E.init = () => Promise.resolve(false); IT.App.render(); }); await page.waitForSelector('.o3-plan'); await page.click('.o3-plan [data-k="0"]'); await page.waitForSelector('.of-bar');
    await page.evaluate(() => { const E = IT.ui.office3d; E.init = E.wasInit; E.ready = true; IT.App.render(); });
  });
  await step('within reach, what changed, fix a goal, explain a word, bigger text (iteration 49)', async () => {
    await page.click('nav [data-screen="dashboard"]'); if (await page.locator('.reach .rc').count() !== 3) throw new Error('three things within reach');
    await page.click('[data-action="play"][data-kind="month"]'); await closeAll(); await expectText('.moved', /What changed/);
    await page.click('.rc[data-screen="office"]'); await expectText('h1', /My office/); await page.click('nav [data-screen="dashboard"]'); await page.click('.rc[data-tab="rivals"]'); if (!(await page.isVisible('#dash-rivals'))) throw new Error('the race did not open');
    await page.click('[data-tab="money"]'); await page.locator('#dash-money .help').first().click(); await page.waitForSelector('.help-pop'); await page.keyboard.press('Escape'); if (await page.locator('.help-pop').count()) throw new Error('Escape did not close the explanation');
    await page.evaluate(() => { document.querySelector('.nav-set').open = true; }); await page.check('[data-pref="big"]'); if (!(await page.evaluate(() => document.body.classList.contains('big-text')))) throw new Error('bigger text'); await page.uncheck('[data-pref="big"]'); await page.click('[data-tab="goals"]');
  });
  await step('the two fonts are inside the page and in use (iteration 51)', async () => {
    const r = await page.evaluate(async () => { await document.fonts.ready; const f = s => getComputedStyle(document.querySelector(s)).fontFamily;
      return { faces: [...document.fonts].filter(x => x.status === 'loaded').map(x => x.family.replace(/"/g, '')), body: f('body'), head: f('main h1, main h2') }; });
    for (const n of ['IBM Plex Sans', 'Source Serif 4']) if (!r.faces.includes(n)) throw new Error(n + ' did not load');
    if (!/^"?IBM Plex Sans/.test(r.body) || !/^"?Source Serif 4/.test(r.head)) throw new Error('wrong font: ' + r.body + ' / ' + r.head);
  });
  await step('music follows the scene, effects, mute, volume (iteration 50)', async () => {
    await closeAll(); await page.click('nav [data-screen="learn"]');
    const plays = async id => { for (let i = 0; i < 30; i++) { if (await page.evaluate(() => IT.ui.sound.playing()) === id) return; await page.waitForTimeout(100); } throw new Error('expected ' + id + ', got ' + await page.evaluate(() => IT.ui.sound.playing())); };
    const heard = n => page.evaluate(n => IT.ui.sound.state.last[n] || 0, n);
    await page.evaluate(() => { const st = IT.App.state, l = st.history.months[st.history.months.length - 1]; if (l) l.events = []; st.events.active = []; st.cash += 1e8; IT.App.render(); });
    await plays('desk'); for (const s of ['map', 'people', 'office']) { await page.click(`nav [data-screen="${s}"]`); await plays(s); }
    for (const [o, id] of [[0, 'street1'], [3, 'street2'], [10, 'street3']]) { await page.evaluate(o => { IT.App.state.office = o; IT.App.screen = 'dashboard'; IT.App.render(); }, o); await plays(id); }
    await page.evaluate(() => { const st = IT.App.state; if (!st.history.months.length) IT.game.playMonth(st); st.history.months[st.history.months.length - 1].events = ['flood']; IT.App.render(); }); await plays('flood');
    await page.evaluate(() => { const st = IT.App.state; IT.App.keep = st.cash; st.cash = -1e10; IT.App.render(); }); await plays('danger');
    await page.evaluate(() => { const st = IT.App.state; st.cash = IT.App.keep; st.history.months[st.history.months.length - 1].events = []; IT.App.render(); });
    const p = await heard('page'); await page.click('nav [data-screen="claims"]'); if (await heard('page') !== p + 1) throw new Error('no sound for a new screen');
    await page.click('.mute'); await page.waitForTimeout(100); if (await page.evaluate(() => IT.ui.sound.playing() || IT.App.prefs.sound)) throw new Error('mute did not stop the music'); if (await page.getAttribute('.mute', 'aria-pressed') !== 'true') throw new Error('the mute button does not say it is on');
    await page.click('.mute'); await plays('desk'); await page.evaluate(() => { document.querySelector('.nav-set').open = true; const r = document.querySelector('[data-vol="volMusic"]'); r.value = 0; r.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(100); if (await page.evaluate(() => IT.ui.sound.playing())) throw new Error('music at 0 still plays');
    await page.evaluate(() => { const r = document.querySelector('[data-vol="volMusic"]'); r.value = 45; r.dispatchEvent(new Event('input', { bubbles: true })); }); await plays('desk');
    const bad = await page.evaluate(() => { const st = IT.ui.sound.state.band.a, out = []; Object.keys(IT.ui.sound.FX).forEach(k => { try { IT.ui.sound.FX[k][1](IT.ui.sound.state.band.I, st.currentTime + .01, IT.ui.sound.state.band.fx, .5); } catch (e) { out.push(k + ': ' + e.message); } }); return out; }); if (bad.length) throw new Error(bad[0]);
  });
  await step('dashboard: what waits for you, four tabs (iteration 43)', async () => {
    await page.click('nav [data-screen="dashboard"]'); await closeAll();
    for (const [t, re] of [['rivals', /Johor league table/], ['money', /Company health/], ['products', /Events and news/], ['goals', /Board goals/]]) { await page.click(`[data-tab="${t}"]`); await expectText('#dash-' + t, re); if (await page.locator('.dash-panel:visible').count() !== 1) throw new Error('more than one tab open'); }
    const todo = await page.evaluate(() => { const A = IT.App; IT.ladder.ensure(A.state).picks = [{ l: 7, o: ['news', 'voucher', 'training'] }]; A.render(); const t = document.querySelector('.todo').innerText; IT.ladder.ensure(A.state).picks = []; A.render(); return t; });
    if (!/A reward to pick/.test(todo)) throw new Error('the reward is not on the list');
  });
  await step('reassurance: saved note, undo last month, double-check before a spend', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="level50"]'); await closeAll();
    await expectText('.topbar .savechip', /Saved/);
    const before = await page.evaluate(() => ({ t: IT.App.state.t, cash: IT.App.state.cash, rng: IT.App.state.rng }));
    await page.click('[data-action="play"][data-kind="month"]'); await closeAll();
    const once = await page.evaluate(() => ({ t: IT.App.state.t, cash: IT.App.state.cash }));
    if (!(await page.evaluate(() => !!localStorage.getItem('insurance-tycoon:latest')))) throw new Error('no monthly save');
    await page.click('[data-action="undo"]');
    const back = await page.evaluate(() => ({ t: IT.App.state.t, cash: IT.App.state.cash, rng: IT.App.state.rng }));
    if (JSON.stringify(back) !== JSON.stringify(before)) throw new Error('undo did not restore the month');
    await page.click('[data-action="play"][data-kind="month"]'); await closeAll();
    const again = await page.evaluate(() => ({ t: IT.App.state.t, cash: IT.App.state.cash }));
    if (JSON.stringify(again) !== JSON.stringify(once)) throw new Error('replaying the month after undo gave a different result');
    await page.click('[data-action="go"][data-screen="licences"]'); await closeAll();
    const cash = await page.evaluate(() => IT.App.state.cash);
    await page.locator('[data-action="buy"]').first().click();
    await expectText('.modal', /please check/i);
    await page.keyboard.press('Escape');
    if (cash !== await page.evaluate(() => IT.App.state.cash)) throw new Error('"Not now" still spent money');
  });
  await step('near-bankruptcy preset reaches game over', async () => {
    await page.click('[data-action="go"][data-screen="dev"]');
    await page.click('[data-action="preset"][data-id="nearbust"]');
    await closeAll(true);   // the save may open with a decision card waiting
    for (let i = 0; i < 8; i++) {
      const go = page.locator('[data-action="play"][data-kind="quarter"]');
      if (await go.count() === 0) break;
      await go.click();
      await closeAll(true);
      if (await page.locator('.gameover').count()) break;
    }
    await expectText('.modal', /has closed/);
    await closeAll();
    await expectText('.topbar', /GAME OVER/);
  });
  await step('phone: menu folds away, time buttons stay at the bottom, play a month', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    const ph = await ctx.newPage(); ph.on('pageerror', e => errors.push('phone: ' + e.message)); ph.setDefaultTimeout(5000);
    await ph.goto(URL + '#preset=level50&screen=dashboard'); await ph.waitForTimeout(300);
    await ph.evaluate(() => { IT.App.prefs.tips = false; document.querySelectorAll('.tipcard').forEach(e => e.remove()); });
    const w = await ph.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    if (w[0] > w[1] + 1) throw new Error('page is wider than the phone: ' + w.join(' > '));
    if (await ph.locator('#sidenav').isVisible()) throw new Error('menu should be folded away');
    const bar = await ph.locator('[data-action="play"][data-kind="month"]').boundingBox();
    if (!bar || bar.y < 844 - 34 - 70) throw new Error('Next month is not in the bottom bar');
    await ph.locator('.navtoggle').tap(); await ph.waitForTimeout(350);
    if (!await ph.locator('#sidenav').isVisible()) throw new Error('menu did not open');
    await ph.locator('#sidenav [data-screen="claims"]').tap(); await ph.waitForTimeout(350);
    if (await ph.evaluate(() => IT.App.screen) !== 'claims' || await ph.locator('#sidenav').isVisible()) throw new Error('menu did not take me to Claims and close');
    const t = await ph.evaluate(() => IT.App.state.t);
    await ph.locator('[data-action="play"][data-kind="month"]').tap(); await ph.waitForTimeout(300);
    await ph.evaluate(() => { IT.App.queue = []; IT.App.closeModal(); });
    if (await ph.evaluate(() => IT.App.state.t) !== t + 1) throw new Error('Next month did not play from the phone');
    await ctx.close();
  });
  await step('since you last played: shown after a long break, not after a short one; friends help', async () => {
    await page.evaluate(() => { const A = IT.App, st = A.state = IT.game.newGame({ seed: 77 }); for (let i = 0; i < 14; i++) IT.game.playMonth(st); A.queue = []; A.closeModal(); st.people.trust.tan = 4; delete st.people.seen.tan_retire; st.people.seen.tan_sign = [st.t, 0, 1]; const rec = st.people; st.people = JSON.parse(JSON.stringify(rec)); A.saveNow(); A.saveNow = () => {}; });
    const age = () => page.evaluate(() => Object.keys(localStorage).filter(k => /:(latest|manual|previous|auto\d+)$/.test(k)).forEach(k => { const o = JSON.parse(localStorage.getItem(k)); o.savedAt = new Date(Date.now() - (k.endsWith('latest') ? 3 : 9) * 864e5).toISOString(); localStorage.setItem(k, JSON.stringify(o)); }));
    const back = async () => { await page.goto(URL.replace(/#.*/, '')); await page.waitForSelector('[data-action="start-continue"]'); };
    await back(); await age(); await back();
    await page.click('[data-action="start-continue"]'); await expectText('.modal .welcome', /3 days ago[\s\S]*Welcome back/i); await closeAll();
    await page.click('nav [data-screen="people"]'); await expectText('#screen', /careful drivers: car claims cost 1.5% less/);
    await page.evaluate(() => IT.App.saveNow()); await back(); await page.click('[data-action="start-continue"]');
    if (await page.locator('.welcome').count()) throw new Error('welcome back shown after a few seconds');
    await closeAll();
  });
  await browser.close();
  if (errors.length) fails.push('JS errors: ' + [...new Set(errors)].join(' | '));
  console.log(fails.length ? '\nFAILED:\n' + fails.join('\n') : '\nAll UI smoke steps passed');
  process.exitCode = fails.length ? 1 : 0;
})();
