/* =====================================================================
   OFFICE - your own office, to look at and to decorate (iterations 47-48)
   Analogy: a doll's house next to the shop. The shop pays for a new
   house when the company grows; the furniture money comes in coins that
   you earn by playing well, and coins buy nothing else.
   Nothing here reads or changes cash, prices, claims or chance.
     state.deco = { coins, stage, up, wall, floor, looks[], done[], put[], box[] }
       put: [item, x, z, turn, mine]   (wall things: [item, along, wall, 0, mine])
       box: [item, mine]               mine = 1: you bought it, 0: the company did
   ===================================================================== */
(function (IT) {
  'use strict';
  const O = () => IT.CONFIG.office;
  let map = null;
  const item = id => { if (!map) { map = {}; O().items.forEach(i => { map[i.id] = i; }); } return map[id]; };
  const kind = i => i.kind || 'floor';
  const room = s => O().rooms[Math.min(s, O().rooms.length - 1)];
  const stageOf = state => IT.ladder.officeStage(state).i;
  const layout = (s, up) => O().layouts[Math.min(s, O().layouts.length - 1)].filter(l => (l[4] || 0) <= up);

  // the tiles a thing covers
  function area(p) {
    const i = item(p[0]), odd = p[3] % 2;
    return { x: p[1], z: p[2], w: odd ? i.d : i.w, d: odd ? i.w : i.d };
  }
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.z < b.z + b.d && b.z < a.z + a.d;
  // may this thing stand here? skip = the place in the list to ignore (the thing itself, when it moves)
  function fits(put, s, p, skip) {
    const i = item(p[0]), R = room(s); if (!i || ![p[1], p[2], p[3]].every(Number.isInteger) || p[3] < 0 || p[3] > 3) return false;
    if (kind(i) === 'wall') {
      const len = p[2] % 2 ? R.d : R.w; if (p[2] < 0 || p[2] > 3 || p[1] < 0 || p[1] + i.w > len) return false;
      const over = (from, n) => p[1] < from + n && from < p[1] + i.w;
      if (R.win.some(w => w[0] === p[2] && over(w[1], w[2])) || (p[2] === 2 && over(R.door, 2))) return false;
      return !put.some((q, k) => k !== skip && kind(item(q[0])) === 'wall' && q[2] === p[2] && over(q[1], item(q[0]).w));
    }
    const a = area(p); if (a.x < 0 || a.z < 0 || a.x + a.w > R.w || a.z + a.d > R.d) return false;
    if (kind(i) === 'floor' && hit(a, { x: R.door, z: R.d - 1, w: 2, d: 1 })) return false;     // keep the doorway free
    return !put.some((q, k) => k !== skip && kind(item(q[0])) === kind(i) && hit(a, area(q)));
  }
  // the first free place, looking near (x, z) first
  function find(put, s, id, x, z) {
    const i = item(id), R = room(s), all = [];
    if (kind(i) === 'wall') { [0, 3, 1, 2].forEach((w, o) => { for (let a = 0; a < (w % 2 ? R.d : R.w); a++) all.push([o * 100 + a, [id, a, w, 0]]); }); }
    else for (let r = 0; r < 2; r++) for (let a = 0; a < R.w; a++) for (let b = 0; b < R.d; b++) all.push([Math.abs(a - x) + Math.abs(b - z) + r * 0.5, [id, a, b, r]]);
    const f = all.sort((p, q) => p[0] - q[0]).find(c => fits(put, s, c[1]));
    return f ? f[1] : null;
  }

  function furnish(d, s, up) {
    const bought = d.put.filter(p => p[4]);
    d.box = d.box.filter(b => b[1]); d.put = layout(s, up).map(l => [l[0], l[1], l[2], l[3], 0]);
    // your own things move along: to the same place if it is free, else nearby, else into the store room
    bought.forEach(p => { const same = p.slice(0, 4), to = fits(d.put, s, same) ? same : find(d.put, s, p[0], p[1], p[2]); if (to) d.put.push(to.concat(1)); else d.box.push([p[0], 1]); });
  }
  function ensure(state) {
    const c = O().coins;
    if (!state.deco) {
      const s = stageOf(state), R = room(s);
      state.deco = { coins: c.start + (state.level - 1) * c.level + s * c.stage, stage: s, up: state.office || 0, wall: R.wall, floor: R.floor, looks: [], done: [], put: [], box: [] };
      furnish(state.deco, s, state.office || 0);
    }
    return state.deco;
  }
  // call after a level: a new office, or new things in the old one. Returns the new stage, if any.
  function sync(state) {
    const d = ensure(state), s = stageOf(state), up = state.office || 0, was = d.stage;
    if (s !== was) {
      const R = room(was), N = room(s); d.stage = s; furnish(d, s, up);
      if (d.wall === R.wall) d.wall = N.wall; if (d.floor === R.floor) d.floor = N.floor;      // your own paint stays
      if (s > was) earn(state, (s - was) * O().coins.stage);
    } else if (up > d.up) layout(s, up).filter(l => (l[4] || 0) > d.up).forEach(l => {
      const at = [l[0], l[1], l[2], l[3]], to = fits(d.put, s, at) ? at : find(d.put, s, l[0], l[1], l[2]);
      if (to) d.put.push(to.concat(0)); else d.box.push([l[0], 0]);
    });
    d.up = up; return s > was ? s : null;
  }
  const earn = (state, n) => { ensure(state).coins += n; return n; };

  // ---- the shop ----
  const open = (state, i) => ensure(state).stage >= (i.stage || 0);
  function buy(state, id) {
    const d = ensure(state), i = item(id); if (!i || !open(state, i) || d.coins < i.price || d.put.length + d.box.length >= 150) return null;
    const R = room(d.stage), to = find(d.put, d.stage, id, Math.floor(R.w / 2), Math.floor(R.d / 2));
    d.coins -= i.price;
    if (to) { d.put.push(to.concat(1)); return { at: d.put.length - 1 }; }
    d.box.push([id, 1]); return { at: -1 };
  }
  function move(state, k, x, z, r) {
    const d = ensure(state), p = d.put[k]; if (!p) return false;
    const n = [p[0], x, z, r == null ? p[3] : r]; if (!fits(d.put, d.stage, n, k)) return false;
    d.put[k] = n.concat(p[4]); return true;
  }
  // turn on the spot; a long thing in a tight corner may shift by a tile
  function turn(state, k) {
    const p = ensure(state).put[k]; if (!p || kind(item(p[0])) === 'wall') return false;
    for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) for (const r of [1, 2]) if (r === 1 || (!a && !b)) { if (move(state, k, p[1] + a, p[2] + b, (p[3] + r) % 4)) return true; }
    return false;
  }
  function store(state, k) { const d = ensure(state), p = d.put[k]; if (!p) return false; d.put.splice(k, 1); d.box.push([p[0], p[4]]); return true; }
  function unbox(state, k) {
    const d = ensure(state), b = d.box[k]; if (!b) return null; const R = room(d.stage), to = find(d.put, d.stage, b[0], Math.floor(R.w / 2), Math.floor(R.d / 2));
    if (!to) return null; d.box.splice(k, 1); d.put.push(to.concat(b[1])); return { at: d.put.length - 1 };
  }
  // the shop takes back what you bought, for the full price
  function sell(state, k) { const d = ensure(state), p = d.put[k]; if (!p || !p[4]) return 0; d.put.splice(k, 1); d.coins += item(p[0]).price; return item(p[0]).price; }
  function paint(state, what, id) {
    const d = ensure(state), l = (what === 'wall' ? O().walls : O().floors).find(x => x.id === id); if (!l) return false;
    const key = what + ':' + id, mine = !l.price || d.looks.includes(key) || room(d.stage)[what] === id;
    if (!mine) { if (d.coins < l.price) return false; d.coins -= l.price; d.looks.push(key); }
    d[what] = id; return true;
  }

  // ---- side quests ----
  function count(d, what) {
    if (what === 'paint') return d.looks.length;
    const [c, v] = what.split(':'), ids = what.split('|');
    return d.put.filter(p => { const i = item(p[0]); return v ? (v === 'rug' ? kind(i) === 'rug' : i.cat === v) && c === 'cat' : ids.includes(p[0]); }).length;
  }
  const quests = state => { const d = ensure(state); return O().quests.map(q => { const need = q.need.map(n => ({ n: n[0], what: n[1], have: Math.min(n[0], count(d, n[1])) })); return Object.assign({}, q, { need, done: d.done.includes(q.id), ready: need.every(x => x.have >= x.n) }); }); };
  // hand out the coins of quests that are complete now
  function check(state) {
    const d = ensure(state), now = quests(state).filter(q => q.ready && !q.done);
    now.forEach(q => { d.done.push(q.id); d.coins += q.coins; }); return now;
  }
  // you walk in: is a wish already true, thanks to furniture the company brought?
  const visit = state => quests(state).some(q => q.ready && !q.done);
  IT.office = { visit, item, kind, room, layout, area, fits, find, ensure, sync, earn, open, buy, move, turn, store, unbox, sell, paint, quests, check };
})(globalThis.IT = globalThis.IT || {});
