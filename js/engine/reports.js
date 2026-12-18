/* =====================================================================
   REPORTS - quarterly and year-end figures, grade, regulator letters
   The three ratios (all divided by premium):
     loss ratio     = claims cost / premium
     expense ratio  = running costs / premium
     combined ratio = loss + expense. Under 100% = underwriting profit.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG;

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function monthLabel(t) { return MONTHS[((t % 12) + 12) % 12] + ' ' + (C().start.year + Math.floor(t / 12)); }
  function quarterLabel(t) { return 'Q' + (Math.floor((t % 12) / 3) + 1) + ' ' + (C().start.year + Math.floor(t / 12)); }
  function yearLabel(t) { return String(C().start.year + Math.floor(t / 12)); }

  // Add up a run of monthly records
  function aggregate(months) {
    const sum = k => months.reduce((a, m) => a + (m[k] || 0), 0);
    const premium = sum('premium'), incurred = sum('incurred'), expenses = sum('expenses');
    const first = months[0], last = months[months.length - 1];
    const policiesStart = first.policiesStart, policiesEnd = last.policies;
    const byProduct = {};
    months.forEach(m => Object.keys(m.byProduct).forEach(k => {
      const b = byProduct[k] || (byProduct[k] = { premium: 0, claims: 0, paid: 0, count: 0, policies: 0 });
      const s = m.byProduct[k];
      b.premium += s.premium; b.claims += s.claims; b.paid += s.paid; b.count += s.count; b.policies = s.policies;
    }));
    Object.values(byProduct).forEach(b => { b.lr = b.premium > 0 ? b.claims / b.premium : 0; });
    return {
      from: first.t, to: last.t,
      premium, incurred, expenses, reCost: sum('reCost'), commission: sum('commission'), staff: sum('staff'),
      rent: sum('rent'), handling: sum('handling'), paidNet: sum('paidNet'), recovered: sum('recovered'),
      oneOff: sum('oneOff'), profit: sum('profit'), uw: sum('uw'),
      reported: sum('reported'), settled: sum('settled'), rejected: sum('rejected'),
      joined: sum('joined'), left: sum('left'),
      lr: premium > 0 ? incurred / premium : 0,
      er: premium > 0 ? expenses / premium : 0,
      cr: premium > 0 ? (incurred + expenses) / premium : 0,
      policiesStart, policies: policiesEnd,
      growth: policiesStart > 0 ? (policiesEnd - policiesStart) / policiesStart : 0,
      cash: last.cash, reserves: last.reserves, capital: last.capital, solvency: last.solvency,
      satisfaction: last.satisfaction, byProduct
    };
  }

  // Year grade A-E: rewards good insurance, not just size
  function grade(y, prevYear) {
    let s = 0;
    if (y.cr < 0.90) s += 3; else if (y.cr < 0.97) s += 2; else if (y.cr < 1.0) s += 1;
    if (y.solvency >= 2) s += 2; else if (y.solvency >= 1.5) s += 1;
    if (y.growth > 0.05 && y.cr < 1) s += 1;
    if (y.satisfaction >= 75) s += 1;
    const letter = s >= 6 ? 'A' : s >= 4 ? 'B' : s >= 3 ? 'C' : s >= 1 ? 'D' : 'E';
    const words = { A: 'Excellent', B: 'Good', C: 'Fair', D: 'Weak', E: 'Poor' }[letter];
    return { letter, words, score: s };
  }

  function explain(kind, value) {
    const pct = Math.round(value * 100) + '%';
    switch (kind) {
      case 'lr': return 'Loss ratio ' + pct + ': for every RM 100 of premium, RM ' + Math.round(value * 100) + ' went to claims.';
      case 'er': return 'Expense ratio ' + pct + ': for every RM 100 of premium, RM ' + Math.round(value * 100) + ' went on staff, rent, commission and other costs.';
      case 'cr': return value < 1
        ? 'Combined ratio ' + pct + ': under 100%, so the insurance itself made a profit.'
        : 'Combined ratio ' + pct + ': over 100%, so claims and costs were more than the premium - an underwriting loss.';
      default: return '';
    }
  }

  // Fictional regulator letters
  function regulatorLetter(state, level, ratio) {
    const R = C().regulator, name = state.meta.companyName, pct = Math.round(ratio * 100) + '%';
    const bodies = {
      amber: 'Our review shows your solvency ratio at ' + pct + ', below our comfort level of ' + Math.round(R.amberRatio * 100) + '%. Please monitor your capital closely and ensure your pricing supports your claims experience.',
      red: 'Your solvency ratio has fallen to ' + pct + '. You are required to submit a capital restoration plan. We expect corrective action on pricing and expenses within the next quarter.',
      breach: 'Your solvency ratio of ' + pct + ' is below the regulatory minimum of 100%. With immediate effect you may not apply for new product licences. Restore your capital without delay.',
      negative: 'Your liabilities now exceed your assets. If your capital remains negative at the next quarter-end, your licence to carry on insurance business will be revoked.'
    };
    return {
      t: state.t, kind: 'letter', level,
      title: { amber: 'Supervisory letter: solvency monitoring', red: 'Formal notice: capital restoration plan required', breach: 'Directive: solvency breach', negative: 'Final notice: negative capital' }[level],
      from: R.name + ' (' + R.short + ') - Insurance Supervision Department',
      to: 'The Board of Directors, ' + name,
      body: bodies[level]
    };
  }

  IT.reports = { MONTHS, monthLabel, quarterLabel, yearLabel, aggregate, grade, explain, regulatorLetter };
})(globalThis.IT = globalThis.IT || {});
