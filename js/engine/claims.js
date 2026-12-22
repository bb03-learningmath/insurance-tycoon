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


  // Create one claim. `gross` already includes inflation and event effects.
  function create(state, key, si, gross, opts) {
    opts = opts || {};
    const prod = P().get(key), cfg = C().claimsDesk;
    const fraud = opts.fraud !== undefined ? opts.fraud : R().next(state) < (prod.fraudRate * (IT.ops ? IT.ops.fraudMult(state) : 1) + (opts.fraudShare || 0));
    const lag = R().geometric(state, prod.reportLagMonths);
    const place = opts.district ? IT.districts.placeIn(state, opts.district, !!opts.flood)
      : IT.districts.pickPlace(state, key, !!opts.flood, opts.eventUid ? state.events.active.find(e => e.uid === opts.eventUid) : null);
    const amt = Math.max(50, Math.round(gross)), ev = opts.eventUid || 0;
    const loc = place.loc, item = R().int(state, prod.items.length); let cause = opts.cause || R().pick(state, prod.itemCauses ? prod.itemCauses[item] : prod.causes);
    const rec = IT.takaful && IT.takaful.isTakaful(key) ? IT.takaful.recover(state, { amt, ev }) : IT.reinsurance.recover(state, { amt, ev });
    const est = Math.max(0, Math.round((amt - rec) * R().lognormal(state, 1, cfg.estimateNoise)));
    const inv = fraud ? R().next(state) < cfg.fraudInvestigateChance : R().next(state) < cfg.randomInvestigateChance;
    // Built in one go, with "empty" fields left out to keep saves small (missing = false / none).
    // (Deleting fields afterwards made every later pass over the claims slower.)
    // a windscreen does not cost as much as a car: a bigger claim was a collision (iteration 37)
    if (cause === 'Windscreen' && amt > cfg.windscreenMax * state.market[key].claimIndex) cause = prod.causes[0];
    const claim = { id: state.claims.nextId++, p: key, s: si, occ: state.t, rep: state.t + lag, due: -1, amt, rec, est, st: 'U', loc, item, cause };
    if (loc < 0) claim.d = place.d;   // outside greater JB: the district instead of a map area
    if (ev) claim.ev = ev;
    if (fraud) claim.fraud = true;
    if (inv) claim.inv = true;
    if (opts.shared) claim.sh = opts.shared;   // a shared (co-insurance) risk: not in the pricing desk's figures
    state.claims.open.push(claim);
    // one event, two claims: a big property loss at a customer who also holds business interruption
    if (!opts.linked) linkBI(state, key, claim);
    return claim;
  }

  // Business interruption: profit lost while a damaged factory or warehouse is shut.
  // Chance = how many of the property customers also hold BI (capped); size = a share of the property loss.
  function linkBI(state, key, src) {
    const bi = BI();
    if (!bi || !bi.link.from.includes(key) || src.amt < bi.link.min || !P().isUnlocked(state, bi.key)) return;
    const holders = P().productPolicies(state, bi.key);
    if (holders <= 0) return;
    const base = bi.link.from.reduce((a, k) => a + P().productPolicies(state, k), 0);
    const chance = Math.min(bi.link.maxChance, holders / Math.max(1, base));
    if (R().next(state) >= chance) return;
    const si = R().int(state, bi.segments.length);
    const flood = /flood/i.test(src.cause || '');
    create(state, bi.key, si, src.amt * bi.link.ratio * R().lognormal(state, 1, bi.link.spread), {
      linked: true, eventUid: src.ev || 0, fraud: false, district: IT.districts.ofClaim(src),
      cause: flood ? 'Business shut after a flood' : 'Business shut after a fire' });
  }
  let biCache = null;
  function BI() { if (biCache === null || biCache.src !== C().products) biCache = { src: C().products, p: C().products.find(p => p.link) || null }; return biCache.p; }

  // Step 1: new claims happen this month.
  function generate(state, ctx) {
    const month = state.t % 12, yearIndex = Math.floor(state.t / 12);
    for (const key of P().activeKeys(state)) {
      const prod = P().get(key), pr = state.products[key];
      const eff = IT.events.effectFor(state, key);
      const season = P().seasonFactor(prod, month, yearIndex);
      const sevIndex = state.market[key].claimIndex * eff.sev * IT.dilemmas.modifier(state, 'sev', key);
      const luck = IT.luck.freqFactor(state, key);   // a good or bad year for this product
      const where = IT.districts.claimFactor(state, key, month) * (prod.economy ? IT.events.economyIndex(state) : 1) * (prod.uncertain ? P().trueRisk(state, key) : 1);
      pr.segments.forEach((seg, si) => {
        const n = P().policiesIn(seg);
        if (n <= 0) return;
        const lambda = n * prod.freq * prod.segments[si].risk / 12 * season * eff.freq * where * luck;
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
    // capacity and work in "standard claims": a big factory claim is several claims' worth of work (operations)
    const capacity = IT.ops.capacity(state, 'claims');
    let j = 0;
    const open = state.claims.open, t = state.t;
    for (let i = 0; i < open.length; i++) {
      const c = open[i];
      if (c.st !== 'U' || c.rep > t) continue;
      const prod = P().get(c.p);
      let delay = Math.min(R().geometric(state, prod.settleMonths), prod.settleMonths * 4 + 3);
      if (c.inv) delay += cfg.investigationExtraMonths;
      j += IT.ops.claimWork(prod);
      if (j > capacity) delay += Math.ceil((j - capacity) / capacity);
      c.due = state.t + delay;
      c.st = c.inv ? 'I' : 'O';
      const seg = state.products[c.p].segments[c.s];
      if (!c.sh) seg.monthClaims += c.est + c.rec;     // reported claim cost (gross estimate) for pricing stats
      ctx.reported++;
      ctx.byProduct[c.p].claims += c.est + c.rec;
      ctx.byProduct[c.p].count++;
    }
    ctx.capacity = capacity;
    ctx.backlog = Math.round(Math.max(0, j - capacity));
    ctx.work = Math.round(j);
  }

  // Step 3: claims whose settle date has come are paid or rejected.
  function settle(state, ctx, out) {
    const cfg = C().claimsDesk, keep = [], open = state.claims.open;
    const watch = IT.signoff.watching(state);   // the claims you signed: how do they end?
    for (let i = 0; i < open.length; i++) {
      const c = open[i];
      if ((c.st === 'O' || c.st === 'I') && c.due <= state.t) {
        const rejected = c.fraud && c.inv && R().next(state) < cfg.fraudRejectChance;
        if (rejected) { c.st = 'R'; ctx.rejected++; }
        else {
          c.st = 'P';
          const net = c.amt - c.rec;
          // a takaful claim is paid by the participants' fund, not by the company
          if (IT.takaful && IT.takaful.isTakaful(c.p)) ctx.tkPaid = (ctx.tkPaid || 0) + net;
          else { ctx.paidNet += net; ctx.paidGross += c.amt; ctx.recovered += c.rec; }
          ctx.byProduct[c.p].paid += net;
          const prod = P().get(c.p);
          const normal = Math.max(1, prod.settleMonths);
          ctx.delayExcess += Math.max(0, (state.t - c.rep) - normal - (c.inv ? cfg.investigationExtraMonths : 0)) / normal;
          ctx.settled++;
        }
        c.paidAt = state.t;
        state.claims.closed.push(c);
        if (watch && watch.has(c.id)) IT.signoff.closed(state, c, out);
      } else keep.push(c);
    }
    state.claims.open = keep;
    if (state.claims.closed.length > RECENT_KEEP) state.claims.closed.splice(0, state.claims.closed.length - RECENT_KEEP);
  }

  // How many claims a normal month brings (the claims team is staffed for this, plus headroom)
  function expectedMonthlyClaims(state) {
    let n = 0;
    for (const key of P().activeKeys(state)) {
      const prod = P().get(key), rf = IT.districts.riskFactor(state, key);
      state.products[key].segments.forEach((seg, si) => { n += P().policiesIn(seg) * prod.freq * prod.segments[si].risk * rf / 12; });
    }
    return n;
  }

  // Sum of estimates for reported, unpaid claims = "case reserves" (the company's own: takaful claims
  // belong to the participants' fund, see takaful.js)
  function caseReserves(state) {
    let s = 0;
    const tk = IT.takaful && IT.takaful.keys().length ? IT.takaful.isTakaful : null;
    const open = state.claims.open;
    for (let i = 0; i < open.length; i++) { const c = open[i]; if ((c.st === 'O' || c.st === 'I') && !(tk && tk(c.p))) s += c.est; }
    return s;
  }

  const STATUS = { U: 'Not yet reported', O: 'Open', I: 'Investigating', P: 'Paid', R: 'Rejected' };

  IT.claims = { expectedMonthlyClaims, create, generate, report, settle, caseReserves, drawSeverity, STATUS };
})(globalThis.IT = globalThis.IT || {});
