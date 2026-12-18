/* =====================================================================
   MARKET - how customers react to your prices
   Analogy: a food stall. Charge less than the stall next door and the
   queue grows; charge more and regulars drift away when their meal
   (policy) comes up for renewal.
   Customers are kept in 12 "renewal month" groups (cohorts) per segment.
   Each cohort pays the price it signed up / renewed at, so a price change
   only reaches everyone after a full year of renewals - like real life.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products, R = () => IT.rng;

  function satFactor(state, effect) { return 1 + effect * (state.satisfaction - 50) / 50; }

  function reach(state) { return 1 + C().market.reachPerLevel * (state.level - 1); }

  // Expected new customers per month at this price (before seasonal swings)
  // Rivals' prices and the size of your office: the same for every product, so worked out once a month
  const outsideMemo = new WeakMap();
  function outside(state) {
    const m = outsideMemo.get(state), office = state.office || 0;
    if (m && m.t === state.t && m.office === office && m.rv === state.rivals) return m.v;
    const v = IT.rivals.newBizFactor(state) * IT.ladder.officeBoost(state);
    outsideMemo.set(state, { t: state.t, office, rv: state.rivals, v });
    return v;
  }

  function newRate(state, key, si, price) {
    const prod = P().get(key), seg = prod.segments[si];
    const mkt = P().marketPrice(state, key, si);
    const priceEffect = Math.pow(mkt / Math.max(1, price), prod.elasticity);
    return prod.newPerMonth * seg.share * reach(state) * priceEffect * satFactor(state, C().satisfaction.newBusinessEffect) * IT.dilemmas.modifier(state, 'newBiz', key) * IT.events.newBizFactor(state, key) * IT.districts.reach(state, key) * (state.ops ? state.ops.salesFactor : 1) * outside(state) * (prod.takaful ? IT.takaful.loyalty(state, 'newBiz') : 1);
  }

  // Chance an existing customer renews at this price
  function retentionRate(state, key, si, price) {
    const prod = P().get(key);
    const mkt = P().marketPrice(state, key, si);
    const priceEffect = Math.pow(mkt / Math.max(1, price), prod.elasticity * 0.6);
    const r = prod.retention * priceEffect * satFactor(state, C().satisfaction.retentionEffect) * IT.dilemmas.modifier(state, 'retention', key) * (prod.takaful ? IT.takaful.loyalty(state, 'retention') : 1);
    return Math.max(0, Math.min(C().market.maxRetention, r));
  }

  // One month of customers joining and leaving, for every active product.
  function step(state) {
    const month = state.t % 12, yearIndex = Math.floor(state.t / 12);
    for (const key of P().activeKeys(state)) {
      const prod = P().get(key), pr = state.products[key];
      const salesSeason = prod.salesSeasonal ? P().seasonFactor(prod, month, yearIndex) : 1;
      const before = P().productPolicies(state, key);
      let leftAll = 0, joinedAll = 0;
      pr.segments.forEach((seg, si) => {
        const price = seg.price;
        // remember price changes, so the register can show how customers reacted
        if (seg.lastPrice == null) seg.lastPrice = price;
        if (price !== seg.lastPrice) {
          const h = seg.hist, sum = a => (a || []).slice(-3).reduce((x, y) => x + y, 0);
          state.priceLog = state.priceLog || [];
          state.priceLog.push({ t: state.t, p: key, s: si, from: seg.lastPrice, to: price,
            before: { joined: sum(h.joined), left: sum(h.left), due: sum(h.due) }, after: { joined: 0, left: 0, due: 0, months: 0 } });
          if (state.priceLog.length > 80) state.priceLog.shift();
          seg.lastPrice = price;
        }
        // 1) renewals: this month's cohort decides whether to stay
        const due = seg.counts[month];
        const stay = R().binomial(state, due, retentionRate(state, key, si, price));
        // 2) new customers
        const joined = R().poisson(state, newRate(state, key, si, price) * salesSeason);
        seg.counts[month] = stay + joined;
        seg.prices[month] = price;               // everyone in this cohort now pays today's price
        seg.joined = joined; seg.left = due - stay; seg.renewed = stay; seg.due = due;
        leftAll += due - stay; joinedAll += joined;
        seg.joinedTotal = (seg.joinedTotal || 0) + joined;
        seg.leftTotal = (seg.leftTotal || 0) + (due - stay);
        // last 12 months of movements (older saves start these empty)
        ['joined', 'left', 'due'].forEach(k => {
          const arr = seg.hist[k] || (seg.hist[k] = []);
          arr.push(k === 'joined' ? joined : k === 'left' ? due - stay : due);
          if (arr.length > 12) arr.shift();
        });
        // fill in the 3 months after each recent price change
        (state.priceLog || []).forEach(e => {
          if (e.p === key && e.s === si && e.after.months < 3 && state.t >= e.t) {
            e.after.joined += joined; e.after.left += due - stay; e.after.due += due; e.after.months++;
          }
        });
      });
      // where the customers live: newcomers come from the open districts
      IT.districts.mixIn(state, key, before - leftAll, joinedAll);
    }
  }

  // Premium collected this month for one segment (customers pay monthly)
  function segmentPremium(seg) {
    let s = 0; for (let i = 0; i < 12; i++) s += seg.counts[i] * seg.prices[i];
    return s / 12;
  }

  // Live preview for the pricing desk: a calm, average projection of the next 12 months.
  function preview(state, key, si, price) {
    const prod = P().get(key), seg = state.products[key].segments[si];
    const counts = seg.counts.slice(), prices = seg.prices.slice();
    const r = retentionRate(state, key, si, price), nr = newRate(state, key, si, price);
    const cost = P().expectedClaimCost(state, key, si);
    let premium = 0, policyMonths = 0;
    for (let k = 0; k < 12; k++) {
      const m = (state.t + k) % 12;
      counts[m] = counts[m] * r + nr; prices[m] = price;
      for (let i = 0; i < 12; i++) { premium += counts[i] * prices[i] / 12; policyMonths += counts[i]; }
    }
    const claims = cost * policyMonths / 12;
    const expenses = premium * prod.commission + policyMonths * C().expenses.staffPerPolicyPerMonth;
    const policiesEnd = counts.reduce((a, b) => a + b, 0);
    // a likely range for a real year (two years in three): seasons and shocks lift the average,
    // and chance spreads it - more for small groups with few, big claims
    const M = C().market, sev = P().expectedSeverity(prod) * state.market[key].claimIndex;
    const nClaims = Math.max(0.5, claims / Math.max(1, sev));
    const spread = Math.sqrt((1 + Math.pow(prod.sev.cv * (M.previewSevSpread || 1), 2)) / nClaims + Math.pow(M.previewBaseSpread || 0, 2)
      + Math.pow(C().luck ? C().luck.yearLuck.sd : 0, 2));   // a good or bad year (iteration 27)
    const lr = premium > 0 ? claims / premium : 0, mid = lr * (1 + (M.previewShock || 0));
    return {
      lrLow: Math.max(0, mid * (1 - spread)), lrMid: mid, lrHigh: mid * (1 + spread), expectedClaims: nClaims,
      policiesNow: P().policiesIn(seg), policiesEnd: Math.round(policiesEnd),
      newPerMonth: nr, retention: r, premium, claims, expenses, profit: premium - claims - expenses,
      lossRatio: premium > 0 ? claims / premium : 0, market: P().marketPrice(state, key, si), costPerPolicy: cost
    };
  }

  IT.market = { step, newRate, retentionRate, segmentPremium, preview };
})(globalThis.IT = globalThis.IT || {});
