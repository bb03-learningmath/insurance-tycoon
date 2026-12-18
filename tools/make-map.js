/* Builds js/ui/geo.js, the outlines used by the Johor map.
   Sources (download them first; the files are not kept in the repository):
     - Department of Statistics Malaysia (DOSM) open data, district and state boundaries:
       https://raw.githubusercontent.com/dosm-malaysia/data-open/main/datasets/geodata/administrative_2_district.geojson
       https://raw.githubusercontent.com/dosm-malaysia/data-open/main/datasets/geodata/administrative_1_state.geojson
     - Natural Earth 1:10m countries and roads (public domain):
       https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson
       https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_roads.geojson
   Usage: node tools/make-map.js <folder with the four files>
   The outlines are simplified (corners closer than about 200 m are merged) to keep the file small. */
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
if (!dir) { console.error('usage: node tools/make-map.js <folder>'); process.exit(1); }
const read = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const dist = read('administrative_2_district.geojson'), states = read('administrative_1_state.geojson');
const ne = read('ne_10m_admin_0_countries.geojson'), roads = read('ne_10m_roads.geojson');

const KEYS = { 'Johor Bahru': 'jb', Kulai: 'kulai', Pontian: 'pontian', Kluang: 'kluang', 'Batu Pahat': 'bp', Muar: 'muar',
  Tangkak: 'tangkak', Mersing: 'mersing', 'Kota Tinggi': 'kt', Segamat: 'segamat' };
const BOX = [102.30, 1.12, 104.75, 2.98];     // lon/lat window kept for neighbours and roads
const TOL = 0.002;                             // simplification, in degrees (about 220 m)

const polys = g => g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
const r4 = v => Math.round(v * 1e4) / 1e4;
function dp(pts, tol) {               // Douglas-Peucker
  if (pts.length < 3) return pts;
  const n = pts.length - 1;              // a closed ring: simplify its two halves
  if (pts[0][0] === pts[n][0] && pts[0][1] === pts[n][1]) { const m = n >> 1; return dp(pts.slice(0, m + 1), tol).concat(dp(pts.slice(m), tol).slice(1)); }
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let best = -1, bi = -1;
    const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L; if (d > best) { best = d; bi = i; } }
    if (best > tol) { keep[bi] = 1; stack.push([a, bi], [bi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
function area(r) { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(s / 2); }
function clip(ring, [x0, y0, x1, y1]) {  // Sutherland-Hodgman against the window
  const edges = [[p => p[0] >= x0, (a, b) => [x0, a[1] + (b[1] - a[1]) * (x0 - a[0]) / (b[0] - a[0])]],
    [p => p[0] <= x1, (a, b) => [x1, a[1] + (b[1] - a[1]) * (x1 - a[0]) / (b[0] - a[0])]],
    [p => p[1] >= y0, (a, b) => [a[0] + (b[0] - a[0]) * (y0 - a[1]) / (b[1] - a[1]), y0]],
    [p => p[1] <= y1, (a, b) => [a[0] + (b[0] - a[0]) * (y1 - a[1]) / (b[1] - a[1]), y1]]];
  let out = ring;
  for (const [inside, cut] of edges) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const cur = inp[i], prev = inp[(i + inp.length - 1) % inp.length];
      if (inside(cur)) { if (!inside(prev)) out.push(cut(prev, cur)); out.push(cur); } else if (inside(prev)) out.push(cut(prev, cur));
    }
    if (!out.length) break;
  }
  return out;
}
const tidy = (ring, minArea) => { const r = dp(ring, TOL).map(p => [r4(p[0]), r4(p[1])]); return r.length >= 4 && area(r) >= minArea ? r : null; };
function inside(p, rings) { let c = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
  if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; } return c; }
function edgeDist(p, rings) { let m = Infinity; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
  const [ax, ay] = r[j], [bx, by] = r[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1)));
  m = Math.min(m, Math.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy)); } return m; }
// the point inside a district furthest from its edges: where its name goes
function labelPoint(rings) {
  const main = rings.slice().sort((a, b) => area(b) - area(a))[0];
  const xs = main.map(p => p[0]), ys = main.map(p => p[1]); let best = null, bd = -1;
  for (let x = Math.min(...xs); x <= Math.max(...xs); x += 0.005) for (let y = Math.min(...ys); y <= Math.max(...ys); y += 0.005) {
    const p = [x, y]; if (!inside(p, [main])) continue; const d = edgeDist(p, [main]); if (d > bd) { bd = d; best = p; } }
  return [r4(best[0]), r4(best[1])];
}

const out = { districts: {}, label: {}, land: [], roads: [] };
dist.features.filter(f => f.properties.state === 'Johor').forEach(f => {
  const key = KEYS[f.properties.district]; if (!key) throw new Error('unknown district ' + f.properties.district);
  out.districts[key] = polys(f.geometry).map(p => tidy(p[0], 0.0004)).filter(Boolean);
  out.label[key] = labelPoint(out.districts[key]);
});
const other = (name, g) => polys(g).forEach(p => { const r = clip(p[0], [BOX[0] - 0.05, BOX[1] - 0.05, BOX[2] + 0.05, BOX[3] + 0.05]); const t = r.length && tidy(r, 0.0006); if (t) out.land.push({ name, ring: t }); });
states.features.filter(f => ['Melaka', 'Negeri Sembilan', 'Pahang'].includes(f.properties.state)).forEach(f => other(f.properties.state, f.geometry));
ne.features.filter(f => ['SGP', 'IDN'].includes(f.properties.ADM0_A3)).forEach(f => other(f.properties.ADM0_A3 === 'SGP' ? 'Singapore' : 'Indonesia', f.geometry));
const inBox = p => p[0] > BOX[0] && p[0] < BOX[2] && p[1] > BOX[1] && p[1] < BOX[3];
roads.features.forEach(f => {
  const lines = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates;
  lines.forEach(l => { if (!l.some(inBox)) return; out.roads.push({ major: f.properties.scalerank <= 5 || f.properties.expressway === 1 ? 1 : 0, line: dp(l, TOL).map(p => [r4(p[0]), r4(p[1])]) }); });
});

const pts = o => JSON.stringify(o).length;
const js = `/* =====================================================================
   GEO - outlines for the Johor map (made by tools/make-map.js; do not edit by hand)
   District and state boundaries: Department of Statistics Malaysia (DOSM) open data.
   Singapore, Indonesia and main roads: Natural Earth (public domain).
   Simplified: corners closer than about 200 m are merged. Coordinates are [longitude, latitude].
   ===================================================================== */
(function (IT) {
  'use strict';
  IT.geo = ${JSON.stringify(out)};
})(globalThis.IT = globalThis.IT || {});
`;
fs.writeFileSync(path.join(__dirname, '..', 'js', 'ui', 'geo.js'), js);
console.log('js/ui/geo.js written:', (js.length / 1024).toFixed(0), 'KB; districts', pts(out.districts), 'land', pts(out.land), 'roads', pts(out.roads));
