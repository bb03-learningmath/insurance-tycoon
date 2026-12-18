/* =====================================================================
   PRODUCTS - lookups and "what does a policy cost to run" maths
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG;

  function list() { return C().products; }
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
    const cost = prod.freq * seg.risk * expectedSeverity(prod);
    return Math.round(cost / prod.marketLossRatio * state.market[key].priceIndex);
  }

  // What one policy is expected to cost in claims this year (an actuary's estimate).
  function expectedClaimCost(state, key, segIndex) {
    const prod = get(key), seg = prod.segments[segIndex];
    return prod.freq * seg.risk * expectedSeverity(prod) * state.market[key].claimIndex * (state.districts ? IT.districts.riskFactor(state, key) : 1);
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

  IT.products = { list, get, expectedSeverity, rayaMonth, seasonFactor, marketPrice, expectedClaimCost,
    isUnlocked, family, activeKeys, policiesIn, productPolicies, totalPolicies };
})(globalThis.IT = globalThis.IT || {});
