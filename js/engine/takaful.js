/* =====================================================================
   TAKAFUL - the participants' risk fund (iteration 25)
   Analogy: a kampung savings pot. Neighbours put money into a shared pot
   to help whoever has a bad day. You are paid a fee to look after the pot,
   but the pot is theirs, not yours.
   Each month, for every takaful product:
     contributions -> the wakalah fee goes to the company (company income;
                      the company pays agents and staff out of it)
                   -> the rest goes into the fund
     the fund pays: claims (after retakaful) and the retakaful contribution
     the fund earns: returns on Shariah-compliant investments (sukuk)
   If the fund holds less than it owes claimants, the company lends it the
   difference with no interest (qard). Each December a surplus first repays
   the qard, then is shared between the participants (a refund) and the
   company (a performance fee). A bigger refund keeps and wins customers.
   The fund's money and claims are kept apart from the company's: they are
   not in the company's cash, reserves, combined ratio or capital.
   Simplified: rules vary between takaful operators and scholars.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products, R = () => IT.rng;
  const TC = () => C().takaful;

  // Which products are takaful (cached per config)
  let keyCache = null, keySrc = null;
  function keys() {
    if (keySrc !== C().products) { keySrc = C().products; keyCache = C().products.filter(p => p.takaful).map(p => p.key); keySet = {}; keyCache.forEach(k => { keySet[k] = true; }); }
    return keyCache;
  }
  let keySet = {};
  function isTakaful(key) { keys(); return keySet[key] === true; }

  function ensure(state) {
    if (!state.takaful) state.takaful = { fee: TC().fee, share: TC().share, re: TC().retakafulDefault, fund: 0, reserves: 0, qard: 0,
      feeAt: -99, shareAt: -99, refundRate: 0, refundUntil: -1, year: blankYear(), log: [] };
    return state.takaful;
  }
  function blankYear() { return { contrib: 0, fee: 0, paid: 0, re: 0, inv: 0, lent: 0 }; }
  const active = state => keys().some(k => P().isUnlocked(state, k));
  const option = state => TC().retakaful.find(o => o.id === ensure(state).re) || TC().retakaful[0];

  // ---- the player's levers (each at most once a year) ----
  const canChange = (state, what) => state.t - ensure(state)[what + 'At'] >= TC().changeEveryMonths;
  function setFee(state, v) {
    const t = ensure(state);
    if (!TC().fees.includes(v) || t.fee === v || !canChange(state, 'fee')) return false;
    t.fee = v; t.feeAt = state.t; return true;
  }
  function setShare(state, v) {
    const t = ensure(state);
    if (!TC().shares.includes(v) || t.share === v || !canChange(state, 'share')) return false;
    t.share = v; t.shareAt = state.t; return true;
  }
  function setRetakaful(state, id) {
    const t = ensure(state);
    if (!TC().retakaful.some(o => o.id === id) || t.re === id) return false;
    t.re = id; return true;
  }

  // ---- retakaful: what it pays back on one takaful claim (like reinsurance, with its own event tally) ----
  function recover(state, claim) {
    const o = option(state);
    if (!o.share) return 0;
    const perClaim = o.share * Math.min(o.limit, Math.max(0, claim.amt - o.retention));
    let cat = 0;
    if (claim.ev) {
      const ev = state.events.active.find(e => e.uid === claim.ev);
      if (ev) {
        const before = ev.tkGross || 0, after = before + (claim.amt - perClaim);
        const layer = x => Math.min(o.catLimit, Math.max(0, x - o.catRetention));
        cat = o.share * (layer(after) - layer(before));
        ev.tkGross = after;
      }
    }
    return Math.round(Math.min(claim.amt, perClaim + cat));
  }

  // The fund owes: estimates on reported takaful claims (these products have no reporting delay)
  function claimsOwed(state) {
    if (!keys().some(k => state.products[k] && state.products[k].active)) return 0;   // no takaful licence: nothing to scan
    let s = 0;
    const open = state.claims.open;
    for (let i = 0; i < open.length; i++) { const c = open[i]; if ((c.st === 'O' || c.st === 'I') && keySet[c.p] === true) s += c.est; }
    return s;
  }

  // Contributions over the last 12 months (a younger fund: scaled up to a year)
  function contrib12(state) {
    const M = state.history.months.slice(-12).filter(m => m.contrib);
    if (!M.length) return ensure(state).year.contrib * 12 / Math.max(1, (state.t % 12) + 1);
    return M.reduce((a, m) => a + m.contrib, 0) * 12 / M.length;
  }

  // A refund brings customers: x(1 + refund rate x newBiz) for new customers, smaller for renewals
  function loyalty(state, kind) {
    const t = state.takaful;
    if (!t || !t.refundRate || state.t > t.refundUntil) return 1;
    const F = TC().refund;
    return kind === 'newBiz' ? 1 + Math.min(F.maxNewBiz, t.refundRate * F.newBiz) : 1 + Math.min(F.maxRetention, t.refundRate * F.retention);
  }

  // The company's capital backs the fund (it must be able to lend a qard)
  function capitalCharge(state) { return state.takaful && active(state) ? TC().capitalCharge * contrib12(state) : 0; }

  // ---- one month (turn.js, after claims are paid). `contrib`: this month's takaful contributions.
  // Returns what moved, and `flow`: money between the fund and the company apart from the fee
  // (+ a qard repaid or a performance fee, - a qard lent). The company's capital moves by uw + investments + flow.
  function step(state, ctx, contrib, out) {
    const t = ensure(state), y = t.year;
    const res = { contrib, fee: 0, paid: ctx.tkPaid || 0, re: 0, inv: 0, lent: 0, repaid: 0, opShare: 0, refund: 0, flow: 0 };
    if (contrib <= 0 && t.fund === 0 && t.qard === 0 && !res.paid && !active(state)) return res;
    res.fee = contrib * t.fee;
    const o = option(state);
    keys().forEach(k => { const b = ctx.byProduct[k]; if (b) res.re += b.premium * (o.cost[k] || 0); });
    // the fund's money is invested in sukuk and Shariah-approved shares
    if (t.fund > 0) {
      const I = TC().invest;
      res.inv = Math.round(t.fund * (I.mean / 12 + I.sd / Math.sqrt(12) * R().normal(state)));
    }
    t.fund += contrib - res.fee - res.paid - res.re + res.inv;
    t.reserves = claimsOwed(state);
    // short of money: the company lends a qard (no interest)
    const short = t.reserves - t.fund;
    if (short > 0) {
      res.lent = Math.round(short + TC().qardBuffer * contrib12(state));
      t.fund += res.lent; t.qard += res.lent; state.cash -= res.lent; res.flow -= res.lent;
    }
    y.contrib += contrib; y.fee += res.fee; y.paid += res.paid; y.re += res.re; y.inv += res.inv; y.lent += res.lent;
    if (state.t % 12 === 11) yearEnd(state, res, out);
    t.fund = Math.round(t.fund);
    return res;
  }

  // December: share the surplus
  function yearEnd(state, res, out) {
    const t = state.takaful, y = t.year, c12 = contrib12(state);
    const spare = t.fund - t.reserves - TC().cushion * c12;
    if (spare > 0 && t.qard > 0) {
      res.repaid = Math.round(Math.min(spare, t.qard));
      t.qard -= res.repaid; t.fund -= res.repaid; state.cash += res.repaid; res.flow += res.repaid;
    }
    const rest = spare - res.repaid;
    if (rest > 0) {
      res.refund = Math.round(rest * t.share);
      res.opShare = Math.round(rest - res.refund);
      t.fund -= res.refund + res.opShare; state.cash += res.opShare; res.flow += res.opShare;
    }
    const paidIn = state.history.months.slice(-11).filter(m => m.contrib > 0).length === 11 ? y.contrib : c12;   // a full year: the same contributions the table shows
    t.refundRate = paidIn > 0 ? res.refund / paidIn : 0;
    t.refundUntil = state.t + TC().refund.months;
    const entry = { year: Math.floor(state.t / 12), contrib: Math.round(y.contrib), fee: Math.round(y.fee), paid: Math.round(y.paid), re: Math.round(y.re),
      inv: Math.round(y.inv), lent: Math.round(y.lent), repaid: res.repaid, refund: res.refund, opShare: res.opShare,
      fund: Math.round(t.fund), owed: Math.round(t.reserves), qard: Math.round(t.qard), feeRate: t.fee, share: t.share };
    if (y.contrib > 0 || entry.qard > 0) {
      t.log.push(entry);
      if (t.log.length > 40) t.log.shift();
      res.year = entry; if (out) out.takafulYear = entry;
      if (res.refund > 0) IT.events.addNews(state, state.meta.companyName + ' shares a takaful surplus: ' + IT.reports.rm(res.refund) + ' back to its participants', 'good');
      else if (y.lent > 0) IT.events.addNews(state, state.meta.companyName + ' lends its takaful fund ' + IT.reports.rm(y.lent) + ' after a costly year', 'shock');
    }
    t.year = blankYear();
  }

  // ---- Shariah committee decision cards ----
  // shares: about 30% of the fund is in shares, and a forced sale loses 2% of the fund; a hibah is 1% of a year's contributions
  function cardData(state) {
    const t = ensure(state), rm = IT.reports.rm;
    return { held: rm(t.fund * 0.3), loss: rm(t.fund * 0.02), gift: rm(contrib12(state) * 0.01) };
  }
  function act(state, what) {
    const t = ensure(state);
    if (what === 'sell') t.fund = Math.round(t.fund - Math.max(0, t.fund * 0.02));
    if (what === 'hibah') t.fund = Math.round(t.fund - contrib12(state) * 0.01);
  }

  // Bug checks: the fund's numbers are real, it holds at least what it owes after each month
  function check(state, flag) {
    const t = state.takaful; if (!t) return;
    ['fund', 'reserves', 'qard'].forEach(k => { if (typeof t[k] !== 'number' || !isFinite(t[k])) flag('NAN', 'Takaful ' + k + ' is not a valid number'); });
    if (t.qard < 0) flag('TAKAFUL', 'The qard owed by the fund is negative');
    if (t.fund < t.reserves - 2) flag('TAKAFUL', 'The takaful fund holds less than it owes claimants and no qard was lent');
    if (Math.abs(claimsOwed(state) - t.reserves) > 2) flag('TAKAFUL', 'The fund\'s reserves do not match its open claims');
  }

  IT.takaful = { keys, isTakaful, ensure, active, option, canChange, setFee, setShare, setRetakaful, recover, claimsOwed, contrib12,
    loyalty, capitalCharge, step, check, cardData, act };
})(globalThis.IT = globalThis.IT || {});
