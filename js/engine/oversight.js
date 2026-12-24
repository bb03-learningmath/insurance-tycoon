/* =====================================================================
   OVERSIGHT - reserve strength, the yearly audit, regulator inspections
   (iteration 20)
   Analogy: your reserves are a household's envelope of money for bills
   that are coming. You can fill it generously (cautious), with your best
   guess (normal) or thinly (optimistic) - thin envelopes make this month
   look richer, but the bills still come. Once a year an auditor counts
   the envelopes; now and then the regulator's inspector visits too.
   Reserve strength multiplies case reserves and IBNR in reserves.js.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, R = () => IT.rng;
  const O = () => C().oversight;

  function ensure(state) {
    if (!state.oversight) state.oversight = { strength: 'normal', changedAt: -99, optMonths: 0, audits: [], inspections: [], warnings: [], fines: 0, lastInspection: -99, lastObjection: -99 };
    return state.oversight;
  }
  function strengths() { return O().strengths; }
  function strength(state) { const id = state.oversight ? state.oversight.strength : 'normal'; return strengths().find(s => s.id === id) || strengths()[1]; }
  function factor(state) { return O() ? strength(state).factor : 1; }
  function canChange(state) { return state.t - ensure(state).changedAt >= O().changeEveryMonths; }
  function nextChange(state) { return ensure(state).changedAt + O().changeEveryMonths; }
  function setStrength(state, id, force) {
    const o = ensure(state);
    if (o.strength === id || !strengths().some(s => s.id === id) || (!force && !canChange(state))) return false;
    o.strength = id; o.changedAt = state.t;
    return true;
  }

  function letter(state, title, body) {
    const R0 = C().regulator;
    return { t: state.t, kind: 'letter', level: 'inspection', title, from: R0.name + ' (' + R0.short + ') - Insurance Supervision Department',
      to: 'The Board of Directors, ' + state.meta.companyName, body };
  }
  const award = (state, reason, cp) => (state.pendingAwards = state.pendingAwards || []).push({ reason, cp });
  const rm = x => IT.reports.rm(x);

  // ---- the yearly audit (December, before the year's figures close) ----
  function auditChance(state) {
    const o = ensure(state), A = O().audit;
    if (o.strength !== 'optimistic') return 0;
    const years = Math.max(1, Math.ceil(o.optMonths / 12));
    return Math.min(A.max, A.firstYear + A.perYear * (years - 1));
  }
  function audit(state, out) {
    const o = ensure(state), f = state.finance, s = strength(state);
    const p = auditChance(state);
    const objects = p > 0 && R().next(state) < p;
    const best = (f.caseReserves || 0) + (f.ibnr || 0);           // best estimate (before strength)
    const res = { t: state.t, strength: s.id, clean: !objects, topUp: 0 };
    if (objects) {
      res.topUp = Math.round(best * (1 - s.factor));
      setStrength(state, 'normal', true);
      o.lastObjection = state.t; o.optMonths = 0;
      award(state, 'The auditor objected to your reserves', O().audit.cpPenalty);
      const l = letter(state, 'The auditor refused to sign off your reserves',
        'Your external auditor found that your reserves for unpaid claims were about ' + rm(res.topUp) + ' lower than your own claims records support. ' +
        'Your reserves have been set back to normal (best estimate) and the difference is charged to this year\'s results. We will follow your reserving closely.');
      out.letters.push(l); state.inbox.push(l);
    } else {
      state.inbox.push({ t: state.t, kind: 'note', title: IT.reserves.capital(state) < 0 ? 'Audit: accounts signed, with a warning' : 'Clean audit', body: IT.reserves.capital(state) < 0 ? 'Your external auditor signed off this year\'s accounts, but warns that the company owes more than it owns.' : 'Your external auditor signed off this year\'s accounts without comment.' + (s.id === 'optimistic' ? ' This time. Optimistic reserves get more attention every year.' : '') });
    }
    o.audits.push(res); if (o.audits.length > 40) o.audits.shift();
    out.audit = res;
    return res;
  }

  // ---- what an inspector would find today ----
  function findings(state, rec) {
    const I = O().inspection, out = [];
    if (strength(state).id === 'optimistic') out.push('reserves');
    const backlog = rec && rec.capacity > 0 ? rec.backlog / rec.capacity : 0;
    if (state.satisfaction < I.satisfactionFloor || backlog > I.backlogShare) out.push('claims');
    if (lowPrices(state).length) out.push('pricing');
    return out;
  }
  // customer groups priced below the floor (share of the market price)
  function lowPrices(state) {
    const I = O().inspection, low = [];
    for (const key of IT.products.activeKeys(state)) {
      state.products[key].segments.forEach((seg, si) => {
        const m = IT.products.marketPrice(state, key, si);
        if (seg.price < m * I.priceFloor) low.push({ key, si, floor: Math.ceil(m * I.priceFloor) });
      });
    }
    return low;
  }
  function fixed(state, kind, rec) {
    if (kind === 'reserves') return strength(state).id !== 'optimistic';
    if (kind === 'claims') { const I = O().inspection, b = rec && rec.capacity > 0 ? rec.backlog / rec.capacity : 0; return state.satisfaction >= I.satisfactionFloor && b <= I.backlogShare; }
    if (kind === 'pricing') return !lowPrices(state).length;
    return true;
  }
  const KIND = { reserves: 'reserves for unpaid claims', claims: 'claims handling', pricing: 'pricing' };

  function inspectionChance(state, rec) {
    const o = ensure(state), I = O().inspection;
    if (state.t < I.minMonth || state.t - o.lastInspection < I.minGapMonths) return 0;
    let p = I.baseChance;
    if (rec && rec.solvency < C().regulator.amberRatio) p += I.extraChance;
    if (state.satisfaction < I.satisfactionFloor) p += I.extraChance;
    if (rec && rec.capacity > 0 && rec.backlog / rec.capacity > I.backlogShare) p += I.extraChance;
    if (state.t - o.lastObjection <= 24) p += I.extraChance;
    return p;
  }

  function fine(state) {
    const I = O().inspection;
    return Math.round(Math.max(I.fineMin, I.fineShare * IT.reserves.premium12(state)));
  }
  function chargeFine(state, out, kind, why) {
    const o = ensure(state), amt = fine(state);
    state.cash -= amt; state.finance.oneOffThisMonth = (state.finance.oneOffThisMonth || 0) + amt;
    o.fines += amt;
    award(state, 'Fined by the regulator (' + KIND[kind] + ')', O().inspection.cpFine);
    const l = letter(state, 'Penalty notice: ' + KIND[kind], why + ' A financial penalty of ' + rm(amt) + ' is imposed and has been collected.');
    out.letters.push(l); state.inbox.push(l);
    return amt;
  }

  // ---- inspection: called at the end of each month, after the month's figures ----
  function inspect(state, out, rec, forced) {
    const o = ensure(state), I = O().inspection;
    const found = findings(state, rec);
    const insp = { t: state.t, findings: found, result: 'clean', fines: 0 };
    o.lastInspection = state.t;
    if (!found.length) {
      award(state, 'Clean regulator inspection', I.cpClean);
      const l = letter(state, 'Inspection report: no findings', 'Our inspectors reviewed your reserves, claims handling and pricing. We have no findings. Thank you for your cooperation.');
      out.letters.push(l); state.inbox.push(l);
    } else {
      const deadline = state.t + I.deadlineMonths;
      const parts = [];
      found.forEach(kind => {
        // a repeat of a recent finding, or one already under warning, is fined at once
        const recent = o.inspections.some(x => x.findings.includes(kind) && state.t - x.t <= I.repeatMonths) || o.warnings.some(w => w.kind === kind);
        if (recent) {
          insp.fines += chargeFine(state, out, kind, 'Our inspectors found the same problem with your ' + KIND[kind] + ' again.');
          insp.result = 'fine';
        } else {
          o.warnings.push({ kind, t: state.t, deadline });
          award(state, 'Regulator warning (' + KIND[kind] + ')', I.cpWarning);
          parts.push(KIND[kind]);
          if (insp.result === 'clean') insp.result = 'warning';
        }
      });
      if (parts.length) {
        const l = letter(state, 'Inspection report: warning with a deadline',
          'Our inspectors found problems with your ' + parts.join(' and ') + '. You must correct them by ' + IT.reports.monthLabel(deadline) + '. If they are not corrected by then, a financial penalty will follow.');
        out.letters.push(l); state.inbox.push(l);
        // the first new finding also comes as a decision card, if no other card is waiting
        const first = o.warnings.find(w => w.t === state.t);
        if (first && !state.dilemma && !state.flags.gameOver) {
          IT.dilemmas.makePending(state, IT.dilemmas.def('insp_' + first.kind), rec, { deadline: 'until ' + IT.reports.monthLabel(deadline), sat: I.satisfactionFloor });
          out.dilemma = state.dilemma;
        }
      }
    }
    o.inspections.push(insp); if (o.inspections.length > 30) o.inspections.shift();
    out.inspection = insp;
    return insp;
  }

  // warnings: closed when fixed; fined if still open at the deadline
  function checkWarnings(state, out, rec) {
    const o = ensure(state);
    o.warnings = o.warnings.filter(w => {
      if (fixed(state, w.kind, rec)) {
        state.inbox.push({ t: state.t, kind: 'note', title: 'Regulator warning closed', body: 'The regulator is satisfied that your ' + KIND[w.kind] + ' problem has been corrected.' });
        return false;
      }
      if (state.t >= w.deadline) {
        chargeFine(state, out, w.kind, 'The problem with your ' + KIND[w.kind] + ' found in ' + IT.reports.monthLabel(w.t) + ' was not corrected by the deadline.');
        return false;
      }
      return true;
    });
  }

  // ---- monthly hooks (from turn.js) ----
  // before reserves are worked out: count optimistic months; December brings the audit
  function beforeReserves(state, out) {
    const o = ensure(state);
    o.optMonths = o.strength === 'optimistic' ? o.optMonths + 1 : 0;
    if (state.t % 12 === 11) audit(state, out);
  }
  // after the month's figures: deadlines, then maybe an inspection
  function afterMonth(state, out, rec) {
    if (state.flags.gameOver) return;
    checkWarnings(state, out, rec);
    const p = inspectionChance(state, rec);
    if (p > 0 && R().next(state) < p) inspect(state, out, rec);
  }

  // effects of decision card choices (see config: act)
  function act(state, what) {
    const o = ensure(state);
    if (what === 'reservesNormal') { if (o.strength === 'optimistic') setStrength(state, 'normal', true); IT.reserves.recompute(state); }
    if (what === 'pricesFloor') lowPrices(state).forEach(l => { state.products[l.key].segments[l.si].price = l.floor; });
  }

  IT.oversight = { ensure, strengths, strength, factor, canChange, nextChange, setStrength, auditChance, audit, findings, lowPrices, inspectionChance, inspect, checkWarnings, beforeReserves, afterMonth, act, fine, KIND };
})(globalThis.IT = globalThis.IT || {});
