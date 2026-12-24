/* =====================================================================
   EVENTS - shocks and news
   Analogy: weather for the business. Most months are calm; sometimes a
   storm (flood, fraud ring, cost spike) makes claims jump for a while.
   An active event multiplies claim frequency/size for the products it
   touches until it ends.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products, R = () => IT.rng;

  function def(id) { return C().events.find(e => e.id === id); }

  function isRelevant(state, e) {
    if (!e.needs) return true;
    return e.needs.some(k => P().isUnlocked(state, k));
  }

  function start(state, id) {
    const e = def(id);
    if (!e) throw new Error('Unknown event ' + id);
    const ev = { uid: state.events.nextUid++, id, start: state.t, end: state.t + e.duration - 1, gross: 0, recovered: 0 };
    state.events.active.push(ev);
    if (e.flood && IT.districts) ev.hit = IT.districts.drawFloodHits(state);
    state.events.log.push(ev.hit ? { uid: ev.uid, id, t: state.t, hit: ev.hit } : { uid: ev.uid, id, t: state.t });
    if (state.events.log.length > 60) state.events.log.shift();
    addNews(state, e.headline, 'shock');
    if (ev.hit) addNews(state, 'Worst hit: ' + listNames(ev.hit.map(k => IT.districts.get(k).name)), 'shock');
    // Some events hit many customers in one place at once (e.g. a fire through a logistics park)
    if (e.cluster && P().isUnlocked(state, e.cluster.product)) {
      const c = e.cluster, n = P().productPolicies(state, c.product);
      const k = n > 0 ? Math.max(c.min, Math.round(n * c.share)) : 0;
      const prod = P().get(c.product), pr = state.products[c.product];
      for (let j = 0; j < k; j++) {
        const si = R().int(state, pr.segments.length);
        IT.claims.create(state, c.product, si, IT.claims.drawSeverity(state, prod) * c.sevMult * state.market[c.product].claimIndex,
          { eventUid: ev.uid, cause: e.cause, fraud: false, district: c.district });
      }
      ev.claims = k;
    }
    // A court ruling raises the cost of liability claims for good, including claims already open
    // (their reserves were set too low: "reserve deterioration")
    Object.keys(e.claimsJump || {}).forEach(k => {
      if (!P().isUnlocked(state, k)) return;
      const j = 1 + e.claimsJump[k];
      state.market[k].claimIndex *= j;
      state.claims.open.forEach(c => { if (c.p === k) { c.amt = Math.round(c.amt * j); c.rec = Math.round(c.rec * j); c.est = Math.round(c.est * j); } });
    });
    // Some events bring a single huge claim with them (e.g. site collapse)
    (e.bigClaims || []).forEach(b => {
      if (!P().isUnlocked(state, b.product)) return;
      const pr = state.products[b.product];
      const si = R().int(state, pr.segments.length);
      IT.claims.create(state, b.product, si, b.amount * state.market[b.product].claimIndex, { eventUid: ev.uid, cause: e.cause, fraud: false });
    });
    return ev;
  }

  // Roll for at most one new shock this month
  function roll(state) {
    const month = state.t % 12, started = [];
    if (state.t < (C().eventGraceMonths || 0)) return started;
    for (const e of C().events) {
      if (!isRelevant(state, e)) continue;
      if (state.events.active.some(a => a.id === e.id)) continue;
      // cooldown: e.g. at most one big flood per monsoon season
      const cd = e.cooldownMonths || 0;
      if (cd && state.events.log.some(l => l.id === e.id && state.t - l.t < cd)) continue;
      if (e.minMonth && state.t < e.minMonth) continue;
      let p = (e.months && e.months.includes(month)) ? (e.inSeasonProb || e.prob) : e.prob;
      if (e.flood) p *= climateFactor(state, 'prob');
      if (R().next(state) < p) { started.push(start(state, e.id)); break; }
    }
    return started;
  }

  // The economy: a slow boom-and-bust wave (1 = normal). Each game starts at a different point,
  // taken from its seed, so no random number is drawn.
  function economyIndex(state, t) {
    const e = C().economy; if (!e) return 1;
    const at = t == null ? state.t : t;
    return 1 + e.swing * Math.sin(2 * Math.PI * (at + (state.meta.seed % e.periodMonths)) / e.periodMonths);
  }

  // Climate trend: 1.0 in year 1, growing a little each year
  function climateFactor(state, kind) {
    const c = C().climate; if (!c) return 1;
    const g = kind === 'prob' ? c.floodProbGrowthPerYear : c.floodSevGrowthPerYear;
    return Math.pow(1 + g, state.t / 12);
  }

  // Some events also change how many new customers buy (e.g. nobody buys travel cover in a pandemic)
  function newBizFactor(state, key) {
    let f = 1;
    for (const a of state.events.active) {
      if (a.end < state.t) continue;
      const nb = def(a.id).newBiz; if (!nb) continue;
      f *= nb[key] != null ? nb[key] : (nb['*'] != null ? nb['*'] : 1);
    }
    return f;
  }

  // Combined effect of all active events on one product
  function effectFor(state, key) {
    const out = { freq: 1, sev: 1, fraudShare: 0, eventUid: 0, cause: null, flood: false };
    for (const a of state.events.active) {
      if (a.end < state.t) continue;
      const e = def(a.id), fx = e.effects[key];
      if (!fx) continue;
      // climate change makes floods worse: the extra claims grow each year
      const cf = e.flood ? climateFactor(state, 'sev') : 1;
      // a flood only hurts customers in the districts it reaches (deeper water, more claims)
      const x = e.flood && IT.districts ? IT.districts.floodExposure(state, key, a) : 1;
      if (x <= 0) continue;
      out.freq *= 1 + (fx.freq - 1) * cf * x; out.sev *= 1 + (fx.sev - 1) * cf * Math.min(1, x);
      out.fraudShare = Math.max(out.fraudShare, e.fraudShare || 0);
      if (!out.eventUid && e.cause) { out.eventUid = a.uid; out.cause = e.cause; out.flood = !!e.flood; }
    }
    return out;
  }

  function listNames(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  function expire(state) {
    state.events.active = state.events.active.filter(a => a.end > state.t);
  }

  function addNews(state, text, kind) {
    state.news.push({ t: state.t, text, kind: kind || 'flavour' });
    if (state.news.length > 40) state.news.shift();
  }

  function flavour(state) {
    if (R().next(state) < 0.6) addNews(state, R().pick(state, C().flavourNews), 'flavour');
    // seasonal hints
    const m = state.t % 12, yi = Math.floor(state.t / 12);
    if ((m + 1) % 12 === P().rayaMonth(Math.floor((state.t + 1) / 12))) addNews(state, 'Hari Raya next month: balik kampung traffic and travel expected to surge', 'season');
    if (m === 9) addNews(state, 'Meteorological department warns northeast monsoon season is near', 'season');
    // the economy turns: news at the top and bottom of the cycle
    const a = economyIndex(state, state.t - 1), b = economyIndex(state, state.t), c = economyIndex(state, state.t + 1);
    if (b >= a && b > c) addNews(state, 'Business groups say the economy has peaked: orders are slowing', 'flavour');
    if (b <= a && b < c) addNews(state, 'Factories in Johor hiring again as the economy picks up', 'flavour');
  }

  IT.events = { economyIndex, listNames, climateFactor, newBizFactor, def, start, roll, effectFor, expire, addNews, flavour, isRelevant };
})(globalThis.IT = globalThis.IT || {});
