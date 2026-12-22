/* =====================================================================
   BOT - simple rules a sensible manager would follow
   Used by: fast-forward autopilot (prices only), the headless simulator
   and the preset generator (prices + licences + reinsurance).
   Pricing rule in plain words:
     "Look at the claims we've seen (trusting them more when there are
      lots), blend with what the actuary expects, and nudge the price
      up if claims eat too much of the premium, down if we are fat."
   ===================================================================== */
(function (IT) {
  'use strict';
  const P = () => IT.products;

  function segmentLossRatio(state, key, si) {
    const prod = P().get(key), seg = state.products[key].segments[si];
    const prem = seg.hist.prem.reduce((a, b) => a + b, 0);
    const claims = seg.hist.claims.reduce((a, b) => a + b, 0);
    const expected = P().expectedClaimCost(state, key, si) / Math.max(1, seg.price);
    const expectedCount = P().policiesIn(seg) * prod.freq * prod.segments[si].risk * seg.hist.prem.length / 12;
    const w = prem > 0 ? Math.min(0.7, Math.sqrt(expectedCount / 400)) : 0;
    const observed = prem > 0 ? claims / prem : expected;
    return { blended: w * observed + (1 - w) * expected, observed, expected, weight: w };
  }

  function adjustPrices(state, style) {
    style = style || 'sensible';
    for (const key of P().activeKeys(state)) {
      const prod = P().get(key);
      state.products[key].segments.forEach((seg, si) => {
        const mkt = P().marketPrice(state, key, si);
        if (style === 'reckless') { seg.price = Math.round(mkt * 0.72); return; }
        if (style === 'hold') return;
        const lr = segmentLossRatio(state, key, si).blended;
        const target = prod.marketLossRatio;
        let price = seg.price;
        if (lr > target * 1.08) price *= 1.05;
        else if (lr < target * 0.85) price *= 0.98;
        // the news said claim costs jumped (since the last review): raise the price by the same amount
        if (state.luck) IT.luck.recentJumps(state, key, 12).forEach(j => { if (j.t > (state.luck.botSeen == null ? -1 : state.luck.botSeen)) price *= 1 + j.pct; });
        price = Math.max(mkt * 0.9, Math.min(mkt * 1.35, price));
        seg.price = Math.round(price);
      });
    }
    // remember which claim cost jumps the bot has already priced in
    const lk = state.luck;
    if (lk && lk.jumps.length) lk.botSeen = lk.jumps[lk.jumps.length - 1].t;
  }

  // Licences and reinsurance (used by simulator and preset generator, not by autopilot)
  function planActions(state, style) {
    style = style || 'sensible';
    const did = [];
    // level rewards: the first of the three, unless the simulator asks for another way of choosing
    IT.ladder.waiting(state).forEach(w => { const n = w.options.length, i = IT.bot.pick === 'mixed' ? w.level % n : Math.min(n - 1, IT.bot.pick || 0); IT.ladder.pick(state, w.level, w.options[i].id); });
    // board goals: as the board set them, unless the simulator asks for 'hard' (all harder) or 'easy' (the ones easiest to keep)
    if (IT.bot.goals && IT.board.canChoose(state)) {
      const O = IT.board.offers(state), order = ['cr', 'licence', 'growth', 'solv', 'sat', 'rank', 'district'], n = O.filter(o => o.on).length;
      IT.board.choose(state, IT.bot.goals === 'hard' ? O.filter(o => o.on).map(o => ({ k: o.k, hard: !!o.hard })) : O.slice().sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k)).slice(0, n).map(o => ({ k: o.k })));
    }
    if (style === 'reckless') return did;
    if (IT.reinsurance.isAvailable(state)) {
      // sensible: basic cover, upgraded to strong once home insurance (very flood-exposed) is sold.
      // Not when capital is thin: strong cover costs more each month, which thins capital further.
      const want = style === 'sensible' && P().isUnlocked(state, 'home') && IT.reinsurance.optionAvailable(state, 'strong') ? 'strong' : 'basic';
      if (state.reinsurance !== want && (state.reinsurance === 'none' || style === 'sensible')) { state.reinsurance = want; did.push('reinsurance:' + want); }
    }
    // investments: the bot uses Balanced once it is available (the simulator can ask for another style)
    const wantInv = IT.bot.investStyle || 'balanced';
    // reserve strength: normal (the simulator can test cautious or optimistic)
    const wantRes = IT.bot.reserveStrength || 'normal';
    if (IT.oversight && IT.oversight.strength(state).id !== wantRes && IT.oversight.setStrength(state, wantRes)) { IT.reserves.recompute(state); did.push('reserves:' + wantRes); }
    // staff: auto-staff by default; 'lean' or 'generous' run the teams by hand at 80% or 130% of what auto-staff would pick
    const sm = IT.bot.staff || 'auto';
    if (IT.ops && sm !== 'auto') {
      IT.ops.setAuto(state, false);
      const f = sm === 'lean' ? 0.8 : 1.3;
      IT.ops.TEAMS.forEach(k => IT.ops.setTeam(state, k, Math.ceil(IT.ops.target(state, k) * f)));
    }
    // IT: buy the next system when it costs under 3% of capital and the cushion is comfortable
    const nx = IT.ops && IT.ops.nextIT(state);
    if (IT.bot.buyIT !== false && nx && nx.cost < 0.03 * IT.reserves.capital(state) && IT.reserves.solvencyRatio(state) > 1.8 && IT.ops.buyIT(state)) did.push('it');
    // sales partners: sign one (the car dealers) once it is available; 'none' signs nobody
    const wantP = IT.bot.salesPartner || 'dealers';
    if (IT.partners && wantP !== 'none' && !Object.keys(IT.partners.ensure(state).sales).length && IT.partners.salesAvailable(state, wantP) && IT.partners.setSales(state, wantP, true)) did.push('partner:' + wantP);
    // takaful: the defaults (25% fee, 70% of a surplus to customers, standard retakaful) unless the simulator asks for others
    if (IT.takaful && IT.takaful.active(state)) {
      const t = IT.takaful.ensure(state);
      if (IT.bot.tkFee && t.fee !== IT.bot.tkFee && IT.takaful.setFee(state, IT.bot.tkFee)) did.push('tkfee');
      if (IT.bot.tkShare && t.share !== IT.bot.tkShare && IT.takaful.setShare(state, IT.bot.tkShare)) did.push('tkshare');
      if (IT.bot.retakaful && t.re !== IT.bot.retakaful && IT.takaful.setRetakaful(state, IT.bot.retakaful)) did.push('retakaful');
    }
    if (IT.investments && IT.investments.style(state).id !== wantInv && IT.investments.setStyle(state, wantInv)) did.push('invest:' + wantInv);
    for (const prod of P().list().slice().sort((a, b) => a.level - b.level)) {
      if (P().isUnlocked(state, prod.key) || prod.level > state.level || (prod.minYear && state.t < prod.minYear * 12)) continue;
      if (!IT.districts.canSell(state, prod.key)) continue;   // its districts aren't open yet
      if (prod.needsProduct && !prod.needsProduct.some(k => P().isUnlocked(state, k))) continue;
      const chk = IT.progression.canUnlock(state, prod.key);
      const capAfter = IT.reserves.capital(state) - IT.progression.licenceFee(state, prod);
      if (chk.ok && capAfter >= prod.minCapital * 1.1) { IT.progression.unlock(state, prod.key); did.push('unlock:' + prod.key); }
      break; // buy in ladder order, one at a time
    }
    // districts: the default order (the order in the config), one at a time, only with capital to spare
    if (style === 'sensible' && IT.districts.permits(state).free > 0) {
      const d = IT.districts.list().find(x => !IT.districts.isOpen(state, x.key));
      if (d && IT.districts.canOpen(state, d.key).ok && IT.reserves.capital(state) - d.fee >= d.minCapital * 1.2
          && IT.reserves.solvencyRatio(state) >= 2) { IT.districts.open(state, d.key); did.push('district:' + d.key); }
    }
    return did;
  }

  IT.bot = { adjustPrices, planActions, segmentLossRatio, investStyle: 'balanced', reserveStrength: 'normal', salesPartner: 'dealers', staff: 'auto' };
})(globalThis.IT = globalThis.IT || {});
