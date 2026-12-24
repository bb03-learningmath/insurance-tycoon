/* =====================================================================
   PROGRESSION - Company Points (CP), levels and product licences
   Analogy: a driving licence ladder. You earn points by driving well
   (profitable, solvent, paying claims fast), not by driving fast.
   Reaching a level only makes a product AVAILABLE. To sell it you must
   also pay a licence fee and show the regulator enough capital.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products;

  function levelFor(cp) {
    const th = C().levelThresholds; let lvl = 1;
    for (let i = 0; i < th.length; i++) if (cp >= th[i]) lvl = i + 1;
    return lvl;
  }

  function nextThreshold(level) {
    const th = C().levelThresholds;
    return level < th.length ? th[level] : null;
  }

  // Points for a finished quarter. Returns a list of {reason, cp}.
  function quarterAwards(state, q) {
    const pts = C().points, out = [];
    out.push({ reason: 'Survived the quarter', cp: pts.surviveQuarter });
    // points from decision cards this quarter (banked until now, so levels only change at quarter-end)
    (state.pendingAwards || []).forEach(a => out.push(a));
    state.pendingAwards = [];
    const profitable = q.premium > 0 && q.cr < 1;
    if (profitable) out.push({ reason: 'Underwriting profit (combined ratio under 100%)', cp: pts.profitableQuarter });
    if (q.premium > 0 && q.cr < 0.9) out.push({ reason: 'Strong profit (combined ratio under 90%)', cp: pts.veryProfitableQuarter });
    if (profitable && q.growth >= pts.growthThreshold) out.push({ reason: 'Grew customers while staying profitable', cp: pts.profitableGrowth });
    if (q.growth > 0.10 && q.cr > 1.10) out.push({ reason: 'Reckless growth: more customers at loss-making prices', cp: pts.recklessGrowthPenalty });
    if (q.premium > 0 && q.cr > 1.15) out.push({ reason: 'Heavy underwriting loss', cp: pts.lossQuarterPenalty });
    if (q.satisfaction >= pts.fastClaimsSatisfaction) out.push({ reason: 'Claims paid promptly (satisfaction ' + Math.round(q.satisfaction) + ')', cp: pts.fastClaims });
    return out;
  }

  function yearAwards(state, y) {
    const pts = C().points, out = [];
    out.push({ reason: 'Survived the year', cp: pts.surviveYear });
    if (y.solvency >= 2) out.push({ reason: 'Very healthy year-end solvency (200%+)', cp: pts.solvencyStrongYear });
    else if (y.solvency >= 1.5) out.push({ reason: 'Healthy year-end solvency (150%+)', cp: pts.solvencyOkYear });
    return out;
  }

  // Apply points; returns {levelUp, from, to, newlyAvailable: [product keys]}
  function applyPoints(state, awards) {
    const before = state.level;
    const gained = awards.reduce((a, x) => a + x.cp, 0);
    state.cp = Math.max(0, state.cp + gained);
    // levels never go down (points can, so a bad run delays the next level)
    state.level = Math.max(state.level, levelFor(state.cp));
    const res = { gained, levelUp: state.level > before, from: before, to: state.level, newlyAvailable: [] };
    if (res.levelUp) {
      P().list().forEach(p => { if (p.level > before && p.level <= state.level) res.newlyAvailable.push(p.key); });
      if (before < C().reinsurance.unlockLevel && state.level >= C().reinsurance.unlockLevel) res.reinsuranceAvailable = true;
      res.newPermits = C().districtPermitLevels.filter(l => l > before && l <= state.level).length;
      // every level's rewards (office upgrades, badges, boosts are given here)
      res.rewards = [];
      for (let l = before + 1; l <= state.level; l++) {
        IT.ladder.grant(state, l);
        IT.ladder.rewardsAt(l).forEach(r => res.rewards.push(Object.assign({ level: l }, IT.ladder.describe(r))));
      }
      res.coins = IT.office.earn(state, (state.level - before) * C().office.coins.level);   // for the office only, never cash
      const s = IT.office.sync(state); if (s != null) { res.newOffice = s; res.coins += C().office.coins.stage; }
    }
    return res;
  }

  // Can the company buy this product licence now? Returns {ok, reasons}
  function canUnlock(state, key) {
    const prod = P().get(key), reasons = [];
    if (P().isUnlocked(state, key)) return { ok: false, reasons: ['Already licensed'] };
    if (state.level < prod.level) reasons.push('Needs company level ' + prod.level + ' (you are level ' + state.level + ')');
    if (prod.minYear && state.t < prod.minYear * 12) reasons.push('Opens in year ' + (prod.minYear + 1) + ' of play (' + IT.reports.yearLabel(prod.minYear * 12) + ')');
    if (!IT.districts.canSell(state, key)) reasons.push('Needs a branch in ' + IT.districts.needsText(prod));
    if (prod.needsProduct && !prod.needsProduct.some(k => P().isUnlocked(state, k))) reasons.push('Sold alongside ' + prod.needsProduct.map(k => P().get(k).short).join(' or ') + ': buy one of those first');
    if (state.cash < licenceFee(state, prod)) reasons.push('Not enough cash for the licence fee');
    const capAfter = IT.reserves.capital(state) - licenceFee(state, prod);
    if (capAfter < prod.minCapital) reasons.push('Capital after paying the fee must be at least ' + IT.reports.rm(prod.minCapital));
    const lvl = IT.reserves.solvencyLevel(IT.reserves.solvencyRatio(state));
    if (lvl === 'breach') reasons.push('Regulator blocks new licences while you are below 100% solvency');
    return { ok: reasons.length === 0, reasons };
  }

  // the licence fee, less a voucher if you hold one (a level reward)
  const licenceFee = (state, prod) => Math.round(prod.licenceFee * (1 - (state.voucher || 0)));

  function unlock(state, key, force) {
    const chk = canUnlock(state, key);
    if (!force && !chk.ok) return chk;
    const prod = P().get(key), pr = state.products[key];
    if (!force) { const fee = licenceFee(state, prod); state.cash -= fee; state.finance.oneOffThisMonth += fee; delete state.voucher; }
    pr.active = true; pr.unlockedAt = state.t;
    pr.segments.forEach((seg, si) => { seg.price = P().marketPrice(state, key, si); });
    state.inbox.push({ t: state.t, kind: 'unlock', product: key, title: prod.name + ' licence granted', tip: key });
    IT.reserves.recompute(state);
    return { ok: true, reasons: [] };
  }

  IT.progression = { levelFor, nextThreshold, quarterAwards, yearAwards, applyPoints, canUnlock, unlock, licenceFee };
})(globalThis.IT = globalThis.IT || {});
