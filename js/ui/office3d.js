/* =====================================================================
   OFFICE 3D (iteration 47) - the office you can walk around with your eyes
   Analogy: a doll's house on a turntable. The walls that stand between
   you and the room step out of the way.
   Everything is built in code from boxes, cylinders and balls; the only
   library is three.js (js/lib, MIT licence), loaded when first needed.
   It draws only when something changes or moves, to spare the battery.
   ===================================================================== */
(function (IT) {
  'use strict';
  let T = null, loading = null;
  const O = () => IT.CONFIG.office;
  const INK = '#2a2f3a', cache = {}, geos = {};

  function load() {
    if (T) return Promise.resolve(true);
    return loading || (loading = new Promise(ok => {
      try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) return ok(false); } catch (e) { return ok(false); }
      const s = document.createElement('script'); s.src = 'js/lib/three.min.js';
      s.onload = () => { T = globalThis.THREE; ok(!!T); }; s.onerror = () => ok(false);
      document.head.appendChild(s);
    }));
  }

  // ---- building blocks: a thing is a group; (0,0,0) is the middle of its tiles, on the floor; it looks towards +z ----
  const mat = (c, o) => { const k = c + JSON.stringify(o || 0); return cache[k] || (cache[k] = new T.MeshLambertMaterial(Object.assign({ color: c }, o))); };
  const geo = (k, f) => geos[k] || (geos[k] = f());
  function add(g, ge, c, x, y, z, sx, sy, sz, o) {
    const m = new T.Mesh(ge, typeof c === 'string' ? mat(c, o) : c); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = !(o && o.transparent); m.receiveShadow = true; g.add(m); return m;
  }
  // y is the underside, so things are easy to stack
  const box = (g, c, x, y, z, w, h, d, o) => add(g, geo('box', () => new T.BoxGeometry(1, 1, 1)), c, x, y + h / 2, z, w, h, d, o);
  const cyl = (g, c, x, y, z, r, h, o, top) => add(g, geo('cyl' + (top == null ? 1 : top), () => new T.CylinderGeometry(top == null ? 1 : top, 1, 1, 18)), c, x, y + h / 2, z, r, h, r, o);
  const ball = (g, c, x, y, z, r, o, sy) => add(g, geo('ball', () => new T.SphereGeometry(1, 18, 12)), c, x, y, z, r, r * (sy || 1), r, o);
  const cone = (g, c, x, y, z, r, h, o) => add(g, geo('cone', () => new T.ConeGeometry(1, 1, 14)), c, x, y + h / 2, z, r, h, r, o);
  const legs = (g, c, w, d, h, t) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(g, c, a * (w / 2 - t), 0, b * (d / 2 - t), t, h, t));
  // a picture drawn on a small canvas
  function tex(key, w, h, draw, glow) {
    if (cache[key]) return cache[key];
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return (cache[key] = glow ? new T.MeshBasicMaterial({ map: t }) : new T.MeshLambertMaterial({ map: t }));
  }
  const face = (g, m, x, y, z, w, h) => { const q = new T.Mesh(geo('plane', () => new T.PlaneGeometry(1, 1)), m); q.position.set(x, y, z); q.scale.set(w, h, 1); g.add(q); return q; };

  const SKIN = ['#f1c9a1', '#c98d5a', '#8d5a3a', '#e0ab7c'], SHIRT = ['#e2574c', '#2f8f83', '#4a78c2', '#e0a526', '#8b62b5', '#3f9b57'], HAIR = ['#1d1b22', '#3a2a22', '#55565c'];
  function person(o) {
    const g = new T.Group(), i = o.i || 0, sit = o.sit, y = sit ? 0.42 : 0, skin = SKIN[i % 4], shirt = o.shirt || SHIRT[(i * 5 + 1) % 6];
    if (sit) { box(g, '#33415a', -0.09, 0.4, 0.14, 0.13, 0.13, 0.36); box(g, '#33415a', 0.09, 0.4, 0.14, 0.13, 0.13, 0.36); box(g, '#33415a', -0.09, 0.02, 0.28, 0.12, 0.4, 0.12); box(g, '#33415a', 0.09, 0.02, 0.28, 0.12, 0.4, 0.12); }
    else { box(g, '#33415a', -0.09, 0, 0, 0.14, 0.44, 0.15); box(g, '#33415a', 0.09, 0, 0, 0.14, 0.44, 0.15); }
    const b = new T.Group(); b.position.y = y; g.add(b); const y0 = sit ? 0 : 0.42;
    cyl(b, shirt, 0, y0, 0, 0.2, 0.42, null, 0.72);
    const arm = s => { const a = box(b, shirt, s * 0.22, y0 + (sit ? 0.16 : 0.06), sit ? 0.14 : 0, 0.09, sit ? 0.1 : 0.32, sit ? 0.34 : 0.1); return a; }; arm(-1); arm(1);
    const h = new T.Group(); h.position.set(0, y0 + 0.6, 0); b.add(h);
    ball(h, skin, 0, 0, 0, 0.19); ball(h, INK, -0.07, 0.01, 0.175, 0.024); ball(h, INK, 0.07, 0.01, 0.175, 0.024);
    if (o.scarf || i % 5 === 2) { const c = o.scarf || SHIRT[(i + 3) % 6]; ball(h, c, 0, 0.03, -0.045, 0.215); cyl(h, c, 0, -0.26, -0.02, 0.2, 0.16, null, 0.72); }
    else { ball(h, o.hair || HAIR[i % 3], 0, 0.07, -0.045, 0.195); if (i % 3 === 1) ball(h, HAIR[i % 3], 0, 0.02, -0.17, 0.12); }
    g.userData.head = h; return g;
  }
  function screen(g, x, y, z) { box(g, INK, x, y, z, 0.1, 0.12, 0.1); box(g, INK, x, y + 0.1, z, 0.56, 0.36, 0.05); box(g, '#8fd3ff', x, y + 0.13, z - 0.03, 0.48, 0.28, 0.02, { emissive: '#2b6f9e' }); }
  const pot = (g, c, r, h) => { cyl(g, c, 0, 0, 0, r * 0.8, h, null, 1.25); cyl(g, '#5b3d28', 0, h - 0.01, 0, r * 0.9, 0.02); };
  const leaf = (g, c, x, y, z, r, a, t, l) => { const m = ball(g, c, 0, 0, 0, r); m.scale.set(r * 0.42, r * 0.14, l || r * 1.5); const p = new T.Group(); p.position.set(x, y, z); p.rotation.y = a; g.add(p); p.add(m); m.position.z = l || r * 1.4; p.rotation.order = 'YXZ'; p.rotation.x = t; };

  const B = {
    chair(g) { box(g, '#3f7fbf', 0, 0.4, 0, 0.5, 0.08, 0.5); box(g, '#3f7fbf', 0, 0.48, -0.22, 0.5, 0.46, 0.07); legs(g, '#6b7480', 0.5, 0.5, 0.4, 0.05); },
    arm(g) { box(g, '#e58b3a', 0, 0.12, 0.02, 0.8, 0.28, 0.72); box(g, '#cf762a', 0, 0.12, -0.34, 0.8, 0.78, 0.16); box(g, '#cf762a', -0.37, 0.12, 0.02, 0.14, 0.46, 0.74); box(g, '#cf762a', 0.37, 0.12, 0.02, 0.14, 0.46, 0.74); legs(g, '#5a3b22', 0.7, 0.6, 0.12, 0.06); },
    bean(g) { ball(g, '#e2574c', 0, 0.27, 0.03, 0.42, null, 0.62); ball(g, '#e2574c', 0, 0.46, -0.16, 0.29); },
    sofa(g) { box(g, '#2f8f83', 0, 0.12, 0.03, 1.8, 0.28, 0.76); box(g, '#26766c', 0, 0.12, -0.34, 1.8, 0.72, 0.18); [-0.87, 0.87].forEach(x => box(g, '#26766c', x, 0.12, 0.03, 0.17, 0.46, 0.76)); [-0.4, 0.4].forEach(x => box(g, '#43ab9d', x, 0.4, 0.06, 0.74, 0.09, 0.64)); box(g, '#ffd35a', -0.55, 0.5, -0.12, 0.32, 0.3, 0.12).rotation.x = -0.3; },
    bench(g) { [-0.2, 0, 0.2].forEach(z => box(g, '#b67a42', 0, 0.38, z, 1.8, 0.06, 0.17)); [-0.7, 0.7].forEach(x => box(g, '#7d4f29', x, 0, 0, 0.1, 0.38, 0.5)); },
    kopi(g) { cyl(g, '#f6f4ef', 0, 0.68, 0, 0.44, 0.06); cyl(g, '#4b3a30', 0, 0, 0, 0.07, 0.68); cyl(g, '#4b3a30', 0, 0, 0, 0.27, 0.05); [-1, 1].forEach(s => { cyl(g, '#d43c32', s * 0.98, 0.4, 0, 0.2, 0.07); cyl(g, '#a32a22', s * 0.98, 0, 0, 0.17, 0.4, null, 0.75); }); cyl(g, '#fff', -0.15, 0.74, 0.1, 0.07, 0.09); cyl(g, '#6b3a1c', -0.15, 0.825, 0.1, 0.06, 0.01); cyl(g, '#fff', 0.17, 0.74, -0.06, 0.07, 0.09); },
    desk(g, x) { box(g, '#c98f55', 0, 0.68, 0.1, 1.8, 0.07, 0.72); box(g, '#a87340', -0.82, 0, 0.1, 0.08, 0.68, 0.66); box(g, '#a87340', 0.68, 0, 0.1, 0.36, 0.68, 0.64); screen(g, 0.1, 0.75, 0.24); box(g, '#eef1f5', -0.1, 0.75, -0.02, 0.4, 0.03, 0.14); box(g, '#fff', -0.62, 0.75, 0.1, 0.28, 0.05, 0.36); cyl(g, '#e2574c', 0.62, 0.75, 0, 0.06, 0.1); const s = new T.Group(); s.position.set(0, 0, -0.36); s.scale.setScalar(0.92); g.add(s); if (x && x.p) { const p = person({ i: x.i, sit: 1 }); s.add(p); g.userData.head = p.userData.head; } box(s, '#3b4658', 0, 0.36, 0, 0.44, 0.07, 0.4); box(s, '#3b4658', 0, 0.42, -0.2, 0.42, 0.5, 0.06); cyl(s, '#3b4658', 0, 0, 0, 0.05, 0.36); cyl(s, '#3b4658', 0, 0, 0, 0.22, 0.04); },
    boss(g, x) { box(g, '#6e3f22', 0, 0.68, 0.12, 1.92, 0.1, 0.74); box(g, '#8a5230', 0, 0, 0.3, 1.8, 0.68, 0.3); [[-0.6], [0], [0.6]].forEach(([a]) => box(g, '#a8683f', a, 0.12, 0.46, 0.5, 0.44, 0.02)); box(g, '#ffd35a', 0, 0.78, 0.3, 0.44, 0.1, 0.06); cyl(g, '#2f8f83', 0.68, 0.78, 0.1, 0.05, 0.24); cone(g, '#3aa67c', 0.68, 0.98, 0.1, 0.17, 0.16); box(g, INK, -0.55, 0.78, 0.08, 0.42, 0.02, 0.28); const m = box(g, INK, -0.55, 0.79, 0.23, 0.42, 0.28, 0.02); m.rotation.x = 0.25; const s = new T.Group(); s.position.set(0, 0, -0.32); g.add(s); if (x && x.p) { const p = person({ i: 6, sit: 1, shirt: '#22314f' }); s.add(p); g.userData.head = p.userData.head; } box(s, '#7a2323', 0, 0.36, 0, 0.5, 0.09, 0.42); box(s, '#7a2323', 0, 0.42, -0.2, 0.52, 0.78, 0.09); cyl(s, INK, 0, 0, 0, 0.24, 0.06); cyl(s, INK, 0, 0, 0, 0.05, 0.36); },
    counter(g, x) { box(g, '#1f5fa8', 0, 0, 0.12, 2.9, 0.86, 0.5); box(g, '#f4f6f9', 0, 0.86, 0.12, 3, 0.07, 0.62); box(g, '#ffd35a', 0, 0.1, 0.375, 2.9, 0.07, 0.02); screen(g, -0.9, 0.93, 0.05); cyl(g, '#ffd35a', 0.95, 0.93, 0.2, 0.07, 0.05); ball(g, '#ffd35a', 0.95, 0.98, 0.2, 0.06); box(g, '#fff', 0.2, 0.93, 0.2, 0.34, 0.03, 0.24); if (x && x.p) { const p = person({ i: 1, scarf: '#7a4fb0', shirt: '#7a4fb0' }); p.position.set(0.1, 0.08, -0.3); g.add(p); g.userData.head = p.userData.head; } },
    meet(g) { box(g, '#a9683b', 0, 0.66, 0, 2.3, 0.08, 1); cyl(g, INK, -0.7, 0, 0, 0.09, 0.66); cyl(g, INK, 0.7, 0, 0, 0.09, 0.66); [-0.75, 0, 0.75].forEach(x => [-1, 1].forEach(s => { box(g, '#4a78c2', x, 0.38, s * 0.74, 0.42, 0.07, 0.36); box(g, '#4a78c2', x, 0.42, s * 0.92, 0.42, 0.44, 0.06); cyl(g, INK, x, 0, s * 0.74, 0.05, 0.38); })); box(g, '#fff', -0.5, 0.74, 0.1, 0.3, 0.02, 0.22); box(g, '#fff', 0.5, 0.74, -0.12, 0.3, 0.02, 0.22); cyl(g, '#e2574c', 0, 0.74, 0, 0.07, 0.12); },
    shelf(g) { box(g, '#8d5a34', 0, 0, -0.3, 1.8, 1.7, 0.06); [-0.88, 0.88].forEach(x => box(g, '#a86d41', x, 0, -0.14, 0.06, 1.7, 0.4)); [0, 0.42, 0.84, 1.26, 1.66].forEach(y => box(g, '#a86d41', 0, y, -0.14, 1.8, 0.05, 0.4)); [0.05, 0.47, 0.89, 1.31].forEach((y, k) => { for (let i = 0; i < 9; i++) if ((i * 3 + k * 5) % 8) box(g, SHIRT[(i + k * 2) % 6], -0.74 + i * 0.185, y, -0.14, 0.13, 0.24 + ((i * 7 + k) % 4) * 0.03, 0.26); }); },
    files(g) { box(g, '#8b97a6', 0, 0, -0.1, 0.72, 1.2, 0.62); [0.06, 0.44, 0.82].forEach(y => { box(g, '#a9b4c1', 0, y, 0.215, 0.62, 0.32, 0.02); box(g, INK, 0, y + 0.17, 0.235, 0.2, 0.04, 0.03); }); },
    server(g) { box(g, '#232b38', 0, 0, 0, 0.8, 1.75, 0.8); for (let i = 0; i < 7; i++) { box(g, '#3a4658', 0, 0.14 + i * 0.22, 0.405, 0.68, 0.15, 0.02); box(g, '#5fffa0', -0.24, 0.19 + i * 0.22, 0.42, 0.06, 0.05, 0.02, { emissive: '#2bd070' }); box(g, i % 3 ? '#6fc3ff' : '#ff9f43', -0.12, 0.19 + i * 0.22, 0.42, 0.06, 0.05, 0.02, { emissive: '#4a4a20' }); } },
    board(g) { box(g, '#fff', 0, 0.7, 0, 1.7, 0.95, 0.05); box(g, '#8b97a6', 0, 0.66, 0, 1.78, 0.05, 0.09); box(g, '#8b97a6', 0, 1.64, 0, 1.78, 0.05, 0.07); [-0.7, 0.7].forEach(x => { box(g, '#8b97a6', x, 0, 0, 0.05, 0.7, 0.05); box(g, '#8b97a6', x, 0, 0, 0.06, 0.05, 0.5); }); [[-0.5, 0.2, '#4a78c2'], [-0.25, 0.36, '#2f8f83'], [0, 0.5, '#e0a526'], [0.25, 0.66, '#e2574c']].forEach(([x, h, c]) => box(g, c, x, 0.8, 0.03, 0.16, h, 0.01)); },
    printer(g) { box(g, '#c4ccd6', 0, 0, 0, 0.7, 0.55, 0.6); box(g, '#eef1f5', 0, 0.55, 0, 0.76, 0.32, 0.62); box(g, INK, 0, 0.68, 0.315, 0.5, 0.06, 0.02); box(g, '#fff', 0, 0.62, 0.42, 0.4, 0.02, 0.26); },
    fern(g) { pot(g, '#c8643c', 0.2, 0.3); for (let i = 0; i < 11; i++) leaf(g, i % 2 ? '#3fa35a' : '#2f8a4a', 0, 0.32, 0, 0.2, i * 2.4, -0.45 - (i % 3) * 0.28, 0.26); },
    orchid(g) { pot(g, '#f4f6f9', 0.17, 0.3); for (let i = 0; i < 5; i++) leaf(g, '#2f8a4a', 0, 0.31, 0, 0.18, i * 1.3, -0.35, 0.2); [[-0.08, 0.95], [0.12, 1.1]].forEach(([x, h]) => { cyl(g, '#4f9a55', x, 0.3, 0, 0.014, h - 0.3); for (let k = 0; k < 4; k++) ball(g, k % 2 ? '#d65fb2' : '#f08fd0', x + (k % 2 ? 0.08 : -0.08), h - k * 0.13, 0.03, 0.07); }); },
    palm(g) { pot(g, '#3b5f8a', 0.24, 0.4); cyl(g, '#8d6a42', 0, 0.38, 0, 0.055, 0.8); for (let i = 0; i < 9; i++) leaf(g, i % 2 ? '#2f9a55' : '#48b36a', 0, 1.18, 0, 0.26, i * 0.7, i % 2 ? 0.2 : -0.35, 0.34); },
    bonsai(g) { box(g, '#8a4a34', 0, 0, 0, 0.5, 0.42, 0.5); box(g, '#2f6f86', 0, 0.42, 0, 0.56, 0.12, 0.36); const t = cyl(g, '#6b4a2e', -0.03, 0.52, 0, 0.05, 0.36); t.rotation.z = 0.35; [[-0.16, 0.95, 0.19], [0.1, 0.8, 0.15], [0.02, 1.06, 0.15]].forEach(([x, y, r]) => ball(g, '#3f8f4d', x, y, 0, r, null, 0.6)); },
    bamboo(g) { box(g, '#4a3a2e', 0, 0, 0, 1.8, 0.34, 0.5); for (let i = 0; i < 8; i++) { const x = -0.76 + i * 0.217, h = 1.05 + (i * 7 % 5) * 0.12, z = i % 2 ? 0.08 : -0.08; cyl(g, '#8fbf4d', x, 0.3, z, 0.04, h); [0.4, 0.75].forEach(k => cyl(g, '#6f9e36', x, 0.3 + h * k, z, 0.047, 0.03)); for (let k = 0; k < 3; k++) leaf(g, '#4fa34d', x, 0.3 + h * (0.6 + k * 0.17), z, 0.13, i + k * 2.1, -0.3, 0.15); } },
    pond(g) { [[0, -0.88, 1.9, 0.16], [0, 0.88, 1.9, 0.16], [-0.88, 0, 0.16, 1.9], [0.88, 0, 0.16, 1.9]].forEach(([x, z, w, d]) => box(g, '#9aa3ad', x, 0, z, w, 0.3, d)); box(g, '#2f9fd0', 0, 0, 0, 1.7, 0.2, 1.7); [[-0.3, 0.2, 0.6, '#ff7a2e'], [0.35, -0.25, 2.2, '#fff'], [0.1, 0.5, 4, '#ff9f43']].forEach(([x, z, a, c]) => { const f = new T.Group(); f.position.set(x, 0.22, z); f.rotation.y = a; g.add(f); const b = ball(f, c, 0, 0, 0, 0.1); b.scale.set(0.09, 0.04, 0.2); box(f, c, 0, -0.01, -0.22, 0.12, 0.02, 0.09); }); cyl(g, '#4fae5a', -0.5, 0.2, -0.5, 0.2, 0.02); ball(g, '#f08fd0', -0.5, 0.27, -0.5, 0.08); ball(g, '#7c8792', 0.72, 0.3, 0.7, 0.24, null, 0.7); },
    lamp(g) { cyl(g, INK, 0, 0, 0, 0.2, 0.04); cyl(g, INK, 0, 0, 0, 0.025, 1.4); cyl(g, '#ffe6a3', 0, 1.3, 0, 0.27, 0.32, { emissive: '#a5761a' }, 0.62); },
    lantern(g) { cyl(g, INK, 0, 0, 0, 0.22, 0.04); cyl(g, '#5a3b22', 0, 0, 0, 0.03, 1.65); box(g, '#5a3b22', 0, 1.62, 0, 0.8, 0.05, 0.05); [[-0.32, 1.35], [0.32, 1.35], [0, 1.0]].forEach(([x, y]) => { ball(g, '#e2231a', x, y, x ? 0 : 0.12, 0.17, { emissive: '#7a1208' }, 0.8); cyl(g, '#ffd35a', x, y + 0.12, x ? 0 : 0.12, 0.07, 0.03); cyl(g, '#ffd35a', x, y - 0.22, x ? 0 : 0.12, 0.02, 0.1); }); },
    fan(g) { cyl(g, '#4c5867', 0, 0, 0, 0.24, 0.05); cyl(g, '#4c5867', 0, 0, 0, 0.03, 1.1); const r = add(g, geo('torus', () => new T.TorusGeometry(1, 0.06, 6, 24)), '#7e8b9a', 0, 1.2, 0.08, 0.3, 0.3, 0.5); r.castShadow = false; const b = new T.Group(); b.position.set(0, 1.2, 0.08); g.add(b); [0, 1, 2].forEach(i => { const p = new T.Group(); p.rotation.z = i * 2.09; b.add(p); box(p, '#6fb7e8', 0, 0.04, 0, 0.15, 0.22, 0.02); }); ball(g, INK, 0, 1.2, 0.12, 0.06); g.userData.spin = b; },
    cooler(g) { box(g, '#eef1f5', 0, 0, 0, 0.44, 0.95, 0.44); box(g, '#4a78c2', 0, 0.62, 0.225, 0.3, 0.16, 0.02); cyl(g, '#8fd3ff', 0, 0.95, 0, 0.18, 0.42, { transparent: true, opacity: 0.75 }); },
    ctable(g) { box(g, '#b67a42', 0, 0.36, 0, 1.5, 0.07, 0.7); legs(g, '#7d4f29', 1.4, 0.6, 0.36, 0.07); box(g, '#e2574c', -0.3, 0.43, 0, 0.32, 0.03, 0.24); cyl(g, '#fff', 0.3, 0.43, 0.08, 0.06, 0.09); },
    globe(g) { cyl(g, '#7d4f29', 0, 0, 0, 0.24, 0.06); cyl(g, '#7d4f29', 0, 0, 0, 0.05, 0.5); ball(g, '#3f8fd0', 0, 0.85, 0, 0.34); [[0.12, 0.98, 0.26, 0.13], [-0.2, 0.86, 0.22, 0.12], [0.02, 0.68, 0.27, 0.1], [-0.05, 1.05, -0.2, 0.18], [0.24, 0.78, -0.16, 0.14]].forEach(([x, y, z, r]) => ball(g, '#5fb35a', x, y, z, r)); },
    durian(g) { cyl(g, '#7d4f29', 0, 0, 0, 0.3, 0.16); ball(g, '#8fa632', 0, 0.62, 0, 0.42, null, 1.12); for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + 0.5) / 46, r = Math.sqrt(1 - y * y), a = i * 2.4, m = cone(g, '#a9bf3f', 0, 0, 0, 0.07, 0.14); m.position.set(Math.cos(a) * r * 0.43, 0.62 + y * 0.48, Math.sin(a) * r * 0.43); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); } cyl(g, '#6b4a2e', 0, 1.08, 0, 0.05, 0.18); },
    carrom(g) { legs(g, '#7d4f29', 0.8, 0.8, 0.62, 0.06); box(g, '#5a3014', 0, 0.62, 0, 0.9, 0.09, 0.9); box(g, '#ecc88c', 0, 0.7, 0, 0.78, 0.02, 0.78); [[0, 0, '#d43c32'], [0.08, 0.04, INK], [-0.07, 0.06, '#fff'], [0.02, -0.09, '#fff'], [-0.22, 0.2, INK], [0.26, -0.18, '#fff']].forEach(([x, z, c]) => cyl(g, c, x, 0.72, z, 0.035, 0.02)); },
    aquarium(g, x) { box(g, '#2f3a4a', 0, 0, 0, 1.8, 0.6, 0.6); box(g, '#e8d3a0', 0, 0.6, 0, 1.7, 0.07, 0.52); const f = new T.Group(); g.add(f); [[-0.5, 0.95, '#ff7a2e'], [0.1, 1.1, '#ffd35a'], [0.5, 0.88, '#e25fb0'], [-0.1, 0.8, '#ff7a2e']].forEach(([x0, y, c]) => { const b = ball(f, c, x0, y, 0, 0.08); b.scale.set(0.11, 0.07, 0.04); box(f, c, x0 - 0.13, y - 0.05, 0, 0.06, 0.1, 0.02); }); [-0.7, 0.3, 0.72].forEach((x0, i) => leaf(g, '#3fa35a', x0, 0.66, 0, 0.12, i, -1.4, 0.18)); box(g, '#7fd0f0', 0, 0.62, 0, 1.76, 0.7, 0.58, { transparent: true, opacity: 0.35 }); box(g, '#2f3a4a', 0, 1.32, 0, 1.8, 0.07, 0.62); g.userData.swim = f; },
    arcade(g) { box(g, '#7a4fb0', 0, 0, -0.1, 0.8, 1.75, 0.6); box(g, '#5d3a8c', 0, 0.7, 0.28, 0.8, 0.12, 0.34); const s = box(g, '#1b2140', 0, 0.95, 0.21, 0.66, 0.5, 0.04); s.rotation.x = -0.12; [[-0.15, 1.2, '#5fffa0'], [0.1, 1.1, '#ffd35a'], [0, 1.3, '#ff6fae']].forEach(([x, y, c]) => box(g, c, x, y, 0.245, 0.09, 0.07, 0.02, { emissive: c })); box(g, '#ffd35a', 0, 1.52, 0.21, 0.74, 0.18, 0.04, { emissive: '#8a6a10' }); cyl(g, INK, -0.2, 0.82, 0.32, 0.02, 0.12); ball(g, '#e2231a', -0.2, 0.96, 0.32, 0.05); [0.05, 0.2].forEach(x => cyl(g, '#e2574c', x, 0.82, 0.32, 0.04, 0.03)); },
    scooter(g) { [-0.6, 0.6].forEach(x => { const w = cyl(g, INK, x, 0.2, 0, 0.2, 0.12); w.rotation.x = Math.PI / 2; w.position.y = 0.2; const c = cyl(g, '#e8edf2', x, 0.2, 0, 0.09, 0.14); c.rotation.x = Math.PI / 2; c.position.y = 0.2; }); box(g, '#48b0a2', 0, 0.2, 0, 0.7, 0.08, 0.32); ball(g, '#48b0a2', -0.52, 0.45, 0, 0.32, null, 0.75); box(g, '#5a3b22', -0.42, 0.66, 0, 0.62, 0.1, 0.28); const f = box(g, '#48b0a2', 0.52, 0.22, 0, 0.1, 0.75, 0.38); f.rotation.z = 0.22; cyl(g, INK, 0.44, 0.92, 0, 0.03, 0.16); box(g, INK, 0.42, 1.04, 0, 0.05, 0.05, 0.6); ball(g, '#ffe6a3', 0.52, 0.98, 0, 0.09); ball(g, '#48b0a2', 0.6, 0.38, 0, 0.17, null, 0.6); },
    case(g) { box(g, '#7d4f29', 0, 0, 0, 1.7, 0.6, 0.62); box(g, '#f3ead4', 0, 0.6, 0, 1.6, 0.03, 0.54); box(g, '#fff', -0.5, 0.63, 0, 0.32, 0.36, 0.03).rotation.x = -0.35; cyl(g, '#ffd35a', 0.05, 0.63, 0, 0.08, 0.06); ball(g, '#ffd35a', 0.05, 0.82, 0, 0.12); box(g, '#e2574c', 0.52, 0.63, 0, 0.3, 0.12, 0.2); box(g, '#bfe6ff', 0, 0.62, 0, 1.64, 0.6, 0.58, { transparent: true, opacity: 0.28 }); },
    cat(g) { cyl(g, '#e58b3a', 0, 0, 0.04, 0.4, 0.09); cyl(g, '#f7d7a8', 0, 0.09, 0.04, 0.32, 0.02); ball(g, '#f0a24a', 0, 0.26, 0, 0.21, null, 0.85); const h = new T.Group(); h.position.set(0, 0.5, 0.12); g.add(h); ball(h, '#f0a24a', 0, 0, 0, 0.15); [-0.08, 0.08].forEach(x => { cone(h, '#d9832b', x, 0.09, 0, 0.055, 0.12); ball(h, INK, x * 0.7, 0.02, 0.14, 0.02); }); ball(h, '#ffb6a0', 0, -0.03, 0.15, 0.018); ball(g, '#fff', 0, 0.28, 0.16, 0.1); const t = cyl(g, '#d9832b', -0.2, 0.16, -0.12, 0.035, 0.4); t.rotation.z = 0.5; g.userData.head = h; },
    tiger(g) { box(g, '#8a8f96', 0, 0, 0, 1.8, 0.22, 0.74); const c = '#ffb02e'; box(g, c, -0.05, 0.62, 0, 1.1, 0.42, 0.4); [[-0.5, -0.13], [-0.5, 0.13], [0.4, -0.13], [0.4, 0.13]].forEach(([x, z]) => box(g, c, x, 0.22, z, 0.16, 0.44, 0.15)); box(g, c, 0.66, 0.78, 0, 0.42, 0.42, 0.44); box(g, '#fff', 0.88, 0.8, 0, 0.08, 0.18, 0.28); box(g, INK, 0.925, 0.9, 0, 0.02, 0.07, 0.1); [-0.15, 0.15].forEach(z => { box(g, INK, 0.875, 1.03, z, 0.02, 0.06, 0.06); box(g, c, 0.6, 1.18, z, 0.08, 0.12, 0.12); }); [-0.45, -0.2, 0.05, 0.3].forEach(x => box(g, INK, x, 0.7, 0, 0.07, 0.36, 0.42)); const t = box(g, c, -0.72, 0.9, 0, 0.09, 0.5, 0.09); t.rotation.z = 0.5; },
    // wall things: (0,0,0) is the middle of the stretch of wall, at the floor; +z points into the room
    clock(g) { const c = cyl(g, '#fff', 0, 0, 0, 0.27, 0.06); c.rotation.x = Math.PI / 2; c.position.set(0, 1.85, 0.05); const r = cyl(g, INK, 0, 0, 0, 0.3, 0.05); r.rotation.x = Math.PI / 2; r.position.set(0, 1.85, 0.03); box(g, INK, 0, 1.84, 0.09, 0.035, 0.2, 0.01); box(g, '#e2574c', 0.07, 1.83, 0.09, 0.16, 0.03, 0.01); },
    picture(g) { box(g, '#ffd35a', 0, 1.2, 0.04, 1.6, 0.98, 0.06); face(g, tex('sea', 160, 96, (c, w, h) => { c.fillStyle = '#ffd9a0'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff9f43'; c.beginPath(); c.arc(110, 44, 16, 0, 7); c.fill(); c.fillStyle = '#2f8fd0'; c.fillRect(0, 50, w, 46); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(48, 62); c.lineTo(48, 20); c.lineTo(76, 58); c.fill(); c.fillStyle = '#a33a1f'; c.fillRect(34, 62, 50, 9); c.fillStyle = '#7cc4ee'; for (let i = 0; i < 9; i++) c.fillRect(i * 20, 78 + (i % 3) * 5, 14, 2); }), 0, 1.69, 0.075, 1.46, 0.84); },
    map(g) { box(g, '#7d4f29', 0, 1.1, 0.04, 1.8, 1.18, 0.06); face(g, tex('johor', 256, 160, (c, w, h) => { c.fillStyle = '#0e4a6e'; c.fillRect(0, 0, w, h); const D = IT.geo && IT.geo.districts; if (D) { let a = 1e9, b = 1e9, e = -1e9, f = -1e9; const P = Object.values(D).flat(); P.forEach(r => r.forEach(p => { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); })); const k = Math.min((w - 16) / (e - a), (h - 12) / (f - b)), x0 = (w - k * (e - a)) / 2, y0 = (h - k * (f - b)) / 2; Object.keys(D).forEach((d, i) => D[d].forEach(r => { c.beginPath(); r.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](x0 + (p[0] - a) * k, y0 + (f - p[1]) * k)); c.closePath(); c.fillStyle = ['#5f9a4a', '#8fbf5a', '#d8b843', '#6fae7a'][i % 4]; c.fill(); c.strokeStyle = '#fff'; c.stroke(); })); } else { c.fillStyle = '#5f9a4a'; c.beginPath(); c.moveTo(40, 20); c.lineTo(180, 30); c.lineTo(230, 130); c.lineTo(140, 145); c.fill(); } }), 0, 1.69, 0.075, 1.66, 1.04); },
    wau(g) { const m = (c, w, h, y, a) => { const q = ball(g, c, 0, y, 0.06, 1); q.scale.set(w, h, 0.03); if (a) q.rotation.z = a; return q; }; m('#e2231a', 0.8, 0.24, 1.95); m('#ffd35a', 0.55, 0.13, 1.96).position.z = 0.09; m('#1f5fa8', 0.17, 0.42, 1.68); const t = add(g, geo('moon', () => new T.TorusGeometry(1, 0.22, 8, 20, Math.PI)), '#e2231a', 0, 1.3, 0.07, 0.42, 0.34, 0.12); t.rotation.z = Math.PI; m('#ffd35a', 0.12, 0.12, 1.2); m('#fff', 0.09, 0.09, 1.95).position.z = 0.12; },
    batik(g) { cyl(g, '#7d4f29', 0, 0, 0, 0.03, 0.96).rotation.z = Math.PI / 2; g.children[g.children.length - 1].position.set(0, 2.2, 0.07); face(g, tex('batik', 96, 192, (c, w, h) => { c.fillStyle = '#6a2350'; c.fillRect(0, 0, w, h); for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) { const X = 16 + x * 32, Y = 18 + y * 32; c.fillStyle = (x + y) % 2 ? '#ffb347' : '#ff7fa8'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(X + Math.cos(k * 1.05) * 7, Y + Math.sin(k * 1.05) * 7, 4.5, 0, 7); c.fill(); } c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(X, Y, 3.5, 0, 7); c.fill(); } c.strokeStyle = '#ffb347'; c.lineWidth = 5; c.strokeRect(3, 3, w - 6, h - 6); }), 0, 1.5, 0.07, 0.78, 1.36); },
    award(g) { box(g, '#a86d41', 0, 1.35, 0.17, 1.7, 0.07, 0.32); [[-0.55, '#ffd35a'], [0, '#ffd35a'], [0.55, '#c9d2dc']].forEach(([x, c], i) => { box(g, INK, x, 1.42, 0.17, 0.2, 0.07, 0.16); cyl(g, c, x, 1.49, 0.17, 0.03, 0.12); cyl(g, c, x, 1.6, 0.17, 0.08, 0.16 + (i === 1 ? 0.09 : 0), null, 1.5); }); },
    tv(g) { box(g, INK, 0, 1.05, 0.05, 1.86, 1.12, 0.08); face(g, tex('tv', 200, 116, (c, w, h) => { c.fillStyle = '#0f2a4a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#5fffa0'; c.lineWidth = 4; c.beginPath(); [80, 66, 74, 48, 56, 30, 22].forEach((y, i) => c[i ? 'lineTo' : 'moveTo'](14 + i * 28, y)); c.stroke(); c.fillStyle = '#ffd35a'; [20, 34, 28, 46, 40].forEach((b, i) => c.fillRect(20 + i * 34, 104 - b * 0.5, 16, b * 0.5)); }), 0, 1.61, 0.095, 1.74, 1); },
    neon(g) { box(g, '#232b38', 0, 1.3, 0.04, 1.8, 0.75, 0.06); face(g, tex('neon', 256, 96, (c, w, h) => { c.fillStyle = '#1b2230'; c.fillRect(0, 0, w, h); c.font = '800 62px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowBlur = 14; c.shadowColor = '#ff3d9a'; c.strokeStyle = '#ff9fd0'; c.lineWidth = 4; for (let k = 0; k < 3; k++) c.strokeText('BOLEH!', w / 2, h / 2 + 3); }, true), 0, 1.675, 0.075, 1.7, 0.64); },
    aircon(g) { box(g, '#f4f6f9', 0, 2.05, 0.14, 1.4, 0.4, 0.26); box(g, '#b4bfcb', 0, 2.09, 0.275, 1.2, 0.07, 0.01); box(g, '#3aa67c', 0.55, 2.33, 0.275, 0.07, 0.04, 0.01, { emissive: '#1d7a50' }); },
    rug(g) { box(g, '#3f6fb0', 0, 0.005, 0, 2.9, 0.02, 1.9); box(g, '#f4e6c4', 0, 0.012, 0, 2.6, 0.02, 1.6); box(g, '#3f6fb0', 0, 0.018, 0, 2.4, 0.02, 1.4); },
    round(g) { cyl(g, '#e0794a', 0, 0.005, 0, 1.42, 0.02); cyl(g, '#f7e2bd', 0, 0.012, 0, 1.12, 0.02); cyl(g, '#e0794a', 0, 0.018, 0, 0.75, 0.02); },
    mat(g) { box(g, '#e3cf8d', 0, 0.005, 0, 1.85, 0.02, 1.85); for (let i = 0; i < 4; i++) { box(g, i % 2 ? '#3fa35a' : '#d65f8a', -0.69 + i * 0.46, 0.012, 0, 0.12, 0.02, 1.85); box(g, i % 2 ? '#d65f8a' : '#3fa35a', 0, 0.017, -0.69 + i * 0.46, 1.85, 0.015, 0.1); } }
  };

  const H = 2.6;     // wall height
  // where a wall thing hangs: the middle of its stretch, turned to face the room
  function wallPose(R, w, from, n) {
    const m = from + n / 2; return w === 0 ? [m - R.w / 2, -R.d / 2, 0] : w === 1 ? [R.w / 2, m - R.d / 2, -Math.PI / 2] : w === 2 ? [m - R.w / 2, R.d / 2, Math.PI] : [-R.w / 2, m - R.d / 2, Math.PI / 2];
  }
  function build(id, x) { const g = new T.Group(); (B[id] || B.files)(g, x); return g; }

  // ---- the room of one office stage ----
  function inside(d, staff) {
    const g = new T.Group(), R = O().rooms[d.stage], wc = O().walls.find(w => w.id === d.wall) || O().walls[0], fl = O().floors.find(f => f.id === d.floor) || O().floors[0];
    box(g, '#7c6a58', 0, -0.34, 0, R.w + 0.5, 0.3, R.d + 0.5);
    const floor = tex('floor' + d.floor + R.w + 'x' + R.d, R.w * 32, R.d * 32, (c, w, h) => {
      const wood = d.floor === 'wood';
      for (let x = 0; x < R.w; x++) for (let z = 0; z < R.d; z++) { c.fillStyle = fl.col[(x + z) % 2]; c.fillRect(x * 32, z * 32, 32, 32);
        if (d.floor === 'nyonya') { c.fillStyle = fl.col[(x + z + 1) % 2]; c.beginPath(); c.arc(x * 32 + 16, z * 32 + 16, 9, 0, 7); c.fill(); c.fillStyle = '#d9785f'; c.beginPath(); c.arc(x * 32 + 16, z * 32 + 16, 4, 0, 7); c.fill(); } }
      if (wood) for (let z = 0; z < R.d * 2; z++) { c.fillStyle = ['#d6a066', '#cf985c', '#dba870'][z % 3]; c.fillRect(0, z * 16, w, 16); c.fillStyle = '#a87340'; c.fillRect(0, z * 16, w, 1); for (let x = 0; x < R.w; x++) c.fillRect(x * 64 + (z % 2) * 32, z * 16, 1, 16); }
    });
    const f = box(g, floor, 0, -0.04, 0, R.w, 0.04, R.d); f.castShadow = false; f.name = 'floor';
    const walls = [0, 1, 2, 3].map(w => {
      const W = new T.Group(), len = w % 2 ? R.d : R.w, dark = d.wall === 'navy' ? '#2a466a' : '#ffffff';
      // the wall in stretches, with holes for windows and the door
      const holes = R.win.filter(x => x[0] === w).map(x => [x[1] + 0.15, x[1] + x[2] - 0.15, 0.95, 2.1]); if (w === 2) holes.push([R.door + 0.2, R.door + 1.8, 0, 2.1]);
      holes.sort((a, b) => a[0] - b[0]); let at = 0; const piece = (a, b, y, h) => { if (b - a > 0.01 && h > 0.01) box(W, wc.col, (a + b) / 2 - len / 2, y, -0.08, b - a, h, 0.16); };
      holes.forEach(h => { piece(at, h[0], 0, H); piece(h[0], h[1], 0, h[2]); piece(h[0], h[1], h[3], H - h[3]); at = h[1];
        if (h[2]) { box(W, '#bfe6ff', (h[0] + h[1]) / 2 - len / 2, h[2], -0.08, h[1] - h[0], h[3] - h[2], 0.03, { transparent: true, opacity: 0.35 }); box(W, '#fff', (h[0] + h[1]) / 2 - len / 2, h[2] - 0.05, -0.06, h[1] - h[0] + 0.1, 0.06, 0.26); for (let x = h[0]; x <= h[1] + 0.01; x += (h[1] - h[0]) / Math.max(1, Math.round((h[1] - h[0]) / 1.3))) box(W, '#fff', x - len / 2, h[2], -0.08, 0.05, h[3] - h[2], 0.08); }
        else [[h[0], 1], [h[1], -1]].forEach(([x, s]) => { const p = box(W, '#8fd3ff', x + s * 0.12 - len / 2, 0, -0.5, 0.06, 2.05, 0.8, { transparent: true, opacity: 0.45 }); p.castShadow = false; }); });
      piece(at, len, 0, H); box(W, dark, 0, 0, 0.01, len, 0.12, 0.03).castShadow = false; if (w === 2) box(W, dark, R.door + 1 - len / 2, 0, 0.012, 1.6, 0.121, 0.032).visible = false;
      box(W, '#9b8f80', 0, H, -0.08, len + 0.16, 0.06, 0.2);
      const [x, z, a] = wallPose(R, w, 0, len); W.position.set(x, 0, z); W.rotation.y = a; W.userData.out = [Math.sin(a) * -1, Math.cos(a) * -1];
      // along the wall, the numbering of the tiles must match the room, whichever way the wall faces
      if (w === 2 || w === 3) W.scale.x = -1;
      g.add(W); return W;
    });
    const live = [], items = []; let seat = d.put.some(p => p[0] === 'counter') ? 1 : 0;   // someone is always at the counter
    d.put.forEach((p, k) => {
      const i = IT.office.item(p[0]); if (!i) return; let m;
      if (IT.office.kind(i) === 'wall') { m = build(p[0]); const [x, z, a] = wallPose(R, p[2], p[1], i.w); m.position.set(x, 0, z); m.rotation.y = a; const w = walls[p[2]]; w.userData.hung = (w.userData.hung || []).concat(m); }
      else { const works = ['desk', 'boss', 'counter'].includes(p[0]), a = IT.office.area(p); m = build(p[0], works ? { p: p[0] === 'counter' || seat < staff, i: k } : null); if (works && p[0] !== 'counter') seat++;
        m.position.set(a.x + a.w / 2 - R.w / 2, 0, a.z + a.d / 2 - R.d / 2); m.rotation.y = p[3] * Math.PI / 2; }
      m.userData.k = k; m.traverse(c => { c.userData.k = k; }); g.add(m); items[k] = m; if (m.userData.head || m.userData.spin || m.userData.swim) live.push(m);
    });
    g.userData = { walls, items, live, R, size: Math.hypot(R.w, R.d) }; return g;
  }

  // ---- the building from outside, on its street ----
  function outside(stage, up, name) {
    const g = new T.Group(), win = (x, y, z, w, h, lit) => box(g, lit ? '#fff0b0' : '#8cc6ea', x, y, z, w, h, 0.05, lit ? { emissive: '#7a6420' } : { emissive: '#12303f' });
    box(g, '#8fc77a', 0, -0.3, 0, 26, 0.3, 20).castShadow = false; box(g, '#59626e', 0, -0.02, 6.6, 26, 0.05, 3.6).castShadow = false; for (let i = -6; i < 7; i++) box(g, '#fff', i * 2, 0.03, 6.6, 1, 0.01, 0.12); box(g, '#cfd4da', 0, 0, 4.1, 26, 0.1, 1.4).castShadow = false;
    const tree = (x, z, s) => { const t = new T.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); g.add(t); cyl(t, '#7d5a38', 0, 0, 0, 0.13, 1.7); for (let i = 0; i < 9; i++) leaf(t, i % 2 ? '#2f9a55' : '#48b36a', 0, 1.7, 0, 0.5, i * 0.7, i % 2 ? 0.25 : -0.2, 0.62); };
    const car = (x, z, c, a) => { const t = new T.Group(); t.position.set(x, 0.05, z); t.rotation.y = a || 0; g.add(t); box(t, c, 0, 0.2, 0, 1.9, 0.42, 0.9); box(t, '#dff1ff', -0.1, 0.6, 0, 1, 0.36, 0.8); box(t, c, -0.1, 0.95, 0, 0.95, 0.05, 0.82); [[-0.6, 0.42], [0.6, 0.42], [-0.6, -0.42], [0.6, -0.42]].forEach(([a0, b]) => { const w = cyl(t, INK, a0, 0.02, b, 0.2, 0.14); w.rotation.x = Math.PI / 2; w.position.y = 0.2; }); };
    const sign = (y, z, w) => { box(g, '#1f5fa8', 0, y, z, w, 0.72, 0.12); face(g, tex('sign' + name, 512, 64, (c, W, h) => { c.fillStyle = '#1f5fa8'; c.fillRect(0, 0, W, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = 44; do { c.font = '800 ' + s + 'px Arial, sans-serif'; s -= 2; } while (c.measureText(name).width > W - 24 && s > 12); c.fillText(name, W / 2, h / 2 + 2); }), 0, y + 0.36, z + 0.07, w - 0.1, 0.62); };
    const shop = (x, c, r, a) => { box(g, c, x, 0, 0, 4, 3.4, 5); box(g, r, x, 3.4, 0, 4.3, 0.5, 5.3); box(g, a, x, 1.6, 2.7, 3.8, 0.12, 1); box(g, '#5a4636', x, 0, 2.52, 3, 1.5, 0.05); [-1, 1].forEach(s => win(x + s, 2.2, 2.53, 0.9, 0.8)); };
    const door = (z, w) => { box(g, '#3b4658', 0, 0.1, z, w + 0.2, 1.7, 0.05); box(g, '#bfe6ff', 0, 0.1, z + 0.03, w, 1.6, 0.05); box(g, '#3b4658', 0, 0.1, z + 0.06, 0.05, 1.6, 0.04); };
    const people = n => { for (let i = 0; i < n; i++) { const p = person({ i: i * 3 + 1 }); p.scale.setScalar(1.1); p.position.set(-6 + i * (12 / Math.max(1, n - 1)) + (i % 2) * 0.4, 0.1, 4 + (i % 3) * 0.25); p.rotation.y = (i % 2 ? 1 : -1) * 1.2; g.add(p); } };
    if (stage < 3) { shop(-6.6, '#ffe9b8', '#b8573a', '#d43c32'); shop(6.6, '#c7e6d0', '#b8573a', '#2b7f5f'); } else { [[-8.5, 5], [8.5, 6.5], [-9.5, 3.6], [9.8, 4]].forEach(([x, h], i) => { box(g, ['#a9bccb', '#b9c9d5'][i % 2], x, 0, i < 2 ? -3 : 1, 3, h, 3); for (let y = 0.7; y < h - 0.5; y += 0.8) box(g, '#e7f3fa', x, y, (i < 2 ? -3 : 1) + 1.52, 2.4, 0.32, 0.03); }); }
    if (stage === 0) {
      box(g, '#ffd98a', 0, 0, 0, 5.4, 4.4, 5); for (let i = 0; i < 2; i++) { const r = box(g, i ? '#d9542b' : '#c2461f', 0, 4.6, i ? 1.35 : -1.35, 5.9, 0.18, 3.1); r.rotation.x = i ? 0.42 : -0.42; r.position.y = 4.95; } box(g, '#ffd98a', 0, 4.4, 0, 5.4, 0.6, 2.2);
      sign(2.05, 2.58, 5); door(2.52, 1.4); [-1.8, 1.8].forEach((x, i) => win(x, 0.5, 2.53, 1.3, 1.1, i)); [-1.7, 0, 1.7].forEach((x, i) => { win(x, 3, 2.53, 1, 1.05, i === 1); box(g, '#2f8f83', x - 0.65, 2.95, 2.55, 0.25, 1.15, 0.06); box(g, '#2f8f83', x + 0.65, 2.95, 2.55, 0.25, 1.15, 0.06); }); people(3); tree(-3.6, 3.4, 0.9); car(4, 6, '#e2574c');
    } else if (stage === 1) {
      box(g, '#f2f4f7', 0, 0, 0, 7, 6.4, 5.4); box(g, '#8a96a3', 0, 6.4, 0, 7.4, 0.3, 5.8); for (let f = 0; f < 3; f++) for (let i = 0; i < 4; i++) win(-2.4 + i * 1.6, 0.6 + (f ? f * 2 : 0), 2.73, 1.25, f ? 1.2 : 1.1, f === 1); for (let i = 0; i < 4; i++) box(g, '#1f5fa8', -2.4 + i * 1.6, 3.95, 2.8, 1.35, 0.08, 0.3);
      door(2.76, 1.3); sign(1.95, 2.78, 5.6); people(4); tree(-4.2, 3.6, 1); tree(4.2, 3.6, 0.9); car(-4, 6, '#f2c200'); car(5, 7.3, '#4a78c2', Math.PI);
    } else if (stage === 2) {
      box(g, '#cfe3f7', 0, 0, 0, 8.4, 8.4, 5.8); box(g, '#1f5fa8', 0, 8.4, 0, 8.8, 0.35, 6.2); [-4.3, 4.3].forEach(x => box(g, '#a9c6e2', x, 0, 0, 0.5, 8.6, 6)); for (let f = 0; f < 4; f++) for (let i = 0; i < 5; i++) if (f || Math.abs(i - 2) > 0) win(-2.9 + i * 1.45, 0.7 + f * 2, 2.93, 1.15, 1.2, (f * 5 + i * 3) % 4 === 1);
      door(2.96, 1.7); sign(2.0, 3, 6.4); box(g, '#1f5fa8', 0, 1.9, 3.5, 3, 0.12, 1.3); people(5); tree(-5, 3.6, 1.1); tree(5, 3.6, 1.1); car(-5, 6, '#e2574c'); car(2, 6, '#fff'); car(6, 7.3, '#3f9b57', Math.PI);
    } else {
      const L = stage === 4, h = L ? 17 : 13, w = L ? 6.6 : 6.4;
      box(g, L ? '#28477a' : '#5b8fc7', 0, 0, 0, w, h, 5.6); box(g, '#e8edf3', 0, 0, 0, w + 1.6, 2.2, 6.4); for (let f = 1; f < h / 1.3 - 0.5; f++) { [[0, 2.83, w - 0.5, 0.04, 0], [w / 2 + 0.02, 0, 0.04, 5, 1], [-w / 2 - 0.02, 0, 0.04, 5, 2], [0, -2.83, w - 0.5, 0.04, 3]].forEach(([x, z, a, b, s]) => box(g, (f * 3 + s) % 5 === 1 ? '#ffeeb0' : L ? '#7fc4ee' : '#bfe2f7', x, 1.3 + f * 1.3, z, a, 0.8, b, { emissive: (f * 3 + s) % 5 === 1 ? '#6a5418' : '#10283a' })); }
      door(3.23, 2); sign(2.25, 3.28, 6.6); if (L) { cyl(g, '#ffd35a', 0, h, 0, 2.2, 1.2, null, 0.7); cone(g, '#ffd35a', 0, h + 1.2, 0, 1.5, 2.6); cyl(g, '#e8edf3', 0, h + 3.4, 0, 0.06, 1.6); [-1, 1].forEach(s => box(g, '#ffd35a', s * w / 2, 0, 2.8, 0.22, h, 0.22)); } else box(g, '#28477a', 0, h, 0, w + 0.4, 0.4, 6);
      people(6); [-6, -4.8, 4.8, 6].forEach(x => tree(x, 3.5, 1.1)); car(-6, 6, '#e2574c'); car(0, 6, '#fff'); car(5, 6, '#f2c200'); car(-2, 7.3, '#3f9b57', Math.PI); car(7, 7.3, '#22314f', Math.PI);
    }
    // office upgrades you can see from the street
    const top = [4.4, 6.7, 8.75, 13.4, 17][stage];
    if (up >= 3 && stage < 4) { cyl(g, '#e8edf3', 2.6, top, 0, 0.05, 1.8); box(g, '#e2231a', 3.05, top + 1.2, 0, 0.85, 0.5, 0.04); }
    if (up >= 10) { [-2.2, 2.2].forEach(x => { const c = cyl(g, '#e8edf3', x, stage === 4 ? h4(stage) : top, -1.6, 0.6, 0.18, null, 1.4); c.rotation.x = 0.7; }); }
    if (up >= 20) for (let i = 0; i < 7; i++) ball(g, i % 2 ? '#e25fb0' : '#ffd35a', -3.6 + i * 1.2, 0.25, 3.45, 0.24);
    if (up >= 24) { box(g, '#35588f', -4.9, 0, -4.6, 4.4, 13, 4); for (let f = 1; f < 9; f++) box(g, '#9fd3f3', -4.9, 0.8 + f * 1.3, -2.58, 3.8, 0.8, 0.04); if (up >= 22) { cyl(g, '#59626e', -4.9, 13, -4.6, 1.7, 0.12); face(g, tex('H', 64, 64, (c) => { c.fillStyle = '#59626e'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#ffd35a'; c.font = '800 54px Arial'; c.textAlign = 'center'; c.fillText('H', 32, 52); }), -4.9, 13.13, -4.6, 1.7, 1.7).rotation.x = -Math.PI / 2; } }
    g.userData = { live: [], walls: [], items: [], size: [15, 17, 19, 25, 30][stage], mid: [2.2, 3, 4, 6, 8][stage] }; return g;
  }
  const h4 = () => 17;

  // ---- the stage: one canvas for the whole game, moved from screen to screen ----
  const V = {
    ready: false, canvas: null, r: null, scene: null, cam: null, model: null, a: 0.7, e: 0.85, zoom: 1, sel: -1, raf: 0, dirty: false, mode: 'in', on: {}, thumbs: {},
    async init() {
      if (this.ready) return true;
      if (!(await load())) return false;
      if (this.ready) return true;
      const c = this.canvas = document.createElement('canvas'); c.className = 'o3-canvas'; c.tabIndex = 0;
      try { this.r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); } catch (e) { return false; }
      this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFSoftShadowMap;
      this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(32, 1, 0.5, 200);
      this.lights(this.scene, 2048); this.pointer(); this.ready = true;
      new ResizeObserver(() => this.draw()).observe(c);
      return true;
    },
    lights(sc, size) {
      sc.add(new T.HemisphereLight('#ffffff', '#c9b9a6', 2.1)); const s = new T.DirectionalLight('#fff3dc', 2.3); s.position.set(9, 16, 11); s.castShadow = true; s.shadow.mapSize.set(size, size); const c = s.shadow.camera; c.left = c.bottom = -17; c.right = c.top = 17; c.far = 60; s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; sc.add(s); sc.add(s.target); return s;
    },
    // show: the room { d, staff } or the building { stage, up, name }
    show(what, keep) {
      if (this.model) { this.scene.remove(this.model); }
      this.mode = what.d ? 'in' : 'out'; this.model = what.d ? inside(what.d, what.staff) : outside(what.stage, what.up, what.name); this.scene.add(this.model);
      if (!keep) { this.a = what.d ? 0.62 : 0.45; this.e = what.d ? 0.82 : 0.34; this.zoom = 1; this.sel = -1; } this.mark(); this.draw();
    },
    mark() {
      if (this.box) { this.scene.remove(this.box); this.box = null; }
      const m = this.model && this.model.userData.items[this.sel]; if (!m) return;
      this.box = new T.BoxHelper(m, '#ff7a00'); this.box.material.depthTest = false; this.box.material.linewidth = 2; this.scene.add(this.box);
    },
    place() {
      const u = this.model.userData, cv = this.canvas, w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false;
      if (this.w !== w || this.h !== h) { this.w = w; this.h = h; this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); this.r.setSize(w, h, false); }
      this.cam.aspect = w / h; const fit = Math.max(1, 1.45 / this.cam.aspect), R = u.size * (this.mode === 'in' ? 1.7 : 1.75) * fit / this.zoom, y = this.mode === 'in' ? 0.1 : u.mid;
      this.cam.position.set(Math.sin(this.a) * Math.cos(this.e) * R, y + Math.sin(this.e) * R, Math.cos(this.a) * Math.cos(this.e) * R); this.cam.lookAt(0, y, 0); this.cam.updateProjectionMatrix();
      u.walls.forEach(W => { const o = W.userData.out, seen = Math.sin(this.a) * o[0] + Math.cos(this.a) * o[1] < 0.12; W.visible = seen; (W.userData.hung || []).forEach(m => { m.visible = seen; }); });
      return true;
    },
    frame(t) {
      this.raf = 0; if (!this.model || !this.canvas.isConnected) return;
      const move = !document.body.classList.contains('still') && !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden, u = this.model.userData;
      if (this.drag || this.dirty || !this.last || t - this.last > 40) {
        this.last = t; if (move) u.live.forEach((m, i) => { const d = m.userData, s = t / 1000 + i * 1.7; if (d.head) { d.head.rotation.x = Math.sin(s * 1.1) * 0.12 + 0.1; d.head.rotation.y = Math.sin(s * 0.5) * 0.35; } if (d.spin) d.spin.rotation.z = -s * 7; if (d.swim) d.swim.position.x = Math.sin(s * 0.7) * 0.22; });
        if (this.place()) { this.dirty = false; this.r.render(this.scene, this.cam); }
      }
      if (move && u.live.length) this.raf = requestAnimationFrame(x => this.frame(x)); else if (this.dirty && this.canvas.clientWidth) this.raf = requestAnimationFrame(x => this.frame(x));
    },
    draw() { this.dirty = true; if (!this.raf && this.model) this.raf = requestAnimationFrame(t => this.frame(t)); },
    turn(d) { this.a += d; this.draw(); },
    near(k) { this.zoom = Math.max(0.7, Math.min(3, this.zoom * k)); this.draw(); },
    tilt(d) { this.e = Math.max(0.12, Math.min(1.35, this.e + d)); this.draw(); },
    select(k) { this.sel = k; this.mark(); this.draw(); },
    // which way is "right" on the screen, in tiles
    way(dx, dz) { const q = ((Math.round(this.a / (Math.PI / 2)) % 4) + 4) % 4; for (let i = 0; i < q; i++) [dx, dz] = [dz, -dx]; return [dx, dz]; },
    hitAt(e, floor) {
      const b = this.canvas.getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam);
      if (floor) { const p = new T.Vector3(); return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), p) ? p : null; }
      const h = ray.intersectObjects(this.model.userData.items.filter(m => m && m.visible), true)[0]; return h ? h.object.userData.k : -1;
    },
    pointer() {
      const c = this.canvas, P = new Map(); let moved = 0, pinch = 0, grab = null;
      c.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; grab = null; c.setPointerCapture(e.pointerId); this.drag = true;
        if (P.size === 1 && this.mode === 'in' && this.sel >= 0 && this.on.edit && this.on.edit() && this.hitAt(e) === this.sel) { const p = this.hitAt(e, true); grab = p && { x: p.x, z: p.z }; } });
      c.addEventListener('pointermove', e => {
        const o = P.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; P.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
        if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.near(d / pinch); pinch = d; return; }
        if (grab) { const p = this.hitAt(e, true); if (p) { const mx = Math.round(p.x - grab.x), mz = Math.round(p.z - grab.z); if ((mx || mz) && this.on.nudge && this.on.nudge(mx, mz)) { grab.x += mx; grab.z += mz; } } return; }
        this.a -= dx * 0.008; this.e = Math.max(0.12, Math.min(1.35, this.e + dy * 0.006)); this.draw();
      });
      const up = e => { if (!P.delete(e.pointerId)) return; pinch = 0; this.drag = P.size > 0; if (!P.size && moved < 7 && e.type === 'pointerup' && this.mode === 'in' && this.on.pick) this.on.pick(this.hitAt(e)); grab = null; };
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      c.addEventListener('wheel', e => { if (!e.ctrlKey && document.activeElement !== c) return; e.preventDefault(); this.near(e.deltaY < 0 ? 1.1 : 0.91); }, { passive: false });
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); c.addEventListener('webglcontextrestored', () => { this.lost = false; this.draw(); });
    },
    // small pictures for the shop, drawn once by a second, short-lived canvas
    pictures(ids, done) {
      const todo = ids.filter(id => !this.thumbs[id]); if (!todo.length || !T) return;
      const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(176, 132, false); const sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 176 / 132, 0.1, 50); this.lights(sc, 256).castShadow = false;
      const step = () => {
        const id = todo.shift(); if (!id) { r.dispose(); r.forceContextLoss(); return; }
        const m = build(id, null); sc.add(m); const b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()), wall = IT.office.kind(IT.office.item(id)) === 'wall', R = Math.max(s.y * 1.1, s.x * 0.95, s.z) * 2.35 + 0.5;
        cam.position.set(c.x + R * (wall ? 0.25 : 0.52), c.y + R * (wall ? 0.12 : 0.5), c.z + R * 0.85); cam.lookAt(c); r.render(sc, cam); this.thumbs[id] = r.domElement.toDataURL('image/png'); sc.remove(m); done(id, this.thumbs[id]); setTimeout(step, 0);
      }; step();
    }
  };
  IT.ui.office3d = V;
})(globalThis.IT = globalThis.IT || {});
