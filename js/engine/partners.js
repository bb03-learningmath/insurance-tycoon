/* =====================================================================
   PARTNERS - co-insurance, sales partners, the motor pool, buying a book
   (iteration 21)
   Analogy: a kenduri too big for one kitchen. Several caterers share it:
   one leads (plans the menu, deals with the host, earns a fee) and the
   others cook a share. Sales partners are the shops that sell your
   product for a cut. The motor pool is the whole street chipping in for
   the drivers nobody else will cover.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, R = () => IT.rng, P = () => IT.products;
  const PC = () => C().partners;
  const rm = x => IT.reports.rm(x);
  const big = x => x >= 1e9 ? 'RM ' + (x / 1e9).toFixed(1).replace(/\.0$/, '') + 'bn' : rm(x);   // RM 1.2bn, not RM 1200m
  const CAUSE = { marine: 'Cargo damaged on a shared risk', plant: 'Estate fire on a shared risk', eng: 'Works damaged on a shared risk', iar: 'Fire at a shared plant' };

  function ensure(state) {
    if (!state.partners) state.partners = { deals: [], past: [], offer: null, nextId: 1, lastOffer: -99, sales: {}, askId: null,
      pool: { levy: 0, losses: 0, years: [] }, books: [], bookOffer: null, lastBook: -99,
      stats: { lead: 0, follow: 0, pass: 0, prem: 0, claims: 0, asks: 0, left: 0 } };
    return state.partners;
  }
  const active = (state, d) => d.start <= state.t && state.t < d.end;
  const held = (state, k) => state.products[k] && state.products[k].active;

  // ---------------- co-insurance ----------------
  // premium of the shared risks for this month (called in turn step 3)
  function premium(state, ctx) {
    const s = ensure(state); let prem = 0, comm = 0;
    for (const d of s.deals) {
      if (!active(state, d) || !ctx.byProduct[d.p]) continue;
      const m = (d.prem + d.fee) / 12;
      prem += m; comm += d.prem / 12 * P().get(d.p).commission;   // the broker's commission on our share; no commission on the fee
      ctx.byProduct[d.p].premium += m; s.stats.prem += m;
    }
    return { premium: prem, commission: comm };
  }
  // claims on the shared risks (turn step 4, after the own claims)
  function claims(state, ctx) {
    const s = ensure(state), c = PC().coins;
    for (const d of s.deals) {
      if (!active(state, d) || !ctx.byProduct[d.p]) continue;
      const k = R().poisson(state, c.claimsPerYear / 12 * d.hidden);
      for (let j = 0; j < k; j++) {
        const frac = Math.min(c.lossCap, R().lognormal(state, c.lossMean, c.lossCv));
        const amt = d.si * frac * d.share;
        IT.claims.create(state, d.p, 0, amt, { shared: d.id, district: d.d, cause: CAUSE[d.p] || 'Loss on a shared risk', fraud: false, linked: true });
        d.claims += Math.round(amt); d.n++; s.stats.claims += amt;
      }
      ctx.happened += k;
    }
  }
  // claims that have happened on shared risks but are not reported yet (added to IBNR)
  function ibnr(state) {
    if (!state.partners) return 0;
    const c = PC().coins; let t = 0;
    for (const d of state.partners.deals) if (active(state, d)) t += d.si * d.share * c.lossMean * c.claimsPerYear / 12 * (P().get(d.p).reportLagMonths || 0);
    return t;
  }

  function makeOffer(state) {
    const s = ensure(state), c = PC().coins;
    const prods = c.products.filter(k => held(state, k));
    if (!prods.length) return null;
    const p = R().pick(state, prods), cl = R().pick(state, c.clients[p]), insurer = R().pick(state, c.insurers);
    const cap = Math.max(0, IT.reserves.capital(state));
    const raw = cap * (c.sizeOfCapital[0] + R().next(state) * (c.sizeOfCapital[1] - c.sizeOfCapital[0]));
    const si = nice(Math.min(c.maxSize, Math.max(c.minSize, raw)));
    const hidden = R().lognormal(state, 1, c.hiddenCv);
    const total = si * c.claimsPerYear * c.lossMean / c.targetLossRatio;
    s.offer = { p, client: cl[0], d: cl[1], insurer, si, hidden, total };
    s.lastOffer = state.t;
    return s.offer;
  }
  const nice = x => { const e = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / e) * e; };
  function offerTerms(o, role) {
    const c = PC().coins, r = c[role];
    const prem = Math.round(o.total * r.share), fee = role === 'lead' ? Math.round(o.total * (1 - r.share) * c.lead.feeOnOthers) : 0;
    return { share: r.share, prem, fee };
  }
  function accept(state, role) {
    const s = ensure(state), o = s.offer;
    if (!o) return null;
    const tm = offerTerms(o, role);
    const d = { id: s.nextId++, p: o.p, client: o.client, d: o.d, insurer: o.insurer, role, si: o.si, share: tm.share, prem: tm.prem, fee: tm.fee,
      hidden: o.hidden, start: state.t + 1, end: state.t + 1 + PC().coins.months, claims: 0, n: 0 };
    s.deals.push(d); s.offer = null; s.stats[role]++;
    return d;
  }

  // ---------------- sales partners ----------------
  function salesList() { return PC().sales; }
  function salesDef(id) { return PC().sales.find(x => x.id === id); }
  function salesAvailable(state, id) { const x = salesDef(id); return !!x && state.level >= x.minLevel && x.products.some(k => held(state, k)); }
  function signed(state, id) { return !!(state.partners && state.partners.sales[id]); }
  function canChange(state, id) { const r = ensure(state).sales[id], ch = ensure(state).salesChanged || {}; return state.t - (ch[id] != null ? ch[id] : -99) >= PC().changeEveryMonths; }
  function setSales(state, id, on) {
    const s = ensure(state);
    if (!salesDef(id) || !!s.sales[id] === !!on || !canChange(state, id) || (on && !salesAvailable(state, id))) return false;
    if (on) s.sales[id] = { since: state.t, add: salesDef(id).commissionAdd, lastAsk: state.t };
    else delete s.sales[id];
    (s.salesChanged = s.salesChanged || {})[id] = state.t;
    return true;
  }
  // share of the product's customers sold by the partner (in the long run)
  function partnerShare(x) { return 1 - 1 / x.newBiz; }
  // multiplier for dilemmas.modifier: more new customers, higher commission on the partner's products
  function modifier(state, k, key) {
    const s = state.partners;
    if (!s || (k !== 'newBiz' && k !== 'commission')) return 1;
    let v = 1;
    for (const id in s.sales) {
      const x = salesDef(id); if (!x || !x.products.includes(key)) continue;
      if (k === 'newBiz') v *= x.newBiz;
      // the extra commission is paid only on the policies the partner sells: the extra new customers it brings
      else { const base = P().get(key).commission; v *= (base + s.sales[id].add * partnerShare(x)) / base; }
    }
    return v;
  }

  // ---------------- motor pool (December) ----------------
  function motorPremium(state) {
    let s = 0;
    for (const k of PC().pool.products) if (held(state, k)) state.products[k].segments.forEach(seg => { s += IT.market.segmentPremium(seg) * 12; });
    return s;
  }
  function pool(state, out) {
    const s = ensure(state), cfg = PC().pool, mp = motorPremium(state);
    if (mp <= 0) return;
    const levy = Math.round(mp * cfg.levy);
    const loss = R().next(state) < cfg.lossChance ? Math.round(mp * cfg.lossShare) : 0;
    const amt = levy + loss;
    state.cash -= amt; state.finance.oneOffThisMonth = (state.finance.oneOffThisMonth || 0) + amt;
    s.pool.levy += levy; s.pool.losses += loss;
    s.pool.years.push({ t: state.t, levy, loss }); if (s.pool.years.length > 40) s.pool.years.shift();
    state.inbox.push({ t: state.t, kind: 'note', title: loss ? 'Motor pool: yearly levy and a pool loss' : 'Motor pool: yearly levy',
      body: 'Every motor insurer pays into the industry pool that covers drivers nobody wants to insure alone. Your levy this year: ' + rm(levy) + '.' +
        (loss ? ' The pool also had a bad year and asked each member for its share of the loss: ' + rm(loss) + '.' : '') });
    out.pool = { levy, loss };
  }

  // ---------------- buying another insurer's customers ----------------
  function makeBookOffer(state) {
    const s = ensure(state), b = PC().book;
    const prods = b.products.filter(k => held(state, k) && P().productPolicies(state, k) > 0);
    if (!prods.length) return null;
    const p = R().pick(state, prods), any = R().pick(state, b.sellers);
    const seller = (IT.rivals && IT.rivals.struggling(state)) || any;   // a rival losing money sells first
    const own = P().productPolicies(state, p);
    const n = Math.max(b.minPolicies, Math.round(own * (b.share[0] + R().next(state) * (b.share[1] - b.share[0]))));
    let w = 0, mp = 0;
    state.products[p].segments.forEach((seg, si) => { const c = P().policiesIn(seg); w += c; mp += c * P().marketPrice(state, p, si); });
    const avg = w > 0 ? mp / w : P().marketPrice(state, p, 0);
    const prem = Math.round(n * avg * b.priceVsMarket), cost = Math.round(prem * b.priceOfPremium);
    s.bookOffer = { p, seller, n, prem, cost };
    s.lastBook = state.t;
    return s.bookOffer;
  }
  function buyBook(state) {
    const s = ensure(state), o = s.bookOffer;
    if (!o) return false;
    s.bookOffer = null;
    if (state.cash < o.cost) { state.inbox.push({ t: state.t, kind: 'note', title: 'Purchase cancelled', body: 'There was not enough cash to pay ' + rm(o.cost) + '.' }); return false; }
    state.cash -= o.cost; state.finance.oneOffThisMonth = (state.finance.oneOffThisMonth || 0) + o.cost;
    const pr = state.products[o.p], before = P().productPolicies(state, o.p), b = PC().book;
    const own = pr.segments.map(seg => P().policiesIn(seg)), tot = own.reduce((a, x) => a + x, 0) || 1;
    let left = o.n;
    pr.segments.forEach((seg, si) => {
      const ns = si === pr.segments.length - 1 ? left : Math.round(o.n * own[si] / tot); left -= ns;
      const price = Math.round(P().marketPrice(state, o.p, si) * b.priceVsMarket);
      for (let m = 0; m < 12; m++) {
        const add = Math.floor(ns / 12) + (m < ns % 12 ? 1 : 0);
        if (add <= 0) continue;
        const total = seg.counts[m] + add;
        seg.prices[m] = Math.round((seg.prices[m] * seg.counts[m] + price * add) / total);
        seg.counts[m] = total;
      }
      seg.joinedTotal = (seg.joinedTotal || 0) + ns;
    });
    IT.districts.mixIn(state, o.p, before, o.n);
    s.books.push({ t: state.t, p: o.p, seller: o.seller, n: o.n, cost: o.cost });
    if (IT.rivals) IT.rivals.sold(state, o.seller, o.prem);
    return true;
  }

  // ---------------- monthly hook (turn.js, after the bug checks) ----------------
  function afterMonth(state, out, rec) {
    const s = ensure(state);
    if (state.flags.gameOver) return;
    // finished deals move to the history list
    s.deals = s.deals.filter(d => { if (d.end <= state.t + 1) { s.past.push(d); if (s.past.length > 20) s.past.shift(); return false; } return true; });
    if (state.t % 12 === 11) pool(state, out);
    if (state.dilemma) return;
    const c = PC().coins;
    // 1. a co-insurance offer
    if (s.deals.length < c.maxActive && state.t - s.lastOffer >= c.minGapMonths && c.products.some(k => held(state, k)) && R().next(state) < c.monthlyChance) {
      if (coinsCard(state, rec)) { out.dilemma = state.dilemma; return; }
    }
    // 2. a sales partner asks for a bigger cut
    for (const id of Object.keys(s.sales)) {
      const r = s.sales[id], x = salesDef(id);
      if (state.t - r.lastAsk < PC().askAfterMonths || r.add + PC().askAdd > x.commissionAdd + PC().maxAdd) continue;
      if (R().next(state) >= PC().askChance) continue;
      r.lastAsk = state.t; s.askId = id; s.stats.asks++;
      IT.dilemmas.makePending(state, IT.dilemmas.def('partner_ask'), rec, { partner: x.name });
      out.dilemma = state.dilemma; return;
    }
    // 3. a struggling insurer offers its customers
    const b = PC().book;
    if (state.level >= b.minLevel && state.t - s.lastBook >= b.cooldownMonths && R().next(state) < b.monthlyChance) {
      const o = makeBookOffer(state);
      if (o) {
        IT.dilemmas.makePending(state, IT.dilemmas.def('buy_book'), rec, { seller: o.seller, prod: P().get(o.p).short.toLowerCase(), n: o.n.toLocaleString('en-US'), prem: rm(o.prem), cost: rm(o.cost) });
        out.dilemma = state.dilemma;
      }
    }
  }
  // a co-insurance offer as a decision card
  function coinsCard(state, rec) {
    const o = makeOffer(state);
    if (!o) return null;
    const L = offerTerms(o, 'lead'), Fo = offerTerms(o, 'follow');
    return IT.dilemmas.makePending(state, IT.dilemmas.def('coins_offer'), rec, { client: cap1(o.client), si: big(o.si), insurer: o.insurer,
      leadShare: Math.round(L.share * 100) + '%', leadPrem: rm(L.prem), followShare: Math.round(Fo.share * 100) + '%', followPrem: rm(Fo.prem) });
  }
  const cap1 = t => t.charAt(0).toUpperCase() + t.slice(1);

  // effects of decision card choices (config: act 'partners:...')
  function act(state, what) {
    const s = ensure(state);
    if (what === 'lead' || what === 'follow') accept(state, what);
    else if (what === 'pass') { s.offer = null; s.stats.pass++; }
    else if (what === 'raise') { const r = s.sales[s.askId]; if (r) r.add += PC().askAdd; s.askId = null; }
    else if (what === 'leave') { if (s.askId) { s.stats.left++; delete s.sales[s.askId]; (s.salesChanged = s.salesChanged || {})[s.askId] = state.t; } s.askId = null; }
    else if (what === 'buy') buyBook(state);
  }

  IT.partners = { ensure, premium, claims, ibnr, makeOffer, coinsCard, offerTerms, accept, salesList, salesDef, salesAvailable, signed, partnerShare, canChange, setSales, modifier,
    motorPremium, pool, makeBookOffer, buyBook, afterMonth, act, active };
})(globalThis.IT = globalThis.IT || {});
