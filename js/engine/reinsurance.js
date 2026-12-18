/* =====================================================================
   REINSURANCE - insurance for the insurer
   Analogy: you lend friends money, and you pay a bigger friend a small
   fee to cover any single loan above RM 250k. You give up a slice of
   income every month so one disaster can't sink you.
   Two parts:
     - per-claim cover: pays share x (claim - retention), up to a limit
     - disaster (catastrophe) cover: for all claims from one event (e.g. a
       flood) added together, pays share x (event total - catRetention)
   The recovery is worked out when the claim is created, so reserves are
   always held "net" (after what the reinsurer will pay back).
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG;

  function baseOption(state) {
    return C().reinsurance.options.find(o => o.id === state.reinsurance) || C().reinsurance.options[0];
  }
  // The option in force: a bigger company keeps more of each claim (retention set at quarter-ends, see turn.js)
  const grown = new Map();
  function option(state) { return grownOf(state, baseOption(state)); }
  function grownOf(state, o) {
    const r = state.reRetention || 0;
    if (o.id === 'none' || r <= o.retention) return o;
    const key = o.id + '|' + r;
    let g = grown.get(key);
    if (!g) { g = Object.assign({}, o, { retention: r, limit: Math.max(o.limit, r * C().reinsurance.growRetention.limitTimes) }); grown.set(key, g); }
    return g;
  }
  // called at each quarter-end: the retention steps up (or down) with capital
  function updateRetention(state) {
    const G = C().reinsurance.growRetention;
    if (!G) return;
    const cap = Math.max(0, IT.reserves.capital(state)) * G.capitalShare;
    let r = 0; for (const s of G.steps) if (s <= cap) r = s;
    state.reRetention = r;
  }

  function isAvailable(state) { return state.level >= C().reinsurance.unlockLevel; }
  // some options come later on the ladder (strong cover)
  function optionAvailable(state, id) { const o = C().reinsurance.options.find(x => x.id === id); return !!o && isAvailable(state) && state.level >= (o.level || 0); }

  function recover(state, claim) {
    const o = option(state);
    if (o.id === 'none') return 0;
    const perClaim = o.share * Math.min(o.limit, Math.max(0, claim.amt - o.retention));
    let cat = 0;
    if (claim.ev) {
      const ev = state.events.active.find(e => e.uid === claim.ev);
      if (ev) {
        const before = ev.gross, after = before + (claim.amt - perClaim);
        const layer = x => Math.min(o.catLimit, Math.max(0, x - o.catRetention));
        cat = o.share * (layer(after) - layer(before));
        ev.gross = after;
        ev.recovered = (ev.recovered || 0) + perClaim + cat;
      }
    } else if (perClaim > 0) {
      // nothing else to track
    }
    return Math.round(Math.min(claim.amt, perClaim + cat));
  }

  // What the reinsurer expects to pay on one claim of this product, as a share of the claim's
  // average cost: E[share x min(limit, (X - retention)+)] / E[X], for claims made `idx` times
  // dearer by inflation. Worked out from the claim-size pattern (survival curve integrated
  // over the layer), cached per product, option and 1% step of inflation.
  const layerMemo = new Map();
  function layerShare(prod, o, idx) {
    if (!o.share || !o.limit) return 0;
    const step = Math.round(idx * 100) / 100, key = prod.key + '|' + o.id + '|' + o.retention + '|' + step + '|' + prod.sev.mean;
    if (layerMemo.has(key)) return layerMemo.get(key);
    const s = prod.sev, s2 = Math.log(1 + s.cv * s.cv), sd = Math.sqrt(s2), mu = Math.log(s.mean) - s2 / 2;
    const surv = x => {             // P(claim > x), before inflation
      if (x >= s.cap) return 0;
      const small = 1 - IT.products.phi((Math.log(x) - mu) / sd);
      const large = x < s.largeMin ? 1 : Math.pow(s.largeMin / x, s.alpha);
      return (1 - s.largeProb) * small + s.largeProb * large;
    };
    const lo = o.retention / step, hi = Math.min(s.cap, (o.retention + o.limit) / step);
    let layer = 0;
    if (hi > lo) {                  // integrate the survival curve on a log scale
      const N = 120, a = Math.log(lo), b = Math.log(hi), h = (b - a) / N;
      for (let i = 0; i < N; i++) { const x = Math.exp(a + (i + 0.5) * h); layer += surv(x) * x * h; }
    }
    const mean = (1 - s.largeProb) * s.mean + s.largeProb * Math.min(s.cap, s.largeMin * s.alpha / (s.alpha - 1));
    const v = o.share * layer / mean;
    if (layerMemo.size > 5000) layerMemo.clear();
    layerMemo.set(key, v);
    return v;
  }

  // Monthly cost of an option. Two parts:
  //  - per-claim cover: what the reinsurer expects to pay back on this month's claims, plus its margin.
  //    Products with big claims (factories, liability) cost far more to reinsure than motorcycles.
  //  - disaster cover: a share of premium, scaled by the reinsurance price cycle (dearer after floods).
  function costFor(state, o) {
    if (!isAvailable(state) || !o || o.id === 'none') return 0;
    let perClaim = 0, premium = 0;
    for (const key of IT.products.activeKeys(state)) {
      const prod = IT.products.get(key), pr = state.products[key];
      const idx = state.market[key].claimIndex;
      let claims = 0;
      pr.segments.forEach((seg, si) => {
        claims += IT.products.policiesIn(seg) * prod.freq * prod.segments[si].risk / 12;
        premium += seg.monthPremium != null ? seg.monthPremium : IT.market.segmentPremium(seg);
      });
      const avg = (1 - prod.sev.largeProb) * prod.sev.mean + prod.sev.largeProb * Math.min(prod.sev.cap, prod.sev.largeMin * prod.sev.alpha / (prod.sev.alpha - 1));
      perClaim += claims * avg * idx * layerShare(prod, o, idx);
    }
    return perClaim * C().reinsurance.margin + premium * o.catRate * (state.reIndex || 1);
  }
  function monthlyCost(state) { return costFor(state, option(state)); }

  IT.reinsurance = { optionAvailable, option, baseOption, grownOf, updateRetention, isAvailable, recover, monthlyCost, costFor, layerShare };
})(globalThis.IT = globalThis.IT || {});
