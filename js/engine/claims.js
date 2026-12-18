/* =====================================================================
   CLAIMS - how many (frequency), how big (severity), and when paid
   Analogy: rain. Frequency is how many raindrops fall; severity is how
   big each drop is. Most drops are small; once in a while one is a
   bucketful. Some drops take a long time to reach the ground (long tail).

   Claim life:  U (happened, not yet reported)  -> O (Open) or I (Investigating)
                -> P (Paid) or R (Rejected)
   Claims are stored compactly (short field names) to keep saves small:
     id, p (product key), s (segment index), occ (month it happened),
     rep (month reported), due (month it will settle), amt (true gross cost),
     rec (reinsurance pays back), est (our net estimate = reserve),
     st (status), loc (area index), item (item index), cause, ev (event uid), fraud, inv
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products, R = () => IT.rng;
  const RECENT_KEEP = 300; // closed claims kept for the claims desk

  function drawSeverity(state, prod) {
    const s = prod.sev;
    const raw = R().next(state) < s.largeProb ? R().pareto(state, s.largeMin, s.alpha) : R().lognormal(state, s.mean, s.cv);
    return Math.min(s.cap, raw);
  }

  function pickArea(state, flood) {
    const areas = C().areas;
    return R().weighted(state, areas.map(a => flood ? a.weight * a.flood * a.flood : a.weight));
  }

  // Create one claim. `gross` already includes inflation and event effects.
  function create(state, key, si, gross, opts) {
    opts = opts || {};
    const prod = P().get(key), cfg = C().claimsDesk;
    const fraud = opts.fraud !== undefined ? opts.fraud : R().next(state) < (prod.fraudRate + (opts.fraudShare || 0));
    const lag = R().geometric(state, prod.reportLagMonths);
    const claim = {
      id: state.claims.nextId++, p: key, s: si, occ: state.t, rep: state.t + lag, due: -1,
      amt: Math.max(50, Math.round(gross)), rec: 0, est: 0, st: 'U',
      loc: pickArea(state, !!opts.flood), item: R().int(state, prod.items.length),
      cause: opts.cause || R().pick(state, prod.causes), ev: opts.eventUid || 0,
      fraud: fraud, inv: false
    };
    claim.rec = IT.reinsurance.recover(state, claim);
    const net = claim.amt - claim.rec;
    claim.est = Math.max(0, Math.round(net * R().lognormal(state, 1, cfg.estimateNoise)));
    claim.inv = fraud ? R().next(state) < cfg.fraudInvestigateChance : R().next(state) < cfg.randomInvestigateChance;
    // drop "empty" fields to keep saves small (missing = false / none)
    if (!claim.ev) delete claim.ev;
    if (!claim.fraud) delete claim.fraud;
    if (!claim.inv) delete claim.inv;
    state.claims.open.push(claim);
    return claim;
  }

  // Step 1: new claims happen this month.
  function generate(state, ctx) {
    const month = state.t % 12, yearIndex = Math.floor(state.t / 12);
    for (const key of P().activeKeys(state)) {
      const prod = P().get(key), pr = state.products[key];
      const eff = IT.events.effectFor(state, key);
      const season = P().seasonFactor(prod, month, yearIndex);
      const sevIndex = state.market[key].claimIndex * eff.sev * IT.dilemmas.modifier(state, 'sev', key);
      pr.segments.forEach((seg, si) => {
        const n = P().policiesIn(seg);
        if (n <= 0) return;
        const lambda = n * prod.freq * prod.segments[si].risk / 12 * season * eff.freq;
        const k = R().poisson(state, lambda);
        for (let j = 0; j < k; j++) {
          // Event-driven claims get the event's cause and flood locations
          const fromEvent = eff.eventUid && R().next(state) < (1 - 1 / eff.freq);
          create(state, key, si, drawSeverity(state, prod) * sevIndex, {
            eventUid: fromEvent ? eff.eventUid : 0, cause: fromEvent ? eff.cause : null,
            flood: fromEvent && eff.flood, fraudShare: eff.fraudShare
          });
        }
        ctx.happened += k;
      });
    }
  }

  // Step 2: claims reported this month get an Open/Investigating status and a settle date.
  // If more claims arrive than the team can handle, the extra ones wait longer (backlog).
  function report(state, ctx) {
    const cfg = C().claimsDesk;
    const capacity = Math.max(1, Math.round((cfg.baseCapacityPerMonth + cfg.capacityHeadroom * expectedMonthlyClaims(state)) * IT.dilemmas.modifier(state, 'capacity', '*')));
    let j = 0;
    for (const c of state.claims.open) {
      if (c.st !== 'U' || c.rep > state.t) continue;
      const prod = P().get(c.p);
      let delay = Math.min(R().geometric(state, prod.settleMonths), prod.settleMonths * 4 + 3);
      if (c.inv) delay += cfg.investigationExtraMonths;
      if (j >= capacity) delay += Math.ceil((j - capacity + 1) / capacity);
      c.due = state.t + delay;
      c.st = c.inv ? 'I' : 'O';
      j++;
      const seg = state.products[c.p].segments[c.s];
      seg.monthClaims += c.est + c.rec;     // reported claim cost (gross estimate) for pricing stats
      ctx.reported++;
      ctx.byProduct[c.p].claims += c.est + c.rec;
      ctx.byProduct[c.p].count++;
    }
    ctx.capacity = capacity;
    ctx.backlog = Math.max(0, j - capacity);
  }

  // Step 3: claims whose settle date has come are paid or rejected.
  function settle(state, ctx) {
    const cfg = C().claimsDesk, keep = [];
    for (const c of state.claims.open) {
      if ((c.st === 'O' || c.st === 'I') && c.due <= state.t) {
        const rejected = c.fraud && c.inv && R().next(state) < cfg.fraudRejectChance;
        if (rejected) { c.st = 'R'; ctx.rejected++; }
        else {
          c.st = 'P';
          const net = c.amt - c.rec;
          ctx.paidNet += net; ctx.paidGross += c.amt; ctx.recovered += c.rec;
          ctx.byProduct[c.p].paid += net;
          const prod = P().get(c.p);
          const normal = Math.max(1, prod.settleMonths);
          ctx.delayExcess += Math.max(0, (state.t - c.rep) - normal - (c.inv ? cfg.investigationExtraMonths : 0)) / normal;
          ctx.settled++;
        }
        c.paidAt = state.t;
        state.claims.closed.push(c);
      } else keep.push(c);
    }
    state.claims.open = keep;
    if (state.claims.closed.length > RECENT_KEEP) state.claims.closed.splice(0, state.claims.closed.length - RECENT_KEEP);
  }

  // How many claims a normal month brings (the claims team is staffed for this, plus headroom)
  function expectedMonthlyClaims(state) {
    let n = 0;
    for (const key of P().activeKeys(state)) {
      const prod = P().get(key);
      state.products[key].segments.forEach((seg, si) => { n += P().policiesIn(seg) * prod.freq * prod.segments[si].risk / 12; });
    }
    return n;
  }

  // Sum of estimates for reported, unpaid claims = "case reserves"
  function caseReserves(state) {
    let s = 0;
    for (const c of state.claims.open) if (c.st === 'O' || c.st === 'I') s += c.est;
    return s;
  }

  const STATUS = { U: 'Not yet reported', O: 'Open', I: 'Investigating', P: 'Paid', R: 'Rejected' };

  IT.claims = { expectedMonthlyClaims, create, generate, report, settle, caseReserves, drawSeverity, STATUS };
})(globalThis.IT = globalThis.IT || {});
