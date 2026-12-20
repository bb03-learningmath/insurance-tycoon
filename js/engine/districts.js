/* =====================================================================
   DISTRICTS - the 10 districts of Johor (iteration 13)
   Analogy: a chain of shops. Your first shops are in Johor Bahru and
   Kulai. Opening a branch in another town brings new customers, but
   each town has its own weather: a flood in Segamat hurts every shop
   you have there. Spread out, and one flood can't sink you; pile into
   the cheap, flood-prone towns, and it can.

   To stay fast the engine does NOT split every renewal group by
   district. Each product keeps one small "district share" table:
   what share of its customers live in each district. New customers
   join in proportion to the open districts' market size; customers who
   leave are taken evenly from everywhere.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, R = () => IT.rng;

  function list() { return C().districts; }
  let byKey = null;
  function get(key) {
    if (!byKey || byKey.src !== C().districts) { byKey = { src: C().districts, map: {} }; C().districts.forEach(x => { byKey.map[x.key] = x; }); }
    const d = byKey.map[key];
    if (!d) throw new Error('Unknown district: ' + key);
    return d;
  }
  function startKeys() { return list().filter(d => d.open).map(d => d.key); }

  function isOpen(state, key) {
    const d = state.districts && state.districts[key];
    return !!(d && d.open);
  }
  function openKeys(state) { return list().filter(d => isOpen(state, d.key)).map(d => d.key); }

  // Market weight of a district for one product (how many new customers it can bring)
  function weight(prod, d) {
    const w = prod.where ? (prod.where[d.key] || 0) : d.pop;
    return w * (d.rivalsAvoid || 1);
  }
  // Johor Bahru + Kulai together count as 1, so a game with only those two plays as before.
  // Products tied to districts (with a "where" table) count each district's weight as it is.
  function norm(prod) {
    if (prod.where) return 1;
    const b = list().filter(d => d.open).reduce((a, d) => a + weight(prod, d), 0);
    return b > 0 ? b : 1;
  }
  // A product tied to districts (e.g. fishing boats) is sold only where one of them is open
  function canSell(state, key) {
    const prod = IT.products.get(key);
    if (prod.needs) return prod.needs.some(k => isOpen(state, k));
    if (!prod.where) return true;
    return list().some(d => isOpen(state, d.key) && weight(prod, d) > 0);
  }
  // "Kluang, Kota Tinggi or Segamat"
  function needsText(prod) {
    const n = (prod.needs || []).map(k => get(k).name);
    return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' or ' + n[n.length - 1];
  }

  // How many new customers the open districts bring, compared with JB + Kulai alone
  function reach(state, key) {
    const prod = IT.products.get(key);
    let w = 0;
    for (const d of list()) if (isOpen(state, d.key)) w += weight(prod, d);
    return w / norm(prod);
  }

  // Where new customers of a product come from right now (shares adding up to 1)
  function newMix(state, key) {
    const prod = IT.products.get(key), out = {};
    let tot = 0;
    for (const d of list()) if (isOpen(state, d.key)) { const w = weight(prod, d); if (w > 0) { out[d.key] = w; tot += w; } }
    if (!tot) return { jb: 1 };
    Object.keys(out).forEach(k => { out[k] /= tot; });
    return out;
  }

  // The district share table of a product (old saves and new products get today's mix)
  function shares(state, key) {
    const pr = state.products[key];
    if (!pr.dist || !Object.keys(pr.dist).length) pr.dist = newMix(state, key);
    return pr.dist;
  }

  // After a month of customers joining and leaving, update the share table
  function mixIn(state, key, stayed, joined) {
    const pr = state.products[key];
    const old = shares(state, key), add = newMix(state, key), total = stayed + joined;
    if (total <= 0) { pr.dist = add; return; }
    const out = {};
    Object.keys(old).forEach(k => { out[k] = old[k] * stayed / total; });
    Object.keys(add).forEach(k => { out[k] = (out[k] || 0) + add[k] * joined / total; });
    // drop dust so saves stay small
    Object.keys(out).forEach(k => { if (out[k] < 1e-6) delete out[k]; });
    pr.dist = out;
  }

  // Speed: everything worked out from one share table is kept until the table changes
  // (mixIn makes a new table each month). Nothing here is saved or random.
  const memo = new WeakMap();
  function info(sh) {
    let m = memo.get(sh);
    if (m) return m;
    const keys = Object.keys(sh);
    let r = 0, rm = 0, tot = 0;
    const wRisk = keys.map(k => { const d = get(k); r += sh[k] * d.risk; rm += sh[k] * d.risk * d.monsoon; tot += sh[k]; return sh[k] * d.risk; });
    m = { keys, wRisk, risk: tot > 0 ? r / tot : 1, riskMonsoon: tot > 0 ? rm / tot : 1, flood: {} };
    memo.set(sh, m);
    return m;
  }

  // Everyday claims: country roads are quieter; the east coast has a stronger monsoon
  function claimFactor(state, key, month) {
    const m = info(shares(state, key));
    return C().seasons.monsoonMonths.includes(month) ? m.riskMonsoon : m.risk;
  }
  // The same without the season (used by the actuary's estimate)
  function riskFactor(state, key) { return info(shares(state, key)).risk; }

  // A monsoon flood: which districts does it reach? At least one.
  function drawFloodHits(state) {
    const hit = [];
    list().forEach(d => { if (R().next(state) < d.floodHit) hit.push(d.key); });
    if (!hit.length) hit.push(list()[R().weighted(state, list().map(d => d.floodHit))].key);
    return hit;
  }

  // How hard a flood hits one product's customers: their share in each flooded district
  // times that district's flood depth. Floods from old saves (no district list) count as 1.
  function floodExposure(state, key, ev) {
    if (!ev || !ev.hit) return 1;
    const sh = shares(state, key);
    let x = 0;
    for (const k of ev.hit) if (sh[k]) x += sh[k] * get(k).floodDepth;
    return x;
  }

  // Where one claim happens: a district, then (inside greater JB) one of the map's areas
  let areaTable = null;   // map areas grouped by district (from the config, worked out once)
  function areasOf(dk) {
    if (!areaTable) {
      areaTable = {};
      C().areas.forEach((a, i) => {
        const t = areaTable[a.district || 'jb'] || (areaTable[a.district || 'jb'] = { idx: [], w: [], wf: [] });
        t.idx.push(i); t.w.push(a.weight); t.wf.push(a.weight * a.flood * a.flood);
      });
    }
    return areaTable[dk];
  }
  function pickPlace(state, key, flood, ev) {
    const m = info(shares(state, key)), keys = m.keys;
    let dk = keys[0] || 'jb';
    if (keys.length > 1) {
      let w = m.wRisk;
      if (flood && ev && ev.hit) {
        w = m.flood[ev.uid] || (m.flood[ev.uid] = keys.map(k => ev.hit.includes(k) ? shares(state, key)[k] * get(k).floodDepth : 0));
      }
      if (w.some(x => x > 0)) dk = keys[R().weighted(state, w)];
    }
    const t = areasOf(dk);
    if (!t) return { d: dk, loc: -1 };
    return { d: dk, loc: t.idx[R().weighted(state, flood ? t.wf : t.w)] };
  }

  // A place inside one given district (used by events that strike one spot, and linked claims)
  function placeIn(state, dk, flood) {
    const t = areasOf(dk);
    if (!t) return { d: dk, loc: -1 };
    return { d: dk, loc: t.idx[R().weighted(state, flood ? t.wf : t.w)] };
  }

  // The district of a claim (old claims have only an area)
  function ofClaim(c) {
    if (c.d) return c.d;
    const a = C().areas[c.loc];
    return a ? (a.district || 'jb') : 'jb';
  }

  // ---- permits: each permit level gives one permit; using one opens a district ----
  function permits(state) {
    const total = C().districtPermitLevels.filter(l => l <= state.level).length;
    const used = list().filter(d => !d.open && isOpen(state, d.key)).length;
    return { total, used, free: Math.max(0, total - used) };
  }
  function earliest(key) { return (C().districtEarliest || {})[key] || 1; }
  // The level at which the next permit arrives (null when there are no more)
  function nextPermitLevel(state) {
    const l = C().districtPermitLevels.find(x => x > state.level);
    return l == null ? null : l;
  }

  function extraCapital(state) {
    return list().reduce((a, d) => a + (!d.open && isOpen(state, d.key) ? d.capitalAdd : 0), 0);
  }
  function rent(state) {
    return list().reduce((a, d) => a + (!d.open && isOpen(state, d.key) ? d.rent : 0), 0);
  }

  function canOpen(state, key) {
    const d = get(key), reasons = [];
    if (isOpen(state, key)) return { ok: false, reasons: ['Already open'] };
    const pm = permits(state);
    if (pm.free < 1) {
      const nx = nextPermitLevel(state);
      reasons.push(nx ? 'Needs a district permit (next one at level ' + nx + ')' : 'No district permits left');
    }
    if (state.level < earliest(key)) reasons.push(((C().districtEarliestWhy || {})[key] || 'Not open') + ' before level ' + earliest(key));
    if (state.cash < d.fee) reasons.push('Not enough cash for the office fee');
    const capAfter = IT.reserves.capital(state) - d.fee;
    if (capAfter < d.minCapital) reasons.push('Capital after paying the fee must be at least ' + IT.reports.rm(d.minCapital));
    const lvl = IT.reserves.solvencyLevel(IT.reserves.solvencyRatio(state));
    if (lvl === 'breach') reasons.push('Regulator blocks expansion while you are below 100% solvency');
    return { ok: reasons.length === 0, reasons };
  }

  function open(state, key, force) {
    const chk = canOpen(state, key);
    if (!force && !chk.ok) return chk;
    const d = get(key);
    if (!force) { state.cash -= d.fee; state.finance.oneOffThisMonth += d.fee; }
    state.districts[key] = { open: true, at: state.t };
    state.inbox.push({ t: state.t, kind: 'unlock', district: key, title: 'Branch office opens in ' + d.name, tip: 'district' });
    IT.events.addNews(state, state.meta.companyName + ' opens a branch office in ' + d.name, 'season');
    IT.reserves.recompute(state);
    return { ok: true, reasons: [] };
  }

  // A fresh district table (new games and old saves)
  function initState(state) {
    state.districts = {};
    startKeys().forEach(k => { state.districts[k] = { open: true, at: 0 }; });
    Object.keys(state.products).forEach(k => { state.products[k].dist = newMix(state, k); });
  }

  // Customers of one product in each district (rounded), for the map and reports
  function customersByDistrict(state, key) {
    const n = IT.products.productPolicies(state, key), sh = shares(state, key), out = {};
    Object.keys(sh).forEach(k => { out[k] = n * sh[k]; });
    return out;
  }

  IT.districts = { list, get, startKeys, isOpen, openKeys, weight, reach, newMix, shares, mixIn, claimFactor, riskFactor,
    drawFloodHits, floodExposure, pickPlace, placeIn, ofClaim, permits, earliest, nextPermitLevel, extraCapital, rent, canOpen, open,
    initState, canSell, needsText, customersByDistrict };
})(globalThis.IT = globalThis.IT || {});
