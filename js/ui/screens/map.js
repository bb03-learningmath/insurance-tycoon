/* =====================================================================
   JOHOR MAP - where your customers are and where claims happen
   Two original, stylised drawings (not traced real maps):
   - the whole state with its 10 districts (open, ready to open, locked);
   - a zoom into greater Johor Bahru: the Straits of Johor, the Johor
     river, main roads and the 14 areas of Johor Bahru and Kulai.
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
  const FAMILY0 = { car: 'motor', moto: 'motor', tpo: 'motor', fleet: 'motor', home: 'property', eng: 'property', marine: 'business', wc: 'business',
    pa: 'people', travel: 'people', health: 'people' };
  const FAMILY_NAME = { motor: 'Motor', property: 'Home and property', people: 'People and health', business: 'Business', agriculture: 'Agriculture', industry: 'Industry and logistics' };
  // a product's family comes from the config (new products) or this table (the first 11)
  const FAMILY = Object.assign({}, FAMILY0);
  IT.CONFIG.products.forEach(p => { if (p.family) FAMILY[p.key] = p.family; });
  IT.ui.FAMILY = FAMILY; IT.ui.FAMILY_NAME = FAMILY_NAME;
  // each family has its own shape as well as its own colour (colour-blind friendly):
  // motor = circle, home and property = square, people and health = diamond, business = triangle, agriculture = plus sign,
  // industry and logistics = hexagon
  function pinShape(fam, cx, cy, r, cls, inner) {
    const f = n => n.toFixed(2);
    if (fam === 'property') return `<rect class="${cls}" x="${f(cx - r * 0.9)}" y="${f(cy - r * 0.9)}" width="${f(r * 1.8)}" height="${f(r * 1.8)}">${inner}</rect>`;
    if (fam === 'people') return `<path class="${cls}" d="M${f(cx)} ${f(cy - r * 1.25)}L${f(cx + r * 1.25)} ${f(cy)}L${f(cx)} ${f(cy + r * 1.25)}L${f(cx - r * 1.25)} ${f(cy)}Z">${inner}</path>`;
    if (fam === 'agriculture') { const a = r * 1.25, b = r * 0.45;
      return `<path class="${cls}" d="M${f(cx - b)} ${f(cy - a)}H${f(cx + b)}V${f(cy - b)}H${f(cx + a)}V${f(cy + b)}H${f(cx + b)}V${f(cy + a)}H${f(cx - b)}V${f(cy + b)}H${f(cx - a)}V${f(cy - b)}H${f(cx - b)}Z">${inner}</path>`; }
    if (fam === 'industry') { const pts = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; pts.push(f(cx + r * 1.2 * Math.cos(a)) + ' ' + f(cy + r * 1.2 * Math.sin(a))); }
      return `<path class="${cls}" d="M${pts.join('L')}Z">${inner}</path>`; }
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

  /* ---------------- greater JB (zoomed in) ---------------- */
  // customers in greater JB areas: each district's customers, spread by the areas' weights
  function areaStats(st, months) {
    const byD = districtCustomers(st);
    const wsum = {};
    A().forEach(a => { const d = a.district || 'jb'; wsum[d] = (wsum[d] || 0) + a.weight; });
    const claims = IT.ui.stories.recentClaims(st, months);
    return A().map((a, i) => {
      const d = a.district || 'jb', mine = claims.filter(c => c.loc === i);
      return { i, a, customers: Math.round((byD[d] || 0) * a.weight / wsum[d]), claims: mine, cost: mine.reduce((s, c) => s + c.amt, 0) };
    });
  }

  function floodNow(st) {
    return st.events.active.find(e => e.id === 'flood') || st.events.log.find(l => l.id === 'flood' && l.t === st.t - 1);
  }
  const floodReaches = (fl, dk) => !!fl && (!fl.hit || fl.hit.includes(dk));

  function jbSvg(st, stats, v) {
    const maxC = Math.max(1, ...stats.map(s => s.customers));
    const flood = floodNow(st);
    const roads = ROADS.map(r => `<polyline class="road" points="${r.map(i => X(A()[i].x).toFixed(1) + ',' + A()[i].y).join(' ')}"/>`).join('');
    const water = flood ? stats.filter(s => s.a.flood >= 0.5 && floodReaches(flood, s.a.district || 'jb')).map(s => `<g class="flood-blob"><circle cx="${X(s.a.x)}" cy="${s.a.y}" r="${(3 + 9 * s.a.flood).toFixed(1)}"/>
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
    return `<svg class="jbmap" viewBox="0 14 160 86" role="group" aria-label="Stylised map of greater Johor Bahru with your customers and claims">
      <rect y="14" width="160" height="86" class="sea"/>
      <polygon points="${poly(LAND)}" class="land"/>
      <polygon points="${poly(SG)}" class="other-land"/>
      <text x="${X(48)}" y="96" class="sea-lbl">Singapore</text>
      <text x="${X(30)}" y="87.6" class="sea-lbl water-lbl">Straits of Johor</text>
      <path d="M ${X(96)} 14 C ${X(90)} 20, ${X(99)} 35, ${X(94)} 48 S ${X(96)} 60, ${X(95)} 64" class="river"/>
      <text x="${X(91.5)}" y="30" class="water-lbl" transform="rotate(80 ${X(91.5)} 30)">Johor river</text>
      <line x1="${X(52)}" y1="85.5" x2="${X(50.5)}" y2="89.5" class="bridge"/><line x1="${X(9)}" y1="80" x2="${X(14)}" y2="90" class="bridge"/>
      ${roads}${risk}${water}${people}${pins}${labels}
      ${flood && floodReaches(flood, 'jb') ? `<text x="4" y="21" class="flood-lbl">Flood in progress</text>` : ''}
    </svg>`;
  }

  /* ---------------- the whole state ---------------- */
  // An original, simplified drawing: shared corner points, so neighbouring districts meet exactly.
  const V = { v1: [6, 16], v2: [20, 8], v3: [44, 4], v4: [62, 12], v5: [86, 8], v6: [104, 20], v7: [108, 42], v8: [114, 64], v9: [110, 82],
    v10: [92, 84], v11: [74, 90], v12: [58, 93], v13: [44, 88], v14: [26, 86], v15: [18, 70], v16: [12, 52], v17: [8, 32],
    i1: [24, 26], i2: [40, 40], i3: [60, 32], i4: [26, 48], i5: [66, 54], i6: [34, 62], i7: [52, 66], i8: [68, 72], i9: [46, 78], i10: [60, 82] };
  const SHAPE = { tangkak: 'v1 v2 i1 v17', segamat: 'v2 v3 v4 i3 i2 i1', muar: 'v17 i1 i2 i4 v16', bp: 'v16 i4 i2 i6 v15',
    kluang: 'i2 i3 i5 i8 i7 i6', mersing: 'v4 v5 v6 v7 i5 i3', kt: 'i5 v7 v8 v9 v10 i8', pontian: 'v15 i6 i7 i9 v13 v14',
    kulai: 'i7 i8 i10 i9', jb: 'i9 i10 i8 v10 v11 v12 v13' };
  const SX = x => x * 1.5;
  const pts = key => SHAPE[key].split(' ').map(k => V[k]);
  function centre(key) {
    const p = pts(key), n = p.length;
    const c = [p.reduce((a, q) => a + q[0], 0) / n, p.reduce((a, q) => a + q[1], 0) / n];
    const nudge = { jb: [2, 0], kulai: [0, -1], kt: [2, 0], mersing: [0, -2], muar: [-2, -2], bp: [1, 1], pontian: [0, -1] }[key] || [0, 0];
    return [SX(c[0] + nudge[0]), c[1] + nudge[1]];
  }

  function districtCustomers(st) {
    const out = {};
    P.activeKeys(st).forEach(k => { const by = IT.districts.customersByDistrict(st, k); Object.keys(by).forEach(d => { out[d] = (out[d] || 0) + by[d]; }); });
    return out;
  }

  // open / ready to open (a permit is free) / locked
  function status(st, d) {
    if (IT.districts.isOpen(st, d.key)) return { cls: 'open', text: 'Open' };
    const pm = IT.districts.permits(st), early = IT.districts.earliest(d.key);
    if (pm.free > 0 && st.level >= early) return { cls: 'ready', text: 'Permit ready' };
    const nx = Math.max(early, IT.districts.nextPermitLevel(st) || 99);
    return { cls: 'locked', text: nx < 99 ? 'From level ' + nx : 'No permits left' };
  }
  // flood danger as words: chance of being reached times how deep
  function floodRisk(d) {
    const x = d.floodHit * d.floodDepth;
    return x >= 1.5 ? ['Very high', 'bad'] : x >= 1.0 ? ['High', 'warn'] : x >= 0.7 ? ['Medium', 'warn'] : ['Low', 'good'];
  }

  IT.ui.floodRiskText = d => floodRisk(d)[0];

  function districtStats(st, months) {
    const cust = districtCustomers(st), claims = IT.ui.stories.recentClaims(st, months);
    return IT.districts.list().map(d => {
      const mine = claims.filter(c => IT.districts.ofClaim(c) === d.key);
      return { d, customers: Math.round(cust[d.key] || 0), claims: mine, cost: mine.reduce((s, c) => s + c.amt, 0), status: status(st, d) };
    });
  }

  function stateSvg(st, stats, v) {
    const maxC = Math.max(1, ...stats.map(s => s.customers));
    const flood = floodNow(st);
    const OTHER = [[0, 0], [180, 0], [SX(86), 8], [SX(62), 12], [SX(44), 4], [SX(20), 8], [SX(6), 16], [0, 22]];
    const shapes = stats.map(s => `<polygon points="${pts(s.d.key).map(q => SX(q[0]).toFixed(1) + ',' + q[1]).join(' ')}" class="dist ${s.status.cls} ${v.district === s.d.key ? 'sel' : ''}"/>`).join('');
    const water = flood ? stats.filter(s => floodReaches(flood, s.d.key)).map(s => `<polygon points="${pts(s.d.key).map(q => SX(q[0]).toFixed(1) + ',' + q[1]).join(' ')}" class="dist-flood"/>`).join('') : '';
    const risk = v.risk ? stats.map(s => { const c = centre(s.d.key), x = s.d.floodHit * s.d.floodDepth;
      return `<circle class="risk" cx="${c[0].toFixed(1)}" cy="${(c[1] + 4).toFixed(1)}" r="${(3 + 6 * x).toFixed(1)}" style="opacity:${Math.min(1, 0.3 + x * 0.3).toFixed(2)}"/>`; }).join('') : '';
    const people = stats.filter(s => s.customers > 0).map(s => { const c = centre(s.d.key);
      return `<circle class="cust ${v.district === s.d.key ? 'sel' : ''}" cx="${c[0].toFixed(1)}" cy="${(c[1] + 4).toFixed(1)}" r="${(1.6 + 6 * Math.sqrt(s.customers / maxC)).toFixed(1)}"/>`; }).join('');
    const pins = stats.flatMap(s => s.claims).sort((a, b) => a.amt - b.amt).slice(-160).map(c => {
      const ctr = centre(IT.districts.ofClaim(c)), h = hash(c.id), ang = (h % 360) * Math.PI / 180, r = 1 + (h >>> 9) % 60 / 10;
      const big = c.amt >= P.get(c.p).sev.largeMin;
      return pinShape(FAMILY[c.p], ctr[0] + Math.cos(ang) * r * 1.4, ctr[1] + 4 + Math.sin(ang) * r * 0.8, big ? 1.8 : 1, `pin ${FAMILY[c.p]} ${big ? 'big' : ''}`, `<title>${F.esc(IT.ui.stories.sentence(c))}: ${F.rm(c.amt)}</title>`);
    }).join('');
    const labels = stats.map(s => { const c = centre(s.d.key);
      return `<g class="area-hit" data-action="map-district" data-k="${s.d.key}" tabindex="0" role="button" aria-label="${F.esc(s.d.name)}, ${s.status.text}: about ${F.num(s.customers)} customers, ${s.claims.length} claims">
        <text x="${c[0].toFixed(1)}" y="${(c[1] - 6).toFixed(1)}" class="lbl dl ${v.district === s.d.key ? 'sel' : ''}">${F.esc(s.d.name)}</text>
        <text x="${c[0].toFixed(1)}" y="${(c[1] - 2.6).toFixed(1)}" class="lbl st ${s.status.cls}">${s.status.cls === 'ready' ? '+ ' : ''}${F.esc(s.status.text)}</text></g>`; }).join('');
    // the district polygons are clickable too (labels carry the keyboard focus)
    const hits = stats.map(s => `<polygon points="${pts(s.d.key).map(q => SX(q[0]).toFixed(1) + ',' + q[1]).join(' ')}" class="dist-hit" data-action="map-district" data-k="${s.d.key}"/>`).join('');
    return `<svg class="jbmap statemap" viewBox="0 0 180 100" role="group" aria-label="Stylised map of the state of Johor with its 10 districts, your customers and claims">
      <rect width="180" height="100" class="sea"/>
      <polygon points="${OTHER.map(q => q.join(',')).join(' ')}" class="other-land"/>
      <text x="16" y="6" class="sea-lbl">Melaka</text><text x="${SX(66)}" y="5" class="sea-lbl">Pahang</text>
      <ellipse cx="${SX(58)}" cy="99" rx="14" ry="3.2" class="other-land"/><text x="${SX(80)}" y="99" class="sea-lbl">Singapore</text>
      <text x="10" y="94" class="sea-lbl water-lbl">Strait of Malacca</text>
      <text x="174" y="24" class="sea-lbl water-lbl" transform="rotate(90 174 24)">South China Sea</text>
      ${shapes}${water}${hits}${risk}${people}${pins}${labels}
      ${flood ? `<text x="${SX(84)}" y="96" class="flood-lbl">Flood in progress</text>` : ''}
    </svg>`;
  }

  function districtPanel(st, s, months) {
    const d = s.d, fr = floodRisk(d), stories = s.claims.slice().sort((x, y) => y.amt - x.amt).slice(0, 5).map(IT.ui.stories.story);
    const open = IT.districts.isOpen(st, d.key), chk = IT.districts.canOpen(st, d.key), cap = IT.reserves.capital(st);
    const early = IT.districts.earliest(d.key), pm = IT.districts.permits(st);
    const head = `<div class="map-panel-head"><h2>${F.esc(d.name)}</h2><button class="btn small ghost" data-action="map-district" data-k="">All of Johor</button></div>
      <p><span class="chip ${s.status.cls === 'open' ? 'good' : s.status.cls === 'ready' ? 'info' : ''}">${F.esc(s.status.text)}</span> ${F.esc(d.character)}</p>`;
    const facts = `<dl class="mini-stats">
        <div><dt>Customers (about)</dt><dd>${F.num(s.customers)}</dd></div>
        <div><dt>Claims</dt><dd>${s.claims.length}</dd></div>
        <div><dt>Flood risk</dt><dd><span class="chip ${fr[1]}">${fr[0]}</span></dd></div>
        <div><dt>Everyday claims</dt><dd>${d.risk < 0.97 ? 'Fewer than JB' : d.risk > 1.03 ? 'More than JB' : 'Like JB'}${d.monsoon > 1.1 ? ', more in the monsoon' : ''}</dd></div>
      </dl>
      <p class="muted small">Known for: ${F.esc(d.favours)}.${(d.rivalsAvoid || 1) > 1 ? ' Rival insurers avoid it because of the floods, so more customers are looking for cover here.' : ''}</p>`;
    const zoom = d.key === 'jb' || d.key === 'kulai' ? '<button class="btn" data-action="map-zoom" data-z="jb">Zoom into greater JB</button>' : '';
    const buy = open ? '' : `<h3 class="small-h">Open a branch office</h3>
      <ul class="checklist small">
        <li class="${pm.free > 0 ? 'done' : ''}">A district permit <span class="muted">(${pm.free} free; ${IT.districts.nextPermitLevel(st) ? 'next at level ' + IT.districts.nextPermitLevel(st) : 'no more to come'})</span></li>
        ${early > 1 ? `<li class="${st.level >= early ? 'done' : ''}">Company level ${early} (serious flood risk)</li>` : ''}
        <li class="${st.cash >= d.fee ? 'done' : ''}">Office fee ${F.rm(d.fee)}, then rent ${F.rm(d.rent)} a month</li>
        <li class="${cap - d.fee >= d.minCapital ? 'done' : ''}">Capital after the fee at least ${F.rm(d.minCapital)} <span class="muted">(you: ${F.rm(cap - d.fee)})</span></li>
      </ul>
      <p class="muted small">The regulator will want ${F.rm(d.capitalAdd)} more capital from you once you trade here: more customers means more risk.</p>
      ${chk.ok ? `<button class="btn primary" data-action="open-district" data-k="${d.key}">Open in ${F.esc(d.name)} for ${F.rm(d.fee)}</button>` : ''}`;
    return head + facts + (zoom ? `<div class="btn-row">${zoom}</div>` : '') + buy + `<h3 class="small-h">Claim stories</h3>${storyList(stories)}`;
  }

  function statePanel(st, stats, v, months) {
    if (v.district) return districtPanel(st, stats.find(s => s.d.key === v.district), months);
    const pm = IT.districts.permits(st), open = stats.filter(s => s.status.cls === 'open');
    const busiest = stats.slice().sort((a, b) => b.claims.length - a.claims.length).filter(s => s.claims.length).slice(0, 3);
    const stories = IT.ui.stories.highlights(st, 5, months);
    const nx = IT.districts.nextPermitLevel(st);
    return `<h2>${months === 1 ? 'Last month' : 'Last ' + months + ' months'} in Johor</h2>
      <p>You trade in <b>${open.length} of 10</b> districts. ${pm.free > 0 ? `<b>You have ${pm.free} district permit${pm.free > 1 ? 's' : ''} to use.</b> Click a district marked "Permit ready".` : nx ? `Your next district permit comes at level ${nx}.` : ''}</p>
      <p class="muted small">Click a district for its numbers, its flood risk and its stories.</p>
      ${busiest.length ? `<p>Most claims: ${busiest.map(s => `<b>${F.esc(s.d.name)}</b> (${s.claims.length})`).join(', ')}.</p>
      <h3 class="small-h">Claim stories</h3>${storyList(stories)}` : '<p class="muted">No claims yet. Play a month and pins will appear where your customers claim.</p>'}`;
  }

  function panel(st, stats, v, months) {
    const sel = v.area != null ? stats[v.area] : null;
    if (!sel) {
      const busiest = stats.slice().sort((a, b) => b.claims.length - a.claims.length).filter(s => s.claims.length).slice(0, 3);
      const local = IT.ui.stories.recentClaims(st, months).filter(c => c.loc >= 0);
      const stories = local.slice().sort((a, b) => b.amt - a.amt).slice(0, 6).map(IT.ui.stories.story);
      return `<div class="map-panel-head"><h2>Greater JB, ${months === 1 ? 'last month' : 'last ' + months + ' months'}</h2><button class="btn small ghost" data-action="map-zoom" data-z="state">All of Johor</button></div>
        <p class="muted small">The Johor Bahru and Kulai districts. Click an area for its numbers and stories.</p>
        ${busiest.length ? `<p>Most claims: ${busiest.map(s => `<b>${F.esc(s.a.name)}</b> (${s.claims.length})`).join(', ')}.</p>
        <h3 class="small-h">Claim stories</h3>${storyList(stories)}` : '<p class="muted">No claims here in this period.</p>'}`;
    }
    const a = sel.a, stories = sel.claims.slice().sort((x, y) => y.amt - x.amt).slice(0, 6).map(IT.ui.stories.story);
    const fl = a.flood >= 0.7 ? ['High', 'bad'] : a.flood >= 0.5 ? ['Medium', 'warn'] : ['Low', 'good'];
    return `<div class="map-panel-head"><h2>${F.esc(a.name)}</h2><button class="btn small ghost" data-action="map-area" data-i="">All of greater JB</button></div>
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
    subtitle: () => 'Where your customers live, where claims come from, and where you can open next. A simplified drawing, not to scale.',
    render(app) {
      const st = app.state;
      const v = app.view.map || (app.view.map = { zoom: 'state', district: null, area: null, months: 1, risk: false });
      const jb = v.zoom === 'jb';
      const stats = jb ? areaStats(st, v.months) : districtStats(st, v.months);
      const fams = Object.keys(FAMILY_NAME).filter(f => P.activeKeys(st).some(k => FAMILY[k] === f));
      return `<div class="map-layout">
        <section class="card map-card">
          <div class="map-tools">
            <div class="seg" role="group" aria-label="Map view">${[['state', 'Whole state'], ['jb', 'Greater JB']].map(([z, l]) => `<button class="btn small ${v.zoom === z ? 'on' : ''}" data-action="map-zoom" data-z="${z}" aria-pressed="${v.zoom === z}">${l}</button>`).join('')}</div>
            <div class="seg" role="group" aria-label="Period">${[1, 3, 12].map(m => `<button class="btn small ${v.months === m ? 'on' : ''}" data-action="map-months" data-m="${m}" aria-pressed="${v.months === m}">${m === 1 ? 'Last month' : m + ' months'}</button>`).join('')}</div>
            <label class="switch small"><input type="checkbox" data-map="risk" ${v.risk ? 'checked' : ''}> Show flood risk</label>
          </div>
          ${jb ? jbSvg(st, stats, v) : stateSvg(st, stats, v)}
          <div class="map-legend small">
            <span><i class="lg cust"></i> Customers (bigger = more)</span>
            ${fams.map(f => `<span>${legendShape(f)} ${FAMILY_NAME[f]} claim</span>`).join('')}
            <span>${legendShape('motor', true)} Large claim (bigger, outlined)</span>
            ${jb ? '' : '<span><i class="lg dist open"></i> Open</span><span><i class="lg dist ready"></i> Permit ready (+)</span><span><i class="lg dist locked"></i> Not yet</span>'}
            ${v.risk ? '<span><i class="lg risk"></i> Flood risk (bigger ring = worse)</span>' : ''}
          </div>
          ${v.months === 12 ? '<p class="muted small">Older paid claims drop off the list after a while, so the 12-month view may show fewer pins than really happened.</p>' : ''}
        </section>
        <section class="card map-panel">${jb ? panel(st, stats, v, v.months) : statePanel(st, stats, v, v.months)}</section>
      </div>`;
    },
    actions: {
      'map-area'(app, el) { const i = el.dataset.i; app.view.map.area = i === '' || app.view.map.area === Number(i) ? null : Number(i); app.render(); },
      'map-district'(app, el) { const k = el.dataset.k; app.view.map.district = !k || app.view.map.district === k ? null : k; app.render(); },
      'map-zoom'(app, el) { app.view.map.zoom = el.dataset.z; app.view.map.area = null; app.render(); },
      'map-months'(app, el) { app.view.map.months = Number(el.dataset.m); app.render(); },
      'open-district'(app, el) {
        const res = IT.game.openDistrict(app.state, el.dataset.k);
        if (res.ok) { app.queue.push({ type: 'district', key: el.dataset.k }); app.render(); app.flush(); }
        else app.toast(res.reasons.join('. '), 'bad');
      }
    },
    onChange(app, el) { if (el.dataset.map === 'risk') { app.view.map.risk = el.checked; app.render(); } }
  };
})(globalThis.IT = globalThis.IT || {});
