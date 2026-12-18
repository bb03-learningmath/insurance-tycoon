/* =====================================================================
   RESERVES AND SOLVENCY
   Analogy: reserves are envelopes of cash labelled "already promised".
   Cash in the bank is not all yours - some of it belongs to people whose
   claims you haven't paid yet. Capital = cash minus those envelopes.
   Solvency ratio = your capital / the capital the regulator wants you
   to hold. Above 150% is comfortable; below 100% is a breach.

   Reserves = case reserves (estimates on reported claims)
            + IBNR ("incurred but not reported": accidents that happened
              but nobody told us yet - matters for long-tail products)
            + any extra margin
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products;

  // IBNR estimate: expected monthly claims cost x average months until reported
  function ibnr(state) {
    let total = 0;
    for (const key of P().activeKeys(state)) {
      const prod = P().get(key);
      if (!prod.reportLagMonths || prod.takaful) continue;
      const pr = state.products[key];
      let monthly = 0;
      pr.segments.forEach((seg, si) => { monthly += P().policiesIn(seg) * P().expectedClaimCost(state, key, si) / 12; });
      total += monthly * prod.reportLagMonths;
    }
    return Math.round(total);
  }

  function recompute(state) {
    const f = state.finance;
    f.caseReserves = IT.claims.caseReserves(state);
    f.ibnr = ibnr(state) + (IT.partners ? Math.round(IT.partners.ibnr(state)) : 0);
    // reserve strength (iteration 20): cautious holds more than the best estimate, optimistic less
    const k = IT.oversight ? IT.oversight.factor(state) : 1;
    f.strengthAdj = Math.round((f.caseReserves + f.ibnr) * (k - 1));
    f.reserves = f.caseReserves + f.ibnr + f.strengthAdj + (f.reserveMargin || 0);
    return f.reserves;
  }

  // Premium over the last 12 months (annualised early in the game)
  function premium12(state) {
    const m = state.history.months;
    if (!m.length) return 0;
    const last = m.slice(-12);
    const sum = last.reduce((a, r) => a + r.premium, 0);
    return sum * 12 / last.length;
  }

  function requiredCapital(state) {
    const r = C().regulator;
    return Math.max(r.capitalFloor, r.premiumCharge * premium12(state) + r.reserveCharge * state.finance.reserves) + (state.districts ? IT.districts.extraCapital(state) : 0)
      + (IT.investments ? IT.investments.capitalCharge(state) : 0) + (IT.takaful ? IT.takaful.capitalCharge(state) : 0);
  }

  function capital(state) { return state.cash - state.finance.reserves; }

  function solvencyRatio(state) {
    const req = requiredCapital(state);
    return req > 0 ? capital(state) / req : 99;
  }

  // 'ok' | 'amber' | 'red' | 'breach'
  function solvencyLevel(ratio) {
    const r = C().regulator;
    if (ratio < r.breachRatio) return 'breach';
    if (ratio < r.redRatio) return 'red';
    if (ratio < r.amberRatio) return 'amber';
    return 'ok';
  }

  IT.reserves = { ibnr, recompute, premium12, requiredCapital, capital, solvencyRatio, solvencyLevel };
})(globalThis.IT = globalThis.IT || {});
