/* =====================================================================
   PRODUCTS - lookups and "what does a policy cost to run" maths
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG;

  function list() { return C().products; }
  const PLURAL = { business: 'businesses', 'traveller (annual)': 'travellers (annual)' };
  const units = prod => PLURAL[prod.unit] || prod.unit + 's';   // 100 cars, 100 businesses
  function get(key) {
    const p = C().products.find(x => x.key === key);
    if (!p) throw new Error('Unknown product: ' + key);
    return p;
  }

  // Average size of one claim (before inflation), including rare large ones.
  function expectedSeverity(prod) {
    const s = prod.sev;
    const largeMean = Math.min(s.cap, s.largeMin * s.alpha / (s.alpha - 1));
    return (1 - s.largeProb) * s.mean + s.largeProb * largeMean;
  }

  // Normal distribution's cumulative chance (for the linked-claim estimate below)
  function phi(x) { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; }
  // Average yearly cost of claims of at least `min` from one policy of a product (big losses only)
  function bigLossCost(prod, min) {
    const s = prod.sev, s2 = Math.log(1 + s.cv * s.cv), sd = Math.sqrt(s2), mu = Math.log(s.mean) - s2 / 2;
    const small = (1 - s.largeProb) * s.mean * phi((mu + s2 - Math.log(min)) / sd);
    const large = s.largeProb * Math.min(s.cap, s.largeMin * s.alpha / (s.alpha - 1));
    return prod.freq * (small + large);
  }
  // Business interruption: the linked claims (a share of each big property loss) on top of its own.
  // Worked out from the property products' claim patterns, averaged; cached per product.
  const linkedMemo = new Map();
  function linkedCost(prod) {
    if (!prod.link) return 0;
    if (!linkedMemo.has(prod)) {
      const from = prod.link.from.map(get);
      linkedMemo.set(prod, prod.link.ratio * from.reduce((a, f) => a + bigLossCost(f, prod.link.min), 0) / from.length);
    }
    return linkedMemo.get(prod);
  }

  // Hari Raya moves about 11 days earlier every year, so the month drifts.
  function rayaMonth(yearIndex) {
    const S = C().seasons;
    const shift = Math.floor(yearIndex * S.rayaDriftDaysPerYear / 30.4);
    return (((S.rayaStartMonth - shift) % 12) + 12) % 12;
  }

  // How much busier (claims) a month is than normal, for one product.
  function seasonFactor(prod, month, yearIndex) {
    const S = C().seasons, f = prod.seasonality || {};
    let m = 1;
    if (S.monsoonMonths.includes(month)) m *= (f.monsoon || 1);
    if (month === rayaMonth(yearIndex)) m *= (f.raya || 1);
    if (month === S.cnyMonth) m *= (f.cny || 1);
    if (S.schoolHolidayMonths.includes(month)) m *= (f.school || 1);
    return m;
  }

  // What competitors charge for this segment right now (annual premium).
  function marketPrice(state, key, segIndex) {
    const prod = get(key), seg = prod.segments[segIndex];
    const cost = (prod.freq * expectedSeverity(prod) + linkedCost(prod)) * seg.risk;
    return Math.round(cost / prod.marketLossRatio * state.market[key].priceIndex * (IT.luck ? IT.luck.priceFactor(state) : 1));
  }

  // What one policy is expected to cost in claims this year (an actuary's estimate).
  function expectedClaimCost(state, key, segIndex) {
    const prod = get(key), seg = prod.segments[segIndex];
    return (prod.freq * expectedSeverity(prod) + linkedCost(prod)) * seg.risk * state.market[key].claimIndex * (state.districts ? IT.districts.riskFactor(state, key) : 1);
  }

  function isUnlocked(state, key) { return !!(state.products[key] && state.products[key].active); }
  // the product's family (motor, property, people, business, agriculture, industry, liability)
  function family(key) { return get(key).family || 'motor'; }

  function activeKeys(state) { return list().filter(p => isUnlocked(state, p.key)).map(p => p.key); }

  function policiesIn(seg) { let n = 0; for (let i = 0; i < 12; i++) n += seg.counts[i]; return n; }

  function productPolicies(state, key) {
    const pr = state.products[key]; if (!pr || !pr.active) return 0;
    return pr.segments.reduce((a, s) => a + policiesIn(s), 0);
  }

  function totalPolicies(state) { return activeKeys(state).reduce((a, k) => a + productPolicies(state, k), 0); }

  // A new kind of risk with little history (cyber): each game has its own true level of claims,
  // somewhere between `uncertain.min` and `uncertain.max` times what the market expects.
  // Taken from the seed (not the random stream), so replays match. Prices and the pricing desk's
  // preview don't know it: the player finds out from the claims.
  function trueRisk(state, key) {
    const u = get(key).uncertain; if (!u) return 1;
    let h = (state.meta.seed ^ 0x9e3779b9) >>> 0;
    for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 2654435761) >>> 0;
    h = (h ^ (h >>> 15)) >>> 0;
    return u.min + (u.max - u.min) * (h % 10000) / 10000;
  }

  IT.products = { units, trueRisk, list, get, expectedSeverity, linkedCost, rayaMonth, seasonFactor, marketPrice, expectedClaimCost,
    isUnlocked, family, activeKeys, policiesIn, productPolicies, totalPolicies, phi };
})(globalThis.IT = globalThis.IT || {});
