/* =====================================================================
   TURN - one month of business, step by step (the heart of the game)
   Order matters, like a recipe:
     1. roll for shock events, add news
     2. customers join and leave (pricing reaction)
     3. collect premium, pay agent commission
     4. claims happen, get reported, get paid (or rejected)
     5. pay running costs and reinsurance
     6. update reserves, capital, solvency, satisfaction
     7. at quarter-end: report, Company Points, regulator letters
     8. at year-end: annual report and grade
     9. automatic bug checks
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products;

  function playMonth(state) {
    const out = { t: state.t, events: [], quarter: null, year: null, level: null, letters: [], gameOver: false, flags: [] };
    if (state.flags.gameOver) { out.gameOver = true; return out; }
    // a decision card nobody answered gets its default choice
    out.autoDecision = IT.dilemmas.autoResolve(state);
    out.autoSignoff = IT.signoff.autoResolve(state);   // ...and a big claim nobody signed goes to the claims manager

    const f = state.finance;
    const reservesStart = f.reserves;
    const policiesStart = P().totalPolicies(state);
    const capitalStart = state.cash - f.reserves;

    // 1. events and news
    out.events = IT.events.roll(state);
    // 1b. luck: the market's mood moves; in January a new year's luck (and maybe a claim cost jump)
    IT.luck.beginMonth(state, out);
    IT.events.flavour(state);

    // 2. staff start or leave (auto-staff), then customers
    IT.ops.beginMonth(state);
    IT.market.step(state);

    // 3. premium
    const ctx = { happened: 0, reported: 0, settled: 0, rejected: 0, paidNet: 0, paidGross: 0, recovered: 0,
      delayExcess: 0, capacity: 0, backlog: 0, byProduct: {} };
    let premium = 0, commission = 0, joined = 0, left = 0, contrib = 0;
    for (const key of P().activeKeys(state)) {
      const prod = P().get(key), pr = state.products[key];
      let pp = 0, pol = 0;
      pr.segments.forEach(seg => {
        const sp = IT.market.segmentPremium(seg);
        seg.monthPremium = sp; seg.monthClaims = 0;
        pp += sp; pol += P().policiesIn(seg); joined += seg.joined || 0; left += seg.left || 0;
      });
      // takaful: the contribution goes to the participants' fund; the company earns only the wakalah fee
      // (and pays the agents' commission out of it)
      if (prod.takaful) { contrib += pp; premium += pp * IT.takaful.ensure(state).fee; } else premium += pp;
      commission += pp * prod.commission * IT.dilemmas.modifier(state, 'commission', key);
      ctx.byProduct[key] = { premium: pp, claims: 0, paid: 0, count: 0, policies: pol };
    }

    // 3b. shared risks (co-insurance): our share of their premium, plus the leader's fee
    const co = IT.partners.premium(state, ctx);
    premium += co.premium; commission += co.commission;

    // 4. claims
    IT.claims.generate(state, ctx);
    IT.partners.claims(state, ctx);
    IT.claims.report(state, ctx);
    IT.claims.settle(state, ctx, out);

    // 5. costs
    const E = C().expenses, policies = P().totalPolicies(state), lines = P().activeKeys(state).length;
    const staff = (E.staffBasePerMonth + E.staffPerPolicyPerMonth * policies) * IT.ops.adminFactor(state) + IT.ops.monthCost(state);
    const rent = E.rentBasePerMonth + E.perProductLinePerMonth * lines + IT.districts.rent(state);
    const handling = E.claimHandlingPerClaim * ctx.reported;
    const reCost = IT.reinsurance.monthlyCost(state);
    const expenses = commission + staff + rent + handling + reCost;
    state.cash += premium - expenses - ctx.paidNet;
    // 5a. the takaful fund: its claims, retakaful and investments; a qard if it runs short; the December surplus
    const tk = IT.takaful.step(state, ctx, contrib, out);
    // 5b. investment income on the float (kept apart from the underwriting result)
    const inv = IT.investments.step(state, out);

    // 6. reserves, capital, satisfaction (December: the auditor checks the reserves first)
    IT.oversight.beforeReserves(state, out);
    IT.reserves.recompute(state);
    const incurred = ctx.paidNet + (f.reserves - reservesStart);
    const uw = premium - incurred - expenses;
    const oneOff = f.oneOffThisMonth || 0;
    const S = C().satisfaction;
    const avgExcess = ctx.settled > 0 ? ctx.delayExcess / ctx.settled : 0;
    const backlogShare = ctx.capacity > 0 ? ctx.backlog / ctx.capacity : 0;
    const targetSat = Math.max(0, Math.min(100, S.target - S.delayPenalty * avgExcess - (S.backlogPenalty || 20) * backlogShare));
    state.satisfaction += S.smoothing * (targetSat - state.satisfaction);

    const capital = IT.reserves.capital(state);
    const required = IT.reserves.requiredCapital(state);
    const rec = {
      t: state.t, premium, commission, staff, rent, handling, reCost, expenses,
      paidNet: ctx.paidNet, paidGross: ctx.paidGross, recovered: ctx.recovered, incurred, uw, oneOff,
      invest: inv.income, investRate: inv.rate,
      profit: uw + inv.income + tk.flow - oneOff, // capital change apart from dev edits
      takaful: tk.flow, contrib, tkFee: tk.fee, tkPaid: tk.paid, tkRe: tk.re, tkInv: tk.inv, tkLent: tk.lent, fund: state.takaful.fund, fundOwed: state.takaful.reserves, qard: state.takaful.qard,
      cash: state.cash, reserves: f.reserves, caseReserves: f.caseReserves, ibnr: f.ibnr,
      capital, required, solvency: required > 0 ? capital / required : 99,
      policiesStart, policies, joined, left,
      happened: ctx.happened, reported: ctx.reported, settled: ctx.settled, rejected: ctx.rejected,
      backlog: ctx.backlog, capacity: ctx.capacity, work: ctx.work || 0, salesFactor: state.ops.salesFactor, salesCap: IT.ops.capacity(state, 'sales'), demand: Math.round(state.ops.demand), satisfaction: state.satisfaction,
      lr: premium > 0 ? incurred / premium : 0, er: premium > 0 ? expenses / premium : 0,
      cr: premium > 0 ? (incurred + expenses) / premium : 0,
      capitalStart, byProduct: ctx.byProduct, events: out.events.map(e => e.id)
    };
    // no takaful business yet: leave its fields out (keeps saves small)
    if (!contrib && !tk.flow && !rec.fund && !rec.qard && !rec.fundOwed) ['takaful', 'contrib', 'tkFee', 'tkPaid', 'tkRe', 'tkInv', 'tkLent', 'fund', 'fundOwed', 'qard'].forEach(k => { delete rec[k]; });
    compact(rec);
    state.history.months.push(rec);
    // keep per-product detail only for the last 36 months (keeps saves small)
    const old = state.history.months[state.history.months.length - 37];
    if (old && old.byProduct) delete old.byProduct;
    f.oneOffThisMonth = 0;

    // per-segment rolling stats (last 12 months) for the pricing desk and bot
    for (const key of P().activeKeys(state)) {
      state.products[key].segments.forEach(seg => {
        seg.hist.prem.push(Math.round(seg.monthPremium || 0)); seg.hist.claims.push(Math.round(seg.monthClaims || 0));
        if (seg.hist.prem.length > 12) { seg.hist.prem.shift(); seg.hist.claims.shift(); }
      });
    }

    // Game over: out of cash
    if (state.cash < 0) endGame(state, out, 'Cash ran out: the company could not pay its bills and is insolvent.');

    // 7. quarter-end
    const month = state.t % 12;
    if (month % 3 === 2 && !state.flags.gameOver) quarterEnd(state, out);
    // 8. year-end
    if (month === 11 && !state.flags.gameOver) yearEnd(state, out);

    // markets drift: competitors' prices and claim costs rise each month
    P().list().forEach(p => {
      const m = state.market[p.key];
      m.priceIndex *= Math.pow(1 + p.marketInflation, 1 / 12);
      m.claimIndex *= Math.pow(1 + p.claimInflation, 1 / 12);
      const gap = C().marketRepricing ? C().marketRepricing.maxClaimsGap : Infinity;
      if (m.claimIndex > m.priceIndex * (1 + gap)) m.priceIndex = m.claimIndex / (1 + gap);
    });

    IT.events.expire(state);

    // 9. automatic bug checks
    out.flags = IT.checks.run(state, rec);

    // 10. regulator: warning deadlines, maybe an inspection (it can bring a decision card)
    IT.oversight.afterMonth(state, out, rec);
    // 10b. partners: deals end, the motor pool levy in December, maybe an offer (a decision card)
    IT.partners.afterMonth(state, out, rec);
    // 10c. rivals grow; news if you overtake one
    IT.rivals.afterMonth(state, out);
    IT.nemesis.afterMonth(state, out, rec);   // ...and one of them may have something to say
    // 11. maybe a decision card for the player
    out.dilemma = IT.dilemmas.roll(state, out, rec) || out.dilemma || null;
    // 12. or a big claim that needs the player's signature
    IT.signoff.roll(state, out);

    state.t++;
    IT.dilemmas.expire(state);
    out.record = rec;
    return out;
  }

  // Round money to whole RM and ratios to 4 decimals so saves stay small
  // Long games: keep saves small. Quarters older than 3 years lose per-product detail and
  // the points breakdown; months older than 10 years keep only what charts and the career page use.
  const MONTH_KEEP = ['t', 'premium', 'incurred', 'expenses', 'paidNet', 'uw', 'profit', 'cash', 'reserves', 'capital', 'required',
    'solvency', 'policies', 'satisfaction', 'lr', 'er', 'cr', 'events', 'takaful', 'contrib'];
  function thinHistory(state) {
    const Q = state.history.quarters;
    for (let i = 0; i < Q.length - 12; i++) { const q = Q[i]; if (q.byProduct) { delete q.byProduct; delete q.awards; delete q.levelResult; } }
    const M = state.history.months;
    for (let i = 0; i < M.length - 120; i++) {
      const m = M[i]; if (m.thin) continue;
      Object.keys(m).forEach(k => { if (!MONTH_KEEP.includes(k)) delete m[k]; }); m.thin = 1;
    }
  }

  function compact(obj) {
    for (const k of Object.keys(obj)) {
      const v = obj[k];
      if (typeof v === 'number') obj[k] = Math.abs(v) < 50 && !Number.isInteger(v) ? Math.round(v * 10000) / 10000 : Math.round(v);
      else if (v && typeof v === 'object' && !Array.isArray(v)) compact(v);
    }
    return obj;
  }

  function quarterEnd(state, out) {
    IT.reinsurance.updateRetention(state);   // a bigger company keeps more of each claim
    const months = state.history.months.slice(-3);
    const q = IT.reports.aggregate(months);
    q.label = IT.reports.quarterLabel(state.t);
    q.awards = IT.progression.quarterAwards(state, q);
    // office coins: a little more for each good quarter in a row
    const deco = IT.office.ensure(state); deco.streak = q.cr < 1 ? (deco.streak || 0) + 1 : 0;
    if (deco.streak) IT.office.earn(state, C().office.coins.profit + Math.min(deco.streak - 1, C().office.coins.streak));
    let awards = q.awards.slice();
    // regulator
    const lvl = IT.reserves.solvencyLevel(q.solvency);
    if (q.capital < 0) {
      state.flags.negCapitalQuarters++;
      if (state.flags.negCapitalQuarters >= C().regulator.quartersNegativeCapitalToClose) {
        endGame(state, out, 'The regulator revoked your licence: capital stayed below zero for ' + state.flags.negCapitalQuarters + ' quarter-ends in a row.');
      } else out.letters.push(IT.reports.regulatorLetter(state, 'negative', q.solvency));
    } else {
      state.flags.negCapitalQuarters = 0;
      if (lvl !== 'ok') out.letters.push(IT.reports.regulatorLetter(state, lvl, q.solvency));
    }
    out.letters.forEach(l => state.inbox.push(l));
    if (state.flags.gameOver) return;

    const yearEnd = state.t % 12 === 11;
    if (!yearEnd) {
      q.levelResult = IT.progression.applyPoints(state, awards);
      q.cpGained = q.levelResult.gained;
      if (q.levelResult.levelUp) out.level = q.levelResult;
    }
    if (!yearEnd) IT.board.meetingNews(state);
    compact(q);
    state.history.quarters.push(q);
    thinHistory(state);
    out.quarter = q;
  }

  function yearEnd(state, out) {
    const months = state.history.months.slice(-12);
    const y = IT.reports.aggregate(months);
    y.label = IT.reports.yearLabel(state.t);
    const prev = state.history.years[state.history.years.length - 1];
    y.grade = IT.reports.grade(y, prev);
    y.awards = IT.progression.yearAwards(state, y);
    // the takaful fund shared a surplus with its participants
    if (out.takafulYear && out.takafulYear.refund > 0) y.awards.push({ reason: 'Takaful fund in surplus: ' + IT.reports.rm(out.takafulYear.refund) + ' shared with participants', cp: C().takaful.surplusPoints });
    // the board's verdict on this year's goals (points for each goal met; all met lifts the grade)
    const bv = IT.board.verdict(state, y);
    if (bv) {
      y.awards = y.awards.concat(bv.awards);
      if (bv.allMet) y.grade = IT.board.liftGrade(y.grade);
      y.board = { goals: bv.goals, met: bv.met, of: bv.of, allMet: bv.allMet, lifted: y.grade.lifted || null };
    }
    if (bv && bv.met) IT.office.earn(state, bv.met * C().office.coins.goal);
    IT.rivals.yearEnd(state, y);
    IT.nemesis.yearEnd(state, y);   // your race with Madam Helena
    // next year: rivals pick their prices, the board writes with its goals (so they show from 1 January)
    IT.rivals.newYear(state, state.t + 1);
    IT.board.setGoals(state, false, state.t + 1);
    // the Q4 quarter's points are awarded together with the year's
    const q = out.quarter;
    const all = (q ? q.awards : []).concat(y.awards);
    const res = IT.progression.applyPoints(state, all);
    if (q) { q.cpGained = res.gained; q.levelResult = res; }
    y.cpGained = res.gained; y.levelResult = res;
    if (res.levelUp) out.level = res;
    y.level = state.level; y.cp = state.cp;
    // reinsurance cycle: prices rise after a flood year, ease in quiet years
    const RC = C().reinsuranceCycle;
    if (RC) {
      const floodYear = state.events.log.some(l => l.id === 'flood' && l.t > state.t - 12);
      const before = state.reIndex || 1;
      state.reIndex = floodYear ? Math.min(RC.maxIndex, before * (1 + RC.hikeAfterFloodYear)) : Math.max(1, before * (1 - RC.easePerQuietYear));
      y.reIndex = state.reIndex;
      if (floodYear && IT.reinsurance.isAvailable(state)) IT.events.addNews(state, 'Reinsurers raise disaster cover prices after another flood year', 'shock');
    }
    if (out.takafulYear) y.takaful = out.takafulYear;
    // luck: the market's mood, which products had a good or bad year, any claim cost jump
    const ln = IT.luck.yearNote(state);
    if (ln) y.luck = ln;
    if (out.audit) y.audit = { clean: out.audit.clean, topUp: out.audit.topUp, strength: out.audit.strength };
    compact(y);
    state.history.years.push(y);
    out.year = y;
    // regulator climate stress test, once, when the company is big enough to matter
    const CL = C().climate;
    if (CL && state.level >= CL.stressTestLevel && !state.flags.climateTest) {
      state.flags.climateTest = state.t;
      const l = IT.reports.climateLetter(state); out.letters.push(l); state.inbox.push(l);
    }
    // end of a 20-year career: a summary (you can keep playing)
    if (C().career && state.history.years.length === C().career.years && !state.flags.careerEnd) {
      state.flags.careerEnd = state.t;
      out.career = IT.reports.career(state);
    }
  }

  function endGame(state, out, reason) {
    state.flags.gameOver = true;
    state.flags.gameOverReason = reason;
    state.flags.gameOverAt = state.t;
    out.gameOver = true;
    state.inbox.push({ t: state.t, kind: 'gameover', title: 'Game over', body: reason });
  }

  IT.turn = { playMonth };
})(globalThis.IT = globalThis.IT || {});
