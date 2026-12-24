/* =====================================================================
   JOHOR MAP - where your customers are and where claims happen
   Two views drawn from real outlines (js/ui/geo.js: district boundaries
   from the Department of Statistics Malaysia, Singapore, Indonesia and
   main roads from Natural Earth), simplified:
   - the whole state with its 10 districts (open, ready to open, locked);
   - a zoom into greater Johor Bahru: the Straits of Johor, main roads
     and the 14 areas of Johor Bahru and Kulai.
   - circles: roughly how many customers live in each area
   - pins: claims reported recently, coloured by type of product
   - blue water: areas under a flood right now; dashed rings: flood risk
   Click an area to see its numbers and its claim stories.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products, A = () => IT.CONFIG.areas;
  const G = () => IT.geo;
  // a view = a lon/lat window and a scale (map units per degree); north is up
  const VIEW = { state: { lon0: 102.40, lat1: 2.92, k: 72, w: 158, h: 125 },
    jb: { lon0: 103.47, lat1: 1.725, k: 290, w: 160, h: 115 } };
  const at = (vw, lon, lat) => [(lon - vw.lon0) * vw.k, (vw.lat1 - lat) * vw.k];
  const ringPath = (vw, ring) => 'M' + ring.map(q => at(vw, q[0], q[1]).map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
  const distPath = (vw, key) => G().districts[key].map(r => ringPath(vw, r)).join('');
  const linePath = (vw, line) => 'M' + line.map(q => at(vw, q[0], q[1]).map(n => n.toFixed(1)).join(' ')).join('L');
  function inRings(lon, lat, rings) {
    let c = false;
    for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++)
      if ((r[i][1] > lat) !== (r[j][1] > lat) && lon < (r[j][0] - r[i][0]) * (lat - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
    return c;
  }
  const BOUNDS = {};
  function bounds(key) {
    if (!BOUNDS[key]) { const all = G().districts[key].flat(); BOUNDS[key] = [Math.min(...all.map(q => q[0])), Math.min(...all.map(q => q[1])), Math.max(...all.map(q => q[0])), Math.max(...all.map(q => q[1]))]; }
    return BOUNDS[key];
  }
  const onLand = (lon, lat) => Object.keys(G().districts).some(k => inRings(lon, lat, G().districts[k]));
  // keep claim pins off the district names, so the names stay readable
  function onLabel(lon, lat) {
    const p = at(VIEW.state, lon, lat);
    return Object.keys(G().label).some(k => { const c = centre(k); return Math.abs(p[0] - c[0]) < 10 && p[1] > c[1] - 6.5 && p[1] < c[1] + 2; });
  }
  // a claim's spot inside its district, picked from the claim number (the same claim always sits in the same place)
  function spotIn(key, id) {
    const b = bounds(key), rings = G().districts[key];
    for (let i = 0; i < 16; i++) {
      const h = hash(id * 31 + i), lon = b[0] + (b[2] - b[0]) * (h % 1000) / 1000, lat = b[1] + (b[3] - b[1]) * ((h >>> 10) % 1000) / 1000;
      if (inRings(lon, lat, rings) && !onLabel(lon, lat)) return [lon, lat];
    }
    return G().label[key];
  }

  // product families share a pin colour
  const FAMILY0 = { car: 'motor', moto: 'motor', tpo: 'motor', fleet: 'motor', home: 'property', eng: 'property', marine: 'business', wc: 'business',
    pa: 'people', travel: 'people', health: 'people' };
  const FAMILY_NAME = { motor: 'Motor', property: 'Home and property', people: 'People and health', business: 'Business', agriculture: 'Agriculture', industry: 'Industry and logistics', liability: 'Liability and financial', takaful: 'Takaful' };
  // a product's family comes from the config (new products) or this table (the first 11)
  const FAMILY = Object.assign({}, FAMILY0);
  IT.CONFIG.products.forEach(p => { if (p.family) FAMILY[p.key] = p.family; });
  IT.ui.FAMILY = FAMILY; IT.ui.FAMILY_NAME = FAMILY_NAME;
  // each family has its own shape as well as its own colour (colour-blind friendly):
  // motor = circle, home and property = square, people and health = diamond, business = triangle, agriculture = plus sign,
  // industry and logistics = hexagon, liability and financial = star, takaful = pentagon
  function pinShape(fam, cx, cy, r, cls, inner) {
    const f = n => n.toFixed(2);
    if (fam === 'property') return `<rect class="${cls}" x="${f(cx - r * 0.9)}" y="${f(cy - r * 0.9)}" width="${f(r * 1.8)}" height="${f(r * 1.8)}">${inner}</rect>`;
    if (fam === 'people') return `<path class="${cls}" d="M${f(cx)} ${f(cy - r * 1.25)}L${f(cx + r * 1.25)} ${f(cy)}L${f(cx)} ${f(cy + r * 1.25)}L${f(cx - r * 1.25)} ${f(cy)}Z">${inner}</path>`;
    if (fam === 'agriculture') { const a = r * 1.25, b = r * 0.45;
      return `<path class="${cls}" d="M${f(cx - b)} ${f(cy - a)}H${f(cx + b)}V${f(cy - b)}H${f(cx + a)}V${f(cy + b)}H${f(cx + b)}V${f(cy + a)}H${f(cx - b)}V${f(cy + b)}H${f(cx - a)}V${f(cy - b)}H${f(cx - b)}Z">${inner}</path>`; }
    if (fam === 'industry') { const pts = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; pts.push(f(cx + r * 1.2 * Math.cos(a)) + ' ' + f(cy + r * 1.2 * Math.sin(a))); }
      return `<path class="${cls}" d="M${pts.join('L')}Z">${inner}</path>`; }
    if (fam === 'liability') { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.6 : r * 1.4; pts.push(f(cx + q * Math.cos(a)) + ' ' + f(cy + q * Math.sin(a))); }
      return `<path class="${cls}" d="M${pts.join('L')}Z">${inner}</path>`; }
    if (fam === 'takaful') { const pts = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; pts.push(f(cx + r * 1.25 * Math.cos(a)) + ' ' + f(cy + r * 1.25 * Math.sin(a))); }
      return `<path class="${cls}" d="M${pts.join('L')}Z">${inner}</path>`; }
    if (fam === 'business') return `<path class="${cls}" d="M${f(cx)} ${f(cy - r * 1.3)}L${f(cx + r * 1.2)} ${f(cy + r * 0.9)}L${f(cx - r * 1.2)} ${f(cy + r * 0.9)}Z">${inner}</path>`;
    return `<circle class="${cls}" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}">${inner}</circle>`;
  }
  const legendShape = (fam, big) => `<svg class="lg-svg" viewBox="-2 -2 4 4" width="14" height="14" aria-hidden="true">${pinShape(fam, 0, 0, big ? 1.6 : 1.1, 'pin ' + fam + (big ? ' big' : ''), '')}</svg>`;

  // label position per area index: [dx, dy] map units from the area (default: below)
  const LBL = { 0: [0, 6], 1: [-4.5, -3.2], 2: [-6, 1.2], 3: [-5, -3.2], 4: [0, 5.6], 5: [-4, 5.6], 8: [4, -3.2], 9: [0, -3.4], 11: [5, 5.6], 12: [-1, 5.8], 13: [5, -3] };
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
    const vw = VIEW.jb, maxC = Math.max(1, ...stats.map(s => s.customers));
    const flood = floodNow(st), pos = s => at(vw, s.a.lon, s.a.lat);
    const land = G().land.map(l => `<path d="${ringPath(vw, l.ring)}" class="other-land"/>`).join('');
    const dists = Object.keys(G().districts).map(k => `<path d="${distPath(vw, k)}" class="land ${k === 'jb' || k === 'kulai' ? 'home' : ''}"/>`).join('');
    const roads = G().roads.map(r => `<path d="${linePath(vw, r.line)}" class="road ${r.major ? 'major' : ''}"/>`).join('');
    const water = flood ? stats.filter(s => s.a.flood >= 0.5 && floodReaches(flood, s.a.district || 'jb')).map(s => { const c = pos(s);
      return `<g class="flood-blob"><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(3 + 7 * s.a.flood).toFixed(1)}"/>
        <circle class="ripple" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(3 + 7 * s.a.flood).toFixed(1)}"/></g>`; }).join('') : '';
    const risk = v.risk ? stats.map(s => { const c = pos(s); return `<circle class="risk" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(2 + 8 * s.a.flood).toFixed(1)}" style="opacity:${(0.25 + s.a.flood * 0.6).toFixed(2)}"/>`; }).join('') : '';
    const people = stats.map(s => { const c = pos(s);
      return `<circle class="cust ${v.area === s.i ? 'sel' : ''}" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(1.6 + 5 * Math.sqrt(s.customers / maxC)).toFixed(1)}"/>`; }).join('');
    // pins: up to 160 claims, spread around their area, on land
    const pins = stats.flatMap(s => s.claims).filter(c => !(v.hide || {})[FAMILY[c.p]]).sort((a, b) => a.amt - b.amt).slice(-160).map(c => {
      const a = A()[c.loc], big = c.amt >= P.get(c.p).sev.largeMin;
      let lon = a.lon, lat = a.lat;
      for (let i = 0; i < 6; i++) {
        const h = hash(c.id * 7 + i), ang = (h % 360) * Math.PI / 180, d = (0.6 + (h >>> 9) % 50 / 10) / vw.k;
        const lo = a.lon + Math.cos(ang) * d, la = a.lat + Math.sin(ang) * d;
        if (onLand(lo, la)) { lon = lo; lat = la; break; }
      }
      const q = at(vw, lon, lat);
      return pinShape(FAMILY[c.p], q[0], q[1], big ? 1.6 : 0.85, `pin ${FAMILY[c.p]} ${big ? 'big' : ''}`, `<title>${F.esc(IT.ui.stories.sentence(c))}: ${F.rm(c.amt)}</title>`);
    }).join('');
    const labels = stats.map(s => { const c = pos(s), o = LBL[s.i] || [0, 5.6];
      return `<g class="area-hit" data-action="map-area" data-i="${s.i}" tabindex="0" role="button" aria-label="${F.esc(s.a.name)}: about ${F.num(s.customers)} customers, ${s.claims.length} claims">
        <circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="5" class="hit"/>
        <text x="${(c[0] + o[0]).toFixed(1)}" y="${(c[1] + o[1]).toFixed(1)}" class="lbl ${v.area === s.i ? 'sel' : ''}">${F.esc(s.a.name)}</text></g>`; }).join('');
    const t = (lon, lat, cls, txt, rot) => { const q = at(vw, lon, lat); return `<text x="${q[0].toFixed(1)}" y="${q[1].toFixed(1)}" class="${cls}"${rot ? ` transform="rotate(${rot} ${q[0].toFixed(1)} ${q[1].toFixed(1)})"` : ''}>${txt}</text>`; };
    const cw = at(vw, 103.7650, 1.4560), cw2 = at(vw, 103.7680, 1.4480);
    return `<svg class="jbmap" viewBox="0 0 ${vw.w} ${vw.h}" role="group" aria-label="Map of greater Johor Bahru with your customers and claims">
      <rect width="${vw.w}" height="${vw.h}" class="sea"/>
      ${land}${dists}${roads}
      <line x1="${cw[0].toFixed(1)}" y1="${cw[1].toFixed(1)}" x2="${cw2[0].toFixed(1)}" y2="${cw2[1].toFixed(1)}" class="bridge"><title>The Causeway</title></line>
      ${t(103.80, 1.375, 'sea-lbl', 'Singapore')}${t(103.95, 1.425, 'sea-lbl water-lbl', 'Straits of Johor', 0)}
      ${t(103.535, 1.71, 'sea-lbl', 'Kulai district')}${t(103.99, 1.70, 'sea-lbl', 'Kota Tinggi')}${t(103.50, 1.535, 'sea-lbl', 'Pontian')}
      ${risk}${water}${people}${pins}${labels}
      ${flood && floodReaches(flood, 'jb') ? `<text x="4" y="7" class="flood-lbl">Flood in progress</text>` : ''}
    </svg>`;
  }

  /* ---------------- the whole state ---------------- */
  // where a district's name, customer circle and claims go (map units)
  const NUDGE = { jb: [-0.03, 0.0], kt: [0, 0.05], mersing: [0, 0.03] };   // degrees, to keep names apart
  function centre(key) { const l = G().label[key], n = NUDGE[key] || [0, 0]; return at(VIEW.state, l[0] + n[0], l[1] + n[1]); }

  function districtCustomers(st) {
    const out = {};
    P.activeKeys(st).forEach(k => { const by = IT.districts.customersByDistrict(st, k); Object.keys(by).forEach(d => { out[d] = (out[d] || 0) + by[d]; }); });
    return out;
  }

  // open / ready to open (a permit is free) / locked
  function status(st, d) {
    if (IT.districts.isOpen(st, d.key)) return { cls: 'open', text: 'Open' };
    const pm = IT.districts.permits(st), early = IT.districts.earliest(d.key);
    if (pm.free > 0 && st.level >= early) return { cls: 'ready', text: pm.free === 1 ? 'You could open this' : 'Permit ready' };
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

  // the side panel's "from above" look: a deep-sea gradient and a speckled, hilly texture on the land (drawn, not photos)
  const SAT_DEFS = `<defs>
    <linearGradient id="mp-sea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0e4a6e"/><stop offset=".6" stop-color="#0b3a58"/><stop offset="1" stop-color="#082c45"/></linearGradient>
    <filter id="mp-terrain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="4" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .55  0 0 0 0 .6  0 0 0 0 .35  0 0 0 1.6 -.55" result="tint"/>
      <feComposite in="tint" in2="SourceGraphic" operator="in" result="t2"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="t2"/></feMerge></filter></defs>`;

  function stateSvg(st, stats, v) {
    const vw = VIEW.state, maxC = Math.max(1, ...stats.map(s => s.customers));
    const flood = floodNow(st);
    const land = G().land.map(l => `<path d="${ringPath(vw, l.ring)}" class="other-land"/>`).join('');
    const roads = G().roads.filter(r => r.major).map(r => `<path d="${linePath(vw, r.line)}" class="road"/>`).join('');
    const shapes = stats.map(s => `<path d="${distPath(vw, s.d.key)}" class="dist ${s.status.cls} ${v.district === s.d.key ? 'sel' : ''}"/>`).join('');
    // in the side panel (v.panel) the flood water fills in and new pins pop up, one after another, once per month (v.animate)
    const water = flood ? stats.filter(s => floodReaches(flood, s.d.key)).map((s, i) => `<path d="${distPath(vw, s.d.key)}" class="dist-flood${v.animate ? ' fl' : ''}"${v.animate ? ` style="animation-delay:${(i * 0.25).toFixed(2)}s"` : ''}/>`).join('') : '';
    // flood risk: the district's colour, and one to four drops so that colour is not the only sign
    const risk = v.risk ? stats.map(s => { const c = centre(s.d.key), w = floodRisk(s.d)[0], n = { Low: 1, Medium: 2, High: 3, 'Very high': 4 }[w];
      return `<path d="${distPath(vw, s.d.key)}" class="dist-risk r${n}"/>${Array.from({ length: n }, (_, i) => { const x = c[0] - (n - 1) * 1.5 + i * 3, y = c[1] + 2.4; return `<path class="drop" d="M${x.toFixed(1)} ${y.toFixed(1)} q-2 2.6 0 3.6 q2 -1 0 -3.6 Z"/>`; }).join('')}`; }).join('') : '';
    const people = stats.filter(s => s.customers > 0).map(s => { const c = centre(s.d.key);
      return `<circle class="cust ${v.district === s.d.key ? 'sel' : ''}" cx="${c[0].toFixed(1)}" cy="${(c[1] + 4).toFixed(1)}" r="${(1.6 + 5 * Math.sqrt(s.customers / maxC)).toFixed(1)}"/>`; }).join('');
    // pins: up to 160 claims, each at a spot inside its own district
    let fresh = 0;
    const pins = stats.flatMap(s => s.claims).filter(c => !(v.hide || {})[FAMILY[c.p]]).sort((a, b) => a.amt - b.amt).slice(-160).map(c => {
      const q = spotIn(IT.districts.ofClaim(c), c.id), p = at(vw, q[0], q[1]), big = c.amt >= P.get(c.p).sev.largeMin;
      const pop = v.animate && c.rep === st.t - 1 && fresh < 40;
      const pin = pinShape(FAMILY[c.p], p[0], p[1], big ? 1.8 : 1, `pin ${FAMILY[c.p]} ${big ? 'big' : ''}${pop ? ' newpin' : ''}`, `<title>${F.esc(IT.ui.stories.sentence(c))}: ${F.rm(c.amt)}</title>`);
      if (!pop) return pin;
      const d = (0.3 + 0.06 * fresh++).toFixed(2);
      return pin.replace(/^<(\w+) class="/, `<$1 style="animation-delay:${d}s" class="`) + (big ? `<circle class="ring" cx="${p[0].toFixed(2)}" cy="${p[1].toFixed(2)}" r="1.8" style="animation-delay:${d}s"/>` : '');
    }).join('');
    const act = v.panel ? 'mp-district' : 'map-district';
    const labels = stats.map(s => { const c = centre(s.d.key);
      return `<g class="area-hit" data-action="${act}" data-k="${s.d.key}" tabindex="0" role="button" aria-label="${F.esc(s.d.name)}, ${s.status.text}: about ${F.num(s.customers)} customers, ${s.claims.length} claims${v.panel ? '. Opens the Johor map screen' : ''}">
        <text x="${c[0].toFixed(1)}" y="${(c[1] - 3).toFixed(1)}" class="lbl dl ${v.district === s.d.key ? 'sel' : ''}">${F.esc(s.d.name)}</text>
        ${v.panel ? '' : `<text x="${c[0].toFixed(1)}" y="${(c[1] + 0.2).toFixed(1)}" class="lbl st ${s.status.cls}">${s.status.cls === 'ready' ? '+ ' : ''}${F.esc(s.status.text)}</text>`}</g>`; }).join('');
    // the district shapes are clickable too (labels carry the keyboard focus)
    const hits = stats.map(s => `<path d="${distPath(vw, s.d.key)}" class="dist-hit" data-action="${act}" data-k="${s.d.key}"/>`).join('');
    const t = (lon, lat, cls, txt, rot) => { const q = at(vw, lon, lat); return `<text x="${q[0].toFixed(1)}" y="${q[1].toFixed(1)}" class="${cls}"${rot ? ` transform="rotate(${rot} ${q[0].toFixed(1)} ${q[1].toFixed(1)})"` : ''}>${txt}</text>`; };
    return `<svg class="jbmap statemap satmap${v.panel ? '' : ' full'}" viewBox="0 0 ${vw.w} ${vw.h}" role="group" aria-label="${v.panel ? 'Satellite-style map' : 'Map'} of the state of Johor with its 10 districts, your customers and claims">
      ${v.panel ? SAT_DEFS : SAT_DEFS.replace(/id="mp-/g, 'id="fm-')}<rect width="${vw.w}" height="${vw.h}" class="sea"/>
      ${land}${shapes}${roads}${risk.replace(/<path class="drop"[^>]*>/g, '')}${water}${hits}${people}${pins}${(risk.match(/<path class="drop"[^>]*>/g) || []).join('')}${labels}
      ${t(102.56, 2.55, 'sea-lbl', 'Melaka')}${t(102.62, 2.84, 'sea-lbl', 'Negeri Sembilan')}${t(103.45, 2.86, 'sea-lbl', 'Pahang')}
      ${t(103.85, 1.33, 'sea-lbl', 'Singapore')}${t(104.30, 1.19, 'sea-lbl', 'Indonesia (Riau Islands)')}
      ${t(102.62, 1.55, 'sea-lbl water-lbl', 'Strait of Malacca', -32)}${t(104.42, 2.30, 'sea-lbl water-lbl', 'South China Sea', 0)}
      ${flood ? `<text x="4" y="${vw.h - 4}" class="flood-lbl">Flood in progress</text>` : ''}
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
      ${chk.ok ? `<button class="btn primary" data-action="open-district" data-k="${d.key}">Open in ${F.esc(d.name)} for ${F.rm(d.fee)}</button>` : ''}
      <ul class="checklist small">
        <li class="${pm.free > 0 ? 'done' : ''}">A district permit <span class="muted">(${pm.free} free; ${IT.districts.nextPermitLevel(st) ? 'next at level ' + IT.districts.nextPermitLevel(st) : 'no more to come'})</span></li>
        ${early > 1 ? `<li class="${st.level >= early ? 'done' : ''}">Company level ${early} <span class="muted">(${F.esc((IT.CONFIG.districtEarliestWhy[d.key] || 'Serious flood risk').toLowerCase().replace('johor bahru', 'Johor Bahru'))})</span></li>` : ''}
        <li class="${st.cash >= d.fee ? 'done' : ''}">Office fee ${F.rm(d.fee)}, then rent ${F.rm(d.rent)} a month</li>
        <li class="${cap - d.fee >= d.minCapital ? 'done' : ''}">Capital after the fee at least ${F.rm(d.minCapital)} <span class="muted">(you: ${F.rm(cap - d.fee)})</span></li>
      </ul>
      <p class="muted small">It also needs ${F.rm(d.capitalAdd)} more capital.</p>`;
    return head + facts + (zoom ? `<div class="btn-row">${zoom}</div>` : '') + buy + `<h3 class="small-h">Claim stories</h3>${storyList(stories)}`;
  }

  function statePanel(st, stats, v, months) {
    if (v.district) return districtPanel(st, stats.find(s => s.d.key === v.district), months);
    const pm = IT.districts.permits(st), open = stats.filter(s => s.status.cls === 'open');
    const busiest = stats.slice().sort((a, b) => b.claims.length - a.claims.length).filter(s => s.claims.length).slice(0, 3);
    const stories = IT.ui.stories.highlights(st, 3, months);
    const nx = IT.districts.nextPermitLevel(st);
    return `<h2>${months === 1 ? 'Last month' : 'Last ' + months + ' months'} in Johor</h2>
      <p>You trade in <b>${open.length} of 10</b> districts. ${pm.free > 0 ? `<b>You have ${pm.free} permit${pm.free > 1 ? 's' : ''} to use.</b> ${pm.free === 1 && stats.filter(s => s.status.cls === 'ready').length > 1 ? 'One permit opens <b>one</b> district with a +.' : 'Tap a district with a +.'}` : nx ? `Your next district permit comes at level ${nx}.` : ''}</p>
      ${busiest.length ? `<p>Most claims: ${busiest.map(s => `<b>${F.esc(s.d.name)}</b> (${s.claims.length})`).join(', ')}.</p>
      <h3 class="small-h">Claim stories</h3>${storyList(stories)}` : IT.ui.empty('No claims yet. Play a month and pins will appear where your customers claim.')}`;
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

  // opening a branch: double-check first (iteration 31), then open
  IT.ui.districtCheck = (app, k) => {
    const d = IT.districts.get(k);
    IT.ui.spendCheck(app, { cost: d.fee, title: 'Open a branch in ' + d.name + '?', yes: 'Yes, open the branch', permanent: 'A branch stays open for good.',
      extra: [`Then rent of <b>${F.rm(d.rent)}</b> a month, and the regulator wants <b>${F.rm(d.capitalAdd)}</b> more capital from you.`] }, () => {
      const res = IT.game.openDistrict(app.state, k);
      if (res.ok) { app.queue.push({ type: 'district', key: k }); app.render(); app.flush(); }
      else app.toast(res.reasons.join('. '), 'bad');
    });
  };

  // for the slide-in map panel (js/ui/mappanel.js)
  IT.ui.mapParts = { districtStats, stateSvg, floodNow, floodReaches, legendShape };

  IT.ui.screens.map = {
    title: 'Johor map',
    subtitle: () => 'Tap a district.',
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
          <div class="map-legend small">${jb ? '' : '<span><i class="lg dist open"></i> Open</span><span><i class="lg dist ready"></i> + You could open</span>'}${v.risk && !jb ? '<span>&#128167; More drops, more floods</span>' : ''}</div>
          <details class="lic-more"><summary>Key and filters</summary><div class="map-legend small">
            <span><i class="lg cust"></i> Customers (bigger = more)</span>
            ${fams.length > 1 ? `<span class="muted">Tap to hide or show:</span>` + fams.map(f => { const on = !(v.hide || {})[f];
                return `<button class="lg-toggle ${on ? '' : 'off'}" data-action="map-fam" data-f="${f}" aria-pressed="${on}">${legendShape(f)} ${FAMILY_NAME[f]} claim</button>`; }).join('')
              : fams.map(f => `<span>${legendShape(f)} ${FAMILY_NAME[f]} claim</span>`).join('')}
            <span>${legendShape('motor', true)} Large claim (bigger, outlined)</span>
            ${jb ? '' : '<span><i class="lg dist locked"></i> Not yet</span>'}
            ${v.risk && jb ? '<span><i class="lg risk"></i> Flood risk (bigger ring = worse)</span>' : ''}
          </div><p class="muted small">Boundaries: Department of Statistics Malaysia (DOSM) open data, simplified.</p></details>
          ${v.months === 12 ? '<p class="muted small">Older paid claims drop off the list after a while, so the 12-month view may show fewer pins than really happened.</p>' : ''}
        </section>
        <section class="card map-panel">${jb ? panel(st, stats, v, v.months) : statePanel(st, stats, v, v.months)}</section>
      </div>`;
    },
    actions: {
      'map-area'(app, el) { const i = el.dataset.i; app.view.map.area = i === '' || app.view.map.area === Number(i) ? null : Number(i); app.render(); },
      'map-district'(app, el) { const k = el.dataset.k; app.view.map.district = !k || app.view.map.district === k ? null : k; app.render(); },
      'map-zoom'(app, el) { app.view.map.zoom = el.dataset.z; app.view.map.area = null; app.render(); },
      'map-fam'(app, el) { const h = app.view.map.hide || (app.view.map.hide = {}); h[el.dataset.f] = !h[el.dataset.f]; app.render(); },
      'map-months'(app, el) { app.view.map.months = Number(el.dataset.m); app.render(); },
      'open-district'(app, el) { IT.ui.districtCheck(app, el.dataset.k); }
    },
    onChange(app, el) { if (el.dataset.map === 'risk') { app.view.map.risk = el.checked; app.render(); } }
  };
})(globalThis.IT = globalThis.IT || {});
