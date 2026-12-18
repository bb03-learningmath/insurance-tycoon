/* =====================================================================
   CHECKS - automatic bug detector
   Analogy: a smoke alarm. After every month it looks for things that
   should be impossible (negative customers, money that doesn't add up,
   NaN = "not a number" values) and writes them to a visible list.
   ===================================================================== */
(function (IT) {
  'use strict';
  const P = () => IT.products;
  const VALID_STATUS = { U: 1, O: 1, I: 1, P: 1, R: 1 };

  function bad(x) { return typeof x !== 'number' || !isFinite(x); }

  function run(state, rec) {
    const flags = [];
    const flag = (code, msg) => flags.push({ t: state.t, code, msg });

    // 1. numbers that must be real numbers
    const nums = { cash: state.cash, cp: state.cp, level: state.level, satisfaction: state.satisfaction,
      reserves: state.finance.reserves, caseReserves: state.finance.caseReserves, ibnr: state.finance.ibnr };
    Object.keys(nums).forEach(k => { if (bad(nums[k])) flag('NAN', k + ' is not a valid number (' + nums[k] + ')'); });
    if (rec) ['premium', 'expenses', 'incurred', 'lr', 'er', 'cr', 'solvency'].forEach(k => { if (bad(rec[k])) flag('NAN', 'Monthly ' + k + ' is not a valid number'); });

    // 2. customers
    for (const key of Object.keys(state.products)) {
      const pr = state.products[key];
      pr.segments.forEach((seg, si) => {
        if (seg.counts.length !== 12 || seg.prices.length !== 12) flag('COHORT', key + ' segment ' + si + ' does not have 12 renewal months');
        seg.counts.forEach(n => { if (bad(n) || n < 0 || n !== Math.floor(n)) flag('CUSTOMERS', key + ' segment ' + si + ' has an impossible customer count: ' + n); });
        if (bad(seg.price) || seg.price <= 0) flag('PRICE', key + ' segment ' + si + ' has an impossible price');
        if (!pr.active && P().policiesIn(seg) > 0) flag('CUSTOMERS', key + ' is not licensed but has customers');
      });
      if (pr.active && !state.meta.dev && P().get(key).level > state.level) flag('UNLOCK', key + ' is sold above the company level without developer mode');
    }

    // 3. reserves must match the claims
    const sumCase = IT.claims.caseReserves(state);
    if (Math.abs(sumCase - state.finance.caseReserves) > 1) flag('RESERVES', 'Case reserves (' + state.finance.caseReserves + ') do not match open claims (' + sumCase + ')');
    const total = state.finance.caseReserves + state.finance.ibnr + (state.finance.strengthAdj || 0) + (state.finance.reserveMargin || 0);
    if (Math.abs(total - state.finance.reserves) > 1) flag('RESERVES', 'Total reserves do not add up');
    if (state.finance.reserves < 0) flag('RESERVES', 'Reserves are negative');

    // 4. money must reconcile: capital change = underwriting result
    if (rec) {
      const diff = (rec.capital - rec.capitalStart) - rec.uw - (rec.invest || 0) - (rec.takaful || 0);
      if (Math.abs(diff) > 2) flag('LEDGER', 'Capital moved by RM ' + Math.round(rec.capital - rec.capitalStart) + ' but the result was RM ' + Math.round(rec.uw + (rec.invest || 0)));
      if (rec.premium > 20000 && (rec.lr < -3 || rec.lr > 25)) flag('RATIO', 'Loss ratio outside a sensible range: ' + Math.round(rec.lr * 100) + '%');
      if (rec.premium > 20000 && rec.er > 3) flag('RATIO', 'Expense ratio outside a sensible range: ' + Math.round(rec.er * 100) + '%');
    }

    // 5. claims
    for (const c of state.claims.open) {
      if (!VALID_STATUS[c.st] || c.st === 'P' || c.st === 'R') { flag('CLAIM', 'Claim ' + c.id + ' has status ' + c.st + ' but is still open'); break; }
      if (bad(c.amt) || c.amt <= 0 || c.est < 0 || c.rec < 0 || c.rec > c.amt) { flag('CLAIM', 'Claim ' + c.id + ' has impossible amounts'); break; }
    }

    // 6. districts: shares add up, nobody lives in a closed district, no district without a permit
    if (state.districts) {
      for (const key of Object.keys(state.products)) {
        const pr = state.products[key];
        if (!pr.active || !pr.dist || P().productPolicies(state, key) === 0) continue;
        const sum = Object.keys(pr.dist).reduce((a, k) => a + pr.dist[k], 0);
        if (Math.abs(sum - 1) > 0.001) flag('DISTRICT', key + ' district shares add up to ' + sum.toFixed(3));
        Object.keys(pr.dist).forEach(k => { if (pr.dist[k] > 0.0005 && !IT.districts.isOpen(state, k)) flag('DISTRICT', key + ' has customers in ' + k + ', which is not open'); });
      }
      const pm = IT.districts.permits(state);
      if (pm.used > pm.total && !state.meta.dev) flag('DISTRICT', pm.used + ' districts opened with only ' + pm.total + ' permits');
    }

    // 6b. the takaful fund
    if (IT.takaful) IT.takaful.check(state, flag);
    // 6c. the market mood and the year's luck
    if (IT.luck) IT.luck.check(state, flag);

    // 7. other ranges
    if (state.satisfaction < 0 || state.satisfaction > 100) flag('RANGE', 'Satisfaction outside 0-100');
    if (state.level < IT.progression.levelFor(state.cp) && !state.meta.dev) flag('LEVEL', 'Level is lower than points allow');

    if (flags.length) {
      state.checks.push.apply(state.checks, flags);
      if (state.checks.length > 200) state.checks.splice(0, state.checks.length - 200);
    }
    return flags;
  }

  IT.checks = { run };
})(globalThis.IT = globalThis.IT || {});
