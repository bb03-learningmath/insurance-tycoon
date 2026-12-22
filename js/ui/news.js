/* =====================================================================
   NEWS - turns what happened in a month into newspaper moments:
   - BREAKING NEWS (red) for shocks, GOOD NEWS (green) for big wins,
     each with a comic (js/ui/comics.js) and "What it means for you";
   - a small "News flash" card in the corner for smaller stories;
   - comic thumbnails in the news ticker and Inbox clippings.
   Like a newspaper editor: only the biggest story of the month goes on
   the front page; the rest go in the short-news column.
   It only reads the game; choices here never change a game number.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt;

  // shocks big enough for the full front-page pop-up ("Big events only" setting)
  const BIG = { flood: 1, pandemic: 1, fraud: 1, collapse: 1, hubfire: 1, recession: 1, crash: 1, lawsuit: 1, storm: 1, ransomware: 1 };
  const MODES = [['big', 'Big events'], ['all', 'All news'], ['none', 'No pop-ups']];

  const mode = () => IT.save.getPref('newsMode', 'big');
  const rank = st => (IT.rivals && st.rivals ? (IT.rivals.league(st).find(x => x.you) || {}).rank : null);
  const groups = () => (((IT.CONFIG.luck || {}).jumps || {}).groups) || [];

  // what we remember just before a month is played, to spot what changed
  function snapshot(st) {
    return { t: st.t, mood: st.luck ? st.luck.mood : 'normal', jumps: st.luck ? st.luck.jumps.length : 0,
      rank: rank(st), office: IT.ladder.officeStage(st).i };
  }

  // all the stories in the months just played, front-page candidates first
  function collect(st, before, reports) {
    const out = [];
    reports.forEach(r => r.events.forEach(e => {
      const d = IT.events.def(e.id);
      out.push({ tone: 'bad', art: IT.ui.comics.has(e.id) ? e.id : 'flood', title: d.name, sub: d.headline, big: !!BIG[e.id], map: true, ev: e, def: d, t: e.start != null ? e.start : st.t - 1 });
    }));
    if (st.luck) st.luck.jumps.slice(before.jumps).forEach(j => {
      const g = groups().find(x => x.id === j.id) || { news: 'Claim costs jump', why: '', keys: [] };
      const prods = g.keys.filter(k => IT.products.isUnlocked(st, k)).map(k => IT.products.get(k).short);
      out.push({ tone: 'bad', art: j.id, title: 'Claim costs jump ' + Math.round(j.pct * 100) + '%', sub: g.news.replace('{pct}', Math.round(j.pct * 100) + '%'), big: prods.length > 0, map: false, t: j.t,
        means: prods.length ? `<p>From now on, new claims cost about <b>${Math.round(j.pct * 100)}% more</b> in: <b>${prods.map(F.esc).join(', ')}</b>.</p><p>Rivals will raise their prices within about a year. The company that reprices first loses least: look at these products on the <b>Pricing desk</b>.</p>`
          : '<p>None of your products are affected yet, but any you add later will cost more to claim on.</p>' });
    });
    if (st.luck && st.luck.mood !== before.mood && st.luck.mood !== 'normal') {
      const soft = st.luck.mood === 'soft';
      out.push({ tone: soft ? 'bad' : 'good', art: soft ? 'soft' : 'hard', title: soft ? 'Soft market: a price war' : 'Hard market: prices rise', big: false, map: false, t: st.t - 1,
        sub: soft ? 'Insurers are cutting prices to win customers' : 'Insurers across Johor raise their prices',
        means: soft ? '<p>Rivals charge about 5% less, so you win fewer new customers at the same price. Do not chase them below what claims cost.</p>'
          : '<p>Everyone charges about 7% more for a while. A good time to rebuild your margins.</p>' });
    }
    const r = rank(st);
    if (before.rank && r && r < before.rank) out.push({ tone: 'good', art: 'overtake', title: 'You climb to number ' + r + ' in Johor', sub: st.meta.companyName + ' overtakes a rival in the league table', big: true, map: false, t: st.t - 1,
      means: `<p>By premium, you are now number <b>${r}</b> of the insurers in Johor. A bigger name wins a little more trust from new customers. Keep your combined ratio under 100% so the growth stays profitable.</p>` });
    const surplus = st.news.filter(n => n.t >= before.t && n.kind === 'good' && /takaful surplus/i.test(n.text)).pop();
    if (surplus) out.push({ tone: 'good', art: 'surplus', title: 'Takaful surplus shared', sub: surplus.text, big: true, map: false, t: surplus.t,
      means: '<p>The participants\' fund had a good year: claims came in below the contributions. Part of the surplus goes back to the participants, as their contract promises, and your company keeps its agreed share.</p>' });
    const off = IT.ladder.officeStage(st);
    if (off.i > before.office) out.push({ tone: 'good', art: 'office', title: 'New office: ' + off.name, sub: st.meta.companyName + ' moves into a bigger home', big: true, map: false, t: st.t - 1,
      means: `<p>Your company now works from a <b>${F.esc(off.name.toLowerCase())}</b>. A bigger office is a sign of a trusted name: a few more new customers choose you.</p>` });
    return out;
  }

  // split stories into front-page pop-ups (at most one a month) and corner flashes
  function plan(stories) {
    const m = mode(), pops = [], flashes = [], used = {};
    if (m === 'none') return { pops, flashes };
    const order = stories.slice().sort((a, b) => (a.tone === b.tone ? 0 : a.tone === 'bad' ? -1 : 1) || (b.big - a.big));
    order.forEach(s => {
      const front = (m === 'all' || s.big) && !used[s.t];
      if (front) { used[s.t] = true; pops.push(s); } else flashes.push(s);
    });
    return { pops, flashes: flashes.slice(0, 3) };
  }

  // the small "News flash" card in the corner
  function flash(app, s) {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = 'flash ' + s.tone; el.setAttribute('role', 'status');
    el.innerHTML = `${s.face ? `<img class="flash-face" src="${IT.ui.face(s.face)}" alt="" width="56" height="56">` : ''}${s.art ? `<img src="${IT.ui.comics.url(s.art)}" alt="" width="96" height="48">` : ''}<div><div class="flash-k">${s.kicker || (s.tone === 'good' ? 'Good news' : 'News flash')}</div>
      <b>${F.esc(s.title)}</b><div class="small">${F.esc(s.sub || '')}</div></div><button class="flash-x" aria-label="Close this news">&#10005;</button>`;
    el.querySelector('.flash-x').addEventListener('click', ev => { ev.stopPropagation(); el.remove(); });
    root.appendChild(el);
    setTimeout(() => el.remove(), 9000);
  }

  // which comic goes with a line in the news ticker (null: none)
  let HEAD = null;
  function artFor(n) {
    if (!HEAD) { HEAD = {}; IT.CONFIG.events.forEach(e => { if (e.headline) HEAD[e.headline] = e.id; }); }
    if (HEAD[n.text]) return IT.ui.comics.has(HEAD[n.text]) ? HEAD[n.text] : null;
    if (/^Worst hit/.test(n.text)) return 'flood';
    const g = groups().find(x => n.text.indexOf(x.news.split('{pct}')[0]) === 0);
    if (g) return g.id;
    if (n.kind === 'good') return /takaful surplus/i.test(n.text) ? 'surplus' : /overtakes/.test(n.text) ? 'overtake' : null;
    if (n.kind === 'market') return /^Soft market/.test(n.text) ? 'soft' : /^Hard market/.test(n.text) ? 'hard' : null;
    if (/opens a branch office/.test(n.text)) return 'office';
    return null;
  }
  const thumb = (n, w) => { const a = artFor(n); return a ? `<img class="news-thumb" src="${IT.ui.comics.url(a)}" alt="" width="${w || 40}" height="${(w || 40) / 2}">` : ''; };

  // the news that had a cartoon: for Inbox clippings and the "While you were away" front page
  const clippings = (st, from) => st.news.filter(n => (from == null || n.t >= from) && !/^Worst hit/.test(n.text) && artFor(n)).slice().reverse();

  IT.ui.news = { BIG, MODES, mode, snapshot, collect, plan, flash, artFor, thumb, clippings };
})(globalThis.IT = globalThis.IT || {});
