/* =====================================================================
   SCREENSHOTS - opens the game in a headless browser (from the local
   file, no server), loads each preset and photographs every screen at
   1440x900 and 1024x768 ("mappanel" = the dashboard with the
   slide-in map open, "breaking" = a flood front page). Also reports JavaScript errors.
     node tools/screenshot.js iter-01 [--presets start,level50] [--screens dashboard,claims] [--sizes 1440]
   ===================================================================== */
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');

function arg(name, d) { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : d; }
const outName = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'latest';
const PRESETS = arg('presets', 'start,level20,level50,level100,year35,nearbust').split(',');
const SCREENS = arg('screens', 'dashboard,office,pricing,claims,ops,map,people,policies,reports,licences,reinsurance,invest,oversight,partners,takaful,inbox,learn,saves,dev,mappanel,breaking').split(',');
const SIZES = arg('sizes', '1440,1024').split(',').map(w => w === '1440' ? { w: 1440, h: 900 } : { w: 1024, h: 768 });
const scale = Number(arg('scale', 1));

(async () => {
  const dir = path.join(ROOT, 'screenshots', outName);
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];
  let n = 0;
  for (const size of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: scale });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    for (const p of PRESETS) {
      for (const s of SCREENS) {
        // "mappanel" = the dashboard with the slide-in Johor map open, after its live show has played
        const panel = s === 'mappanel', breaking = s === 'breaking';
        const url = 'file://' + path.join(ROOT, 'index.html') + `#preset=${p}&screen=${panel || breaking ? 'dashboard' : s}`;
        await page.goto('about:blank');
        await page.goto(url);
        await page.waitForTimeout(150);
        // "breaking" = a monsoon flood front page, as the news shows it
        if (breaking) { await page.evaluate(() => { document.querySelectorAll('.tipcard').forEach(e => e.remove()); IT.App.queue = []; const st = IT.App.state, before = IT.ui.news.snapshot(st); IT.events.start(st, 'flood'); IT.App.handleReports([{ events: [st.events.active.slice(-1)[0]], letters: [] }], before); }); await page.waitForTimeout(700); }
        if (panel) { await page.evaluate(() => { document.querySelectorAll('.tipcard').forEach(e => e.remove()); IT.ui.mapPanel.toggle(IT.App, true); }); await page.waitForTimeout(2600); }
        await page.screenshot({ path: path.join(dir, `${p}_${s}_${size.w}.jpg`), type: 'jpeg', quality: 72 });
        n++;
        if (panel) await page.evaluate(() => IT.ui.mapPanel.toggle(IT.App, false));
      }
    }
    await ctx.close();
  }
  await browser.close();
  console.log(`${n} screenshots in screenshots/${outName}`);
  const uniq = [...new Set(errors)];
  console.log(uniq.length ? 'JS ERRORS:\n' + uniq.join('\n') : 'No JavaScript errors');
  process.exitCode = uniq.length ? 1 : 0;
})();
