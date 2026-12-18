/* =====================================================================
   JOHOR MAP - where your customers are and where claims happen
   A simple, original, stylised drawing (not a real map): land, the
   Straits of Johor, the Johor river, main roads and the 14 game areas.
   - circles: roughly how many customers live in each area
   - pins: claims reported recently, coloured by type of product
   - blue water: areas under a flood right now; dashed rings: flood risk
   Click an area to see its numbers and its claim stories.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products, A = () => IT.CONFIG.areas;
  const X = x => x * 1.6; // the drawing is 160 x 100 units; area positions are 0-100

  // product families share a pin colour
  const FAMILY = { car: 'motor', moto: 'motor', tpo: 'motor', fleet: 'motor', home: 'property', eng: 'property', marine: 'business', wc: 'business',
    pa: 'people', travel: 'people', health: 'people' };
  const FAMILY_NAME = { motor: 'Motor', property: 'Home and property', people: 'People and health', business: 'Business' };
  IT.ui.FAMILY = FAMILY; IT.ui.FAMILY_NAME = FAMILY_NAME;
  // each family has its own shape as well as its own colour (colour-blind friendly):
  // motor = circle, home and property = square, people and health = diamond, business = triangle
  function pinShape(fam, cx, cy, r, cls, inner) {
    const f = n => n.toFixed(2);
    if (fam === 'property') return `<rect class="${cls}" x="${f(cx - r * 0.9)}" y="${f(cy - r * 0.9)}" width="${f(r * 1.8)}" height="${f(r * 1.8)}">${inner}</rect>`;
    if (fam === 'people') return `<path class="${cls}" d="M${f(cx)} ${f(cy - r * 1.25)}L${f(cx + r * 1.25)} ${f(cy)}L${f(cx)} ${f(cy + r * 1.25)}L${f(cx - r * 1.25)} ${f(cy)}Z">${inner}</path>`;
    if (fam === 'business') return `<path class="${cls}" d="M${f(cx)} ${f(cy - r * 1.3)}L${f(cx + r * 1.2)} ${f(cy + r * 0.9)}L${f(cx - r * 1.2)} ${f(cy + r * 0.9)}Z">${inner}</path>`;
    return `<circle class="${cls}" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}">${inner}</circle>`;
  }
  const legendShape = (fam, big) => `<svg class="lg-svg" viewBox="-2 -2 4 4" width="14" height="14" aria-hidden="true">${pinShape(fam, 0, 0, big ? 1.6 : 1.1, 'pin ' + fam + (big ? ' big' : ''), '')}</svg>`;

  const LAND = [[0, 0], [100, 0], [100, 58], [95, 63], [93, 72], [94, 80], [86, 83], [76, 81], [64, 84], [54, 86], [45, 84], [36, 83], [26, 84], [16, 82], [6, 80], [0, 78]];
  const SG = [[18, 91], [32, 88.5], [48, 89.5], [62, 89], [76, 92], [80, 96], [70, 100], [40, 100], [22, 98]];
  const ROADS = [ // main roads between areas (by index in config.areas)
    [6, 7, 3, 13, 1, 0], [3, 4, 5], [0, 8, 9], [0, 12, 10, 11], [2, 4], [8, 10]];
  // label position per area index: [dx, dy] from the area centre (default: below, or above near the coast)
  const LBL = { 1: [8.5, -3], 13: [0, -6.4], 12: [0, 8.6], 0: [0, 8.6], 2: [-1, 8.6] };
  const poly = pts => pts.map(p => X(p[0]).toFixed(1) + ',' + p[1]).join(' ');
  const hash = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 13; return h >>> 0; };

  function areaStats(st, months) {
    const total = P.totalPolicies(st);
    const wsum = A().reduce((a, x) => a + x.weight, 0);
    const claims = IT.ui.stories.recentClaims(st, months);
    return A().map((a, i) => {
      const mine = claims.filter(c => c.loc === i);
      return { i, a, customers: Math.round(total * a.weight / wsum), claims: mine, cost: mine.reduce((s, c) => s + c.amt, 0) };
    });
  }

  function floodNow(st) {
    return st.events.active.find(e => e.id === 'flood') || st.events.log.find(l => l.id === 'flood' && l.t === st.t - 1);
  }

  function svg(st, stats, v) {
    const maxC = Math.max(1, ...stats.map(s => s.customers));
    const flood = floodNow(st);
    const roads = ROADS.map(r => `<polyline class="road" points="${r.map(i => X(A()[i].x).toFixed(1) + ',' + A()[i].y).join(' ')}"/>`).join('');
    const water = flood ? stats.filter(s => s.a.flood >= 0.5).map(s => `<g class="flood-blob"><circle cx="${X(s.a.x)}" cy="${s.a.y}" r="${(3 + 9 * s.a.flood).toFixed(1)}"/>
        <circle class="ripple" cx="${X(s.a.x)}" cy="${s.a.y}" r="${(3 + 9 * s.a.flood).toFixed(1)}"/></g>`).join('') : '';
    const risk = v.risk ? stats.map(s => `<circle class="risk" cx="${X(s.a.x)}" cy="${s.a.y}" r="${(2 + 10 * s.a.flood).toFixed(1)}" style="opacity:${(0.25 + s.a.flood * 0.6).toFixed(2)}"/>`).join('') : '';
    const people = stats.map(s => {
      const r = (1.6 + 5.5 * Math.sqrt(s.customers / maxC)).toFixed(1);
      return `<circle class="cust ${v.area === s.i ? 'sel' : ''}" cx="${X(s.a.x)}" cy="${s.a.y}" r="${r}"/>`;
    }).join('');
    // pins: up to 160 claims, spread around their area
    const pins = stats.flatMap(s => s.claims).sort((a, b) => a.amt - b.amt).slice(-160).map(c => {
      const a = A()[c.loc], h = hash(c.id), ang = (h % 360) * Math.PI / 180, d = 1 + (h >>> 9) % 50 / 10;
      const big = c.amt >= P.get(c.p).sev.largeMin;
      const cx = X(a.x) + Math.cos(ang) * d * 1.3, cy = a.y + Math.sin(ang) * d;
      return pinShape(FAMILY[c.p], cx, cy, big ? 1.6 : 0.85, `pin ${FAMILY[c.p]} ${big ? 'big' : ''}`, `<title>${F.esc(IT.ui.stories.sentence(c))}: ${F.rm(c.amt)}</title>`);
    }).join('');
    const labels = stats.map(s => `<g class="area-hit" data-action="map-area" data-i="${s.i}" tabindex="0" role="button" aria-label="${F.esc(s.a.name)}: about ${F.num(s.customers)} customers, ${s.claims.length} claims">
        <circle cx="${X(s.a.x)}" cy="${s.a.y}" r="6" class="hit"/>
        <text x="${(X(s.a.x) + (LBL[s.i] ? LBL[s.i][0] : 0)).toFixed(1)}" y="${(s.a.y + (LBL[s.i] ? LBL[s.i][1] : s.a.y > 70 ? -7.2 : 8.6)).toFixed(1)}" class="lbl ${v.area === s.i ? 'sel' : ''}">${F.esc(s.a.name)}</text></g>`).join('');
    return `<svg class="jbmap" viewBox="0 14 160 86" role="group" aria-label="Stylised map of Johor Bahru with your customers and claims">
      <rect y="14" width="160" height="86" class="sea"/>
      <polygon points="${poly(LAND)}" class="land"/>
      <polygon points="${poly(SG)}" class="other-land"/>
      <text x="${X(48)}" y="96" class="sea-lbl">Singapore</text>
      <text x="${X(30)}" y="87.6" class="sea-lbl water-lbl">Straits of Johor</text>
      <path d="M ${X(96)} 14 C ${X(90)} 20, ${X(99)} 35, ${X(94)} 48 S ${X(96)} 60, ${X(95)} 64" class="river"/>
      <text x="${X(91.5)}" y="30" class="water-lbl" transform="rotate(80 ${X(91.5)} 30)">Johor river</text>
      <line x1="${X(52)}" y1="85.5" x2="${X(50.5)}" y2="89.5" class="bridge"/><line x1="${X(9)}" y1="80" x2="${X(14)}" y2="90" class="bridge"/>
      ${roads}${risk}${water}${people}${pins}${labels}
      ${flood ? `<text x="4" y="21" class="flood-lbl">Flood in progress</text>` : ''}
    </svg>`;
  }

  function panel(st, stats, v, months) {
    const sel = v.area != null ? stats[v.area] : null;
    if (!sel) {
      const busiest = stats.slice().sort((a, b) => b.claims.length - a.claims.length).filter(s => s.claims.length).slice(0, 3);
      const stories = IT.ui.stories.highlights(st, 6, months);
      return `<h2>${months === 1 ? 'Last month' : 'Last ' + months + ' months'} in Johor</h2>
        <p class="muted small">Click an area on the map for its numbers and stories.</p>
        ${busiest.length ? `<p>Most claims: ${busiest.map(s => `<b>${F.esc(s.a.name)}</b> (${s.claims.length})`).join(', ')}.</p>
        <h3 class="small-h">Claim stories</h3>${storyList(stories)}` : '<p class="muted">No claims yet. Play a month and pins will appear where your customers have accidents and claim.</p>'}`;
    }
    const a = sel.a, stories = sel.claims.slice().sort((x, y) => y.amt - x.amt).slice(0, 6).map(IT.ui.stories.story);
    const fl = a.flood >= 0.7 ? ['High', 'bad'] : a.flood >= 0.5 ? ['Medium', 'warn'] : ['Low', 'good'];
    return `<div class="map-panel-head"><h2>${F.esc(a.name)}</h2><button class="btn small ghost" data-action="map-area" data-i="">All of Johor</button></div>
      <dl class="mini-stats">
        <div><dt>Customers (about)</dt><dd>${F.num(sel.customers)}</dd></div>
        <div><dt>Claims</dt><dd>${sel.claims.length}</dd></div>
        <div><dt>Claims cost</dt><dd>${F.rm(sel.cost)}</dd></div>
        <div><dt>Flood risk</dt><dd><span class="chip ${fl[1]}">${fl[0]}</span></dd></div>
      </dl>
      <p class="muted small">${a.flood >= 0.6 ? 'Low-lying and close to rivers: in a monsoon flood, many claims come from here.' : 'Floods rarely reach most of this area.'}</p>
      <h3 class="small-h">Claim stories</h3>${storyList(stories)}`;
  }

  function storyList(list) {
    if (!list.length) return '<p class="muted">No claims here in this period.</p>';
    return '<ul class="stories">' + list.map(s => `<li><span class="story-shape" aria-hidden="true">${legendShape(FAMILY[s.claim.p])}</span><span>${F.esc(s.text)}.<br><span class="muted small">${F.esc(P.get(s.claim.p).short)} &middot; ${F.esc(s.outcome)}</span></span></li>`).join('') + '</ul>';
  }

  IT.ui.screens.map = {
    title: 'Johor map',
    subtitle: () => 'Where your customers live and where claims come from. A simplified drawing, not to scale.',
    render(app) {
      const st = app.state;
      const v = app.view.map || (app.view.map = { area: null, months: 1, risk: false });
      const stats = areaStats(st, v.months);
      const fams = Object.keys(FAMILY_NAME).filter(f => P.activeKeys(st).some(k => FAMILY[k] === f));
      return `<div class="map-layout">
        <section class="card map-card">
          <div class="map-tools">
            <div class="seg" role="group" aria-label="Period">${[1, 3, 12].map(m => `<button class="btn small ${v.months === m ? 'on' : ''}" data-action="map-months" data-m="${m}">${m === 1 ? 'Last month' : m + ' months'}</button>`).join('')}</div>
            <label class="switch small"><input type="checkbox" data-map="risk" ${v.risk ? 'checked' : ''}> Show flood risk</label>
          </div>
          ${svg(st, stats, v)}
          <div class="map-legend small">
            <span><i class="lg cust"></i> Customers (bigger = more)</span>
            ${fams.map(f => `<span>${legendShape(f)} ${FAMILY_NAME[f]} claim</span>`).join('')}
            <span>${legendShape('motor', true)} Large claim (bigger, outlined)</span>
            ${v.risk ? '<span><i class="lg risk"></i> Flood risk</span>' : ''}
          </div>
          ${v.months === 12 ? '<p class="muted small">Older paid claims drop off the list after a while, so the 12-month view may show fewer pins than really happened.</p>' : ''}
        </section>
        <section class="card map-panel">${panel(st, stats, v, v.months)}</section>
      </div>`;
    },
    actions: {
      'map-area'(app, el) { const i = el.dataset.i; app.view.map.area = i === '' || app.view.map.area === Number(i) ? null : Number(i); app.render(); },
      'map-months'(app, el) { app.view.map.months = Number(el.dataset.m); app.render(); }
    },
    onChange(app, el) { if (el.dataset.map === 'risk') { app.view.map.risk = el.checked; app.render(); } }
  };
})(globalThis.IT = globalThis.IT || {});
