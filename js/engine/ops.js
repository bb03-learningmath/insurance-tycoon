/* =====================================================================
   OPERATIONS - staff teams (iteration 22)
   Analogy: a restaurant. Claims handlers are the cooks: too few and the
   orders (claims) pile up and diners (customers) get angry. Underwriters
   and sales are the waiters taking new orders: too few and people walk
   out before they are served. IT is a better till and kitchen: everyone
   gets more done.
   Work is counted in "standard" units: a car claim or a car policy is 1,
   a factory fire claim or a factory policy is more.
   Auto-staff (on by default) hires and lets go for you.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products;
  const O = () => C().operations;
  const TEAMS = ['claims', 'sales'];

  function ensure(state) {
    if (!state.ops) {
      state.ops = { auto: true, teams: { claims: { n: 0, hires: [] }, sales: { n: 0, hires: [] } }, it: { level: 0, building: null },
        changed: {}, salesFactor: 1, demand: 0, severance: 0 };
      TEAMS.forEach(k => { state.ops.teams[k].n = target(state, k); });
    }
    return state.ops;
  }
  const team = (state, k) => ensure(state).teams[k];
  const def = k => O().teams[k];

  // ---- work per claim and per sale ----
  const workMemo = new Map();
  function claimWork(prod) {
    let w = workMemo.get(prod.key);
    if (w == null) { const W = O().work; w = Math.max(1, Math.min(W.claimMax, Math.round(prod.sev.mean / W.claimPer * 2) / 2)); workMemo.set(prod.key, w); }
    return w;
  }
  function saleWork(state, key, si) { const W = O().work; return Math.max(1, Math.min(W.saleMax, P().marketPrice(state, key, si) / W.salePer)); }

  // ---- productivity and capacity ----
  function itLevel(state) { return state.ops ? state.ops.it.level : 0; }
  function productivity(state, k) {
    let f = 1 + O().itGain * itLevel(state);
    if (k === 'claims') f *= IT.dilemmas.modifier(state, 'capacity', '*') * IT.ladder.capacityFactor(state);
    return f;
  }
  function perHead(state, k) { return def(k).perHead * productivity(state, k); }
  function capacity(state, k) { return Math.max(1, Math.round(team(state, k).n * perHead(state, k))); }

  // a normal month's claims work (the claims team is staffed for this, plus headroom)
  function expectedClaimWork(state) {
    let n = 0;
    for (const key of P().activeKeys(state)) {
      const prod = P().get(key), rf = IT.districts.riskFactor(state, key), w = claimWork(prod);
      state.products[key].segments.forEach((seg, si) => { n += P().policiesIn(seg) * prod.freq * prod.segments[si].risk * rf / 12 * w; });
    }
    return n;
  }
  // this month's sales work if every interested customer could be served
  function salesDemand(state) {
    const o = ensure(state), keep = o.salesFactor, month = state.t % 12, yearIndex = Math.floor(state.t / 12);
    o.salesFactor = 1;
    let d = 0;
    for (const key of P().activeKeys(state)) {
      const prod = P().get(key), ss = prod.salesSeasonal ? P().seasonFactor(prod, month, yearIndex) : 1;
      state.products[key].segments.forEach((seg, si) => { d += IT.market.newRate(state, key, si, seg.price) * ss * saleWork(state, key, si); });
    }
    o.salesFactor = keep;
    return d;
  }
  function need(state, k) { return k === 'claims' ? expectedClaimWork(state) : (state.ops && state.ops.demand) || salesDemand(state); }
  // the team size auto-staff aims for
  function target(state, k) { const t = def(k); return Math.max(t.min, Math.ceil(t.headroom * need(state, k) / perHead(state, k))); }
  function pending(state, k) { return team(state, k).hires.reduce((a, h) => a + h.n, 0); }

  // ---- money ----
  function wageIndex(state) { return Math.pow(1 + O().wageGrowth, state.t / 12); }
  function salary(state, k) { return def(k).salary * wageIndex(state); }
  function adminFactor(state) { return Math.pow(1 - O().itAdminSaving, itLevel(state)); }
  function itUpkeep(state) { const L = O().it; let s = 0; for (let i = 0; i < itLevel(state); i++) s += L[i].cost; return s * O().itUpkeep / 12; }
  function teamCost(state) { return TEAMS.reduce((a, k) => a + team(state, k).n * salary(state, k), 0); }
  // this month's operations cost (salaries, severance, IT upkeep); severance is counted once
  function monthCost(state) {
    const o = ensure(state), c = teamCost(state) + o.severance + itUpkeep(state);
    o.severance = 0;
    return c;
  }

  // ---- hiring and letting go ----
  function hire(state, k, n) { if (n > 0) team(state, k).hires.push({ n, at: state.t + def(k).hireMonths }); }
  function letGo(state, k, n) {
    const tm = team(state, k);
    // cancel hires that haven't started first (free), then let people go (a month's salary each)
    for (let i = tm.hires.length - 1; i >= 0 && n > 0; i--) { const c = Math.min(n, tm.hires[i].n); tm.hires[i].n -= c; n -= c; if (!tm.hires[i].n) tm.hires.splice(i, 1); }
    const out = Math.min(n, Math.max(0, tm.n - def(k).min));
    if (out > 0) { tm.n -= out; ensure(state).severance += out * salary(state, k) * O().severanceMonths; }
  }
  // set a team's size (current plus hires on the way)
  function setTeam(state, k, size) {
    if (!TEAMS.includes(k)) return false;
    size = Math.max(def(k).min, Math.round(size));
    const have = team(state, k).n + pending(state, k);
    if (size === have) return false;
    if (size > have) hire(state, k, size - have); else letGo(state, k, have - size);
    return true;
  }
  function setAuto(state, on) { const o = ensure(state); if (o.auto === !!on) return false; o.auto = !!on; return true; }

  function autoStaff(state) {
    const A = O().auto;
    TEAMS.forEach(k => {
      const tg = target(state, k), have = team(state, k).n + pending(state, k);
      if (have < tg) hire(state, k, tg - have);
      else if (have > Math.ceil(tg * A.fireAbove) + 1) letGo(state, k, have - Math.ceil(tg * A.fireTo));
    });
  }

  // ---- IT ----
  function nextIT(state) { const o = ensure(state); return o.it.building ? null : O().it[o.it.level] || null; }
  function buyIT(state) {
    const o = ensure(state), x = nextIT(state);
    if (!x || state.cash < x.cost) return false;
    state.cash -= x.cost; state.finance.oneOffThisMonth = (state.finance.oneOffThisMonth || 0) + x.cost;
    o.it.building = { level: o.it.level + 1, ready: state.t + x.months };
    return true;
  }

  // a stretched sales team lets more fraudsters in; a generous one catches more at the door
  function fraudMult(state) {
    const o = state.ops; if (!o || !o.demand) return 1;
    const F = O().fraudAtDoor, ratio = capacity(state, 'sales') / o.demand;
    return Math.max(F.min, Math.min(F.max, 1 + F.slope * (def('sales').headroom - ratio)));
  }

  // ---- start of each month (turn.js, before customers move) ----
  function beginMonth(state) {
    const o = ensure(state);
    // new staff start work
    TEAMS.forEach(k => { const tm = team(state, k); tm.hires = tm.hires.filter(h => { if (h.at <= state.t) { tm.n += h.n; return false; } return true; }); });
    // IT goes live
    if (o.it.building && o.it.building.ready <= state.t) {
      o.it.level = o.it.building.level; o.it.building = null;
      state.inbox.push({ t: state.t, kind: 'note', title: 'New system live: ' + O().it[o.it.level - 1].name, body: 'Both teams now get through about ' + Math.round(O().itGain * 100) + '% more work, and admin costs per customer are lower.' });
    }
    o.demand = salesDemand(state);
    if (o.auto) autoStaff(state);
    // more interested customers than the sales team can serve: the rest go elsewhere
    o.salesFactor = o.demand > 0 ? Math.min(1, capacity(state, 'sales') / o.demand) : 1;
  }

  IT.ops = { TEAMS, ensure, claimWork, saleWork, productivity, perHead, capacity, expectedClaimWork, salesDemand, target, pending, wageIndex, salary,
    adminFactor, itUpkeep, teamCost, monthCost, setTeam, setAuto, nextIT, buyIT, fraudMult, beginMonth, itLevel };
})(globalThis.IT = globalThis.IT || {});
