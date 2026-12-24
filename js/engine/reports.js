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
      oneOff: sum('oneOff'), profit: sum('profit'), uw: sum('uw'), invest: sum('invest'),
      takaful: sum('takaful'), contrib: sum('contrib'), tkFee: sum('tkFee'), tkPaid: sum('tkPaid'), tkRe: sum('tkRe'), tkInv: sum('tkInv'), tkLent: sum('tkLent'),
      fund: last.fund || 0, fundOwed: last.fundOwed || 0, qard: last.qard || 0,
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
    let pct = Math.round(value * 100) + '%';
    if (kind === 'cr' && pct === '100%' && value !== 1) pct = (value * 100).toFixed(Math.abs(value - 1) < 0.0005 ? 2 : 1) + '%';   // 99.7% must not read as "100%: under 100%"
    switch (kind) {
      case 'lr': return 'Loss ratio ' + pct + ': for every RM 100 of premium, RM ' + Math.round(value * 100) + ' went to claims.';
      case 'er': return 'Expense ratio ' + pct + ': for every RM 100 of premium, RM ' + Math.round(value * 100) + " went on staff, rent, agents' commission, reinsurance and other costs." + (value > 0.4 ? ' Reinsurance is usually the biggest part once you sell factory and liability cover.' : '');
      case 'cr': return value < 1
        ? 'Combined ratio ' + pct + ': under 100%, so the insurance itself made a profit.'
        : 'Combined ratio ' + pct + ': over 100%, so claims and costs were more than the premium - an underwriting loss.';
      default: return '';
    }
  }

  // Fictional regulator letters
  function regulatorLetter(state, level, ratio) {
    const R = C().regulator, name = state.meta.companyName, pct = Math.floor(ratio * 100) + '%';   // rounded down: 149.8% is not "150%, below 150%"
    const bodies = {
      amber: 'Our review shows your solvency ratio at ' + pct + ', below our comfort level of ' + Math.round(R.amberRatio * 100) + '%. Please monitor your capital closely and ensure your pricing supports your claims experience.',
      red: 'Your solvency ratio has fallen to ' + pct + '. We expect you to rebuild your capital: raise prices on the customer groups that lose money, avoid new licences, and consider reinsurance if you have it. You need not send us anything; we will look at your ratio again next quarter.',
      breach: 'Your solvency ratio of ' + pct + ' is below the regulatory minimum of 100%. With immediate effect you may not apply for new product licences. Restore your capital without delay.',
      negative: 'Your liabilities now exceed your assets. If your capital remains negative at the next quarter-end, your licence to carry on insurance business will be revoked.'
    };
    return {
      t: state.t, kind: 'letter', level,
      title: { amber: 'Supervisory letter: solvency monitoring', red: 'Formal notice: rebuild your capital', breach: 'Directive: solvency breach', negative: 'Final notice: negative capital' }[level],
      from: R.name + ' (' + R.short + ') - Insurance Supervision Department',
      to: 'The Board of Directors, ' + name,
      body: bodies[level]
    };
  }

  // Climate stress test: what if a flood twice as bad as your worst month so far hit tomorrow?
  // Short money text for messages written by the engine: RM 3.7m, RM 550k
  function rm(x) {
    const a = Math.abs(Math.round(x)), sg = Math.round(x) < 0 ? '-' : '';
    return sg + 'RM ' + (a >= 1e9 ? (a / 1e9).toFixed(1) + 'bn' : a >= 1e6 ? (a / 1e6).toFixed(a >= 1e8 ? 0 : 1) + 'm' : a >= 1e4 ? Math.round(a / 1e3) + 'k' : a.toLocaleString('en-MY'));
  }

  function climateLetter(state) {
    const R = C().regulator, months = state.history.months.slice(-36);
    const worst = Math.max(...months.map(m => m.incurred), 0);
    const gross = Math.round(worst * 2);
    // what disaster reinsurance would pay back on one event of that size
    const o = C().reinsurance.options.find(x => x.id === state.reinsurance) || { share: 0, catLimit: 0, catRetention: 0 };
    const back = Math.round(o.share * Math.min(o.catLimit, Math.max(0, gross - o.catRetention)));
    const loss = gross - back;
    const cap = IT.reserves.capital(state), req = IT.reserves.requiredCapital(state);
    const after = req > 0 ? (cap - loss) / req : 0, pct = Math.round(after * 100) + '%';
    const verdict = after >= 1.5 ? 'You would remain comfortably solvent. No action is required.'
      : after >= 1 ? 'You would remain solvent, but below our comfort level. We recommend stronger disaster reinsurance or a larger capital buffer.'
      : 'You would breach the regulatory minimum. We expect you to strengthen reinsurance and capital before the next monsoon season.';
    return { t: state.t, kind: 'letter', level: after >= 1.5 ? 'info' : after >= 1 ? 'amber' : 'red',
      title: 'Climate stress test results',
      from: R.name + ' (' + R.short + ') - Insurance Supervision Department',
      to: 'The Board of Directors, ' + state.meta.companyName,
      body: 'Floods in Johor are becoming more frequent and more severe. We have tested insurers against a flood costing twice your worst month of claims in the last three years (' + rm(gross) + ').' + (back > 0 ? ' Your disaster reinsurance would pay back about ' + rm(back) + ', leaving you ' + rm(loss) + ' to carry.' : ' You have no disaster reinsurance, so you would carry all of it.') + ' Your solvency ratio would fall from ' + Math.round(cap / req * 100) + '% to ' + pct + '. ' + verdict };
  }

  // 20-year career summary: score, rank, and facts for the newspaper front page
  function career(state) {
    const K = C().career, Y = state.history.years, M = state.history.months;
    const gradePts = Y.reduce((a, y) => a + (K.gradePoints[y.grade.letter] || 0), 0);
    const levelPts = state.level * K.pointsPerLevel;
    const capM = Math.max(0, IT.reserves.capital(state)) / 1e6;
    const capPts = Math.round(Math.min(600, 60 * Math.sqrt(capM)));
    const score = gradePts + levelPts + capPts;
    const rank = K.ranks.find(r => score >= r[0])[1];
    const best = Y.slice().sort((a, b) => a.cr - b.cr)[0], worst = Y.slice().sort((a, b) => b.cr - a.cr)[0];
    const floods = M.filter(m => m.events && m.events.includes('flood')).length;
    const pandemic = M.some(m => m.events && m.events.includes('pandemic'));
    const customers = IT.products.totalPolicies(state);
    const products = IT.products.activeKeys(state).length;
    const decisions = (state.dilemmaLog || []).length;
    const profit = M.reduce((a, m) => a + m.uw, 0);
    return { score, rank, gradePts, levelPts, capPts, capital: IT.reserves.capital(state), best: best && { label: best.label, cr: best.cr }, worst: worst && { label: worst.label, cr: worst.cr },
      floods, pandemic, customers, products, decisions, profit, level: state.level,
      grades: Y.map(y => y.grade.letter).join(''), years: Y.length, startYear: C().start.year };
  }

  IT.reports = { rm, MONTHS, climateLetter, career, monthLabel, quarterLabel, yearLabel, aggregate, grade, explain, regulatorLetter };
})(globalThis.IT = globalThis.IT || {});
