/* =====================================================================
   SIGN-OFF - big claims that need the CEO's signature (iteration 34)
   Analogy: a shop's manager may refund RM 20 at the counter, but a
   RM 2,000 refund needs the owner. A few times a year the claims manager
   brings you one big claim with two clues, and you choose:
     pay it now, send an investigator (costs a fee and takes longer, but
     may prove fraud), or offer a lower amount.
   You never see whether a claim is really false: the clues only lean one
   way. The truth comes out when the claim is closed.
   If you play on without deciding, the claims manager decides.

   state.signoff = { pending: { id, t, clues }, log: [ one row per claim ] }
   a log row: { id, t, p, ask, ch: 'pay'|'inv'|'offer'|'desk', auto, cost, ok, off, out, saved, at }
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products, R = () => IT.rng;
  const S = () => C().signoff;
  const LOG_KEEP = 40;

  function ensure(state) { return state.signoff || (state.signoff = { pending: null, log: [] }); }
  const asked = c => c.est + c.rec;                       // what the customer asks for, as far as we can tell
  const find = (state, id) => state.claims.open.find(c => c.id === id) || state.claims.closed.find(c => c.id === id) || null;
  const recover = (state, c) => IT.takaful && IT.takaful.isTakaful(c.p) ? IT.takaful.recover(state, { amt: c.amt, ev: c.ev || 0 }) : IT.reinsurance.recover(state, { amt: c.amt, ev: c.ev || 0 });

  // how big a claim must be before it needs your signature: grows with the company
  function limit(state) {
    const m = state.history.months[state.history.months.length - 1];
    return Math.max(S().minClaim, (m ? m.premium : 0) * S().premiumShare);
  }

  // two different clues; each one leans the right way most of the time
  function clues(state, c) {
    const n = S().clues.bad.length, g = S().clues.good.length, out = [];
    const used = { bad: {}, good: {} };
    for (let i = 0; i < 2; i++) {
      const bad = R().next(state) < (c.fraud ? S().clueFraud : S().clueHonest), k = bad ? 'bad' : 'good';
      let j = R().int(state, bad ? n : g);
      if (used[k][j]) j = (j + 1) % (bad ? n : g);
      used[k][j] = 1; out.push([k, j]);
    }
    return out;
  }

  // End of the month: maybe one big new claim comes to your desk
  function roll(state, out) {
    const so = ensure(state), cfg = S();
    if (state.flags.gameOver || so.pending || state.dilemma || state.t < cfg.firstMonth) return null;
    const last = so.log[so.log.length - 1];
    if (last && state.t - last.t < cfg.minGapMonths) return null;
    if (R().next(state) >= cfg.monthlyChance) return null;
    const lim = limit(state);
    // the claims manager brings the biggest one, but a claim that smells wrong needs less money to reach you
    let best = null, bestV = 0;
    for (const c of state.claims.open) {
      if (c.rep !== state.t || (c.st !== 'O' && c.st !== 'I') || c.sh || c.due <= state.t) continue;
      const v = asked(c) * (c.inv ? cfg.flaggedWeight : 1);
      if (v >= lim && v > bestV) { best = c; bestV = v; }
    }
    if (!best) return null;
    so.pending = { id: best.id, t: state.t, clues: clues(state, best) };
    return (out.signoff = so.pending);
  }

  const fee = (state, c) => Math.round(Math.max(S().investigate.feeMin, asked(c) * S().investigate.feeShare) / 50) * 50;

  // Decide: ch = 'pay' | 'inv' | 'offer'
  function choose(state, ch, auto) {
    const so = ensure(state), pend = so.pending;
    if (!pend || !['pay', 'inv', 'offer', 'desk'].includes(ch)) return null;
    const c = state.claims.open.find(x => x.id === pend.id);
    so.pending = null;
    if (!c) return null;
    const cfg = S(), row = { id: c.id, t: pend.t, p: c.p, ask: asked(c), ch, clues: pend.clues };
    if (auto) row.auto = 1;
    if (ch === 'pay') {
      c.inv = false; c.st = 'O'; c.due = state.t;           // paid this month
      state.satisfaction = Math.min(100, state.satisfaction + cfg.pay.sat);
    } else if (ch === 'inv') {
      row.cost = fee(state, c);
      state.cash -= row.cost; state.finance.oneOffThisMonth = (state.finance.oneOffThisMonth || 0) + row.cost;
      if (!c.inv) c.due += C().claimsDesk.investigationExtraMonths;
      c.inv = true; c.st = 'I'; c.due = Math.max(c.due, state.t + 1);
    } else if (ch === 'offer') {
      const o = cfg.offer, accept = R().next(state) < (c.fraud ? o.fraudAccept : o.accept);
      row.ok = accept; c.inv = false; c.st = 'O';
      if (accept) {
        const was = c.amt - c.rec;
        c.amt = Math.max(50, Math.round(c.amt * o.pay)); c.rec = Math.min(c.amt, recover(state, c));
        c.est = Math.round(c.est * o.pay); c.due = state.t;
        row.off = Math.max(0, was - (c.amt - c.rec));       // what the offer saved you
      } else {
        c.due += o.refusedMonths;
        state.satisfaction = Math.max(0, state.satisfaction - o.refusedSat);
      }
    }
    so.log.push(row);
    if (so.log.length > LOG_KEEP) so.log.shift();
    return row;
  }

  // Nobody signed: the claims manager sends an investigator if both clues look wrong, else handles it as usual
  function autoResolve(state) {
    const so = ensure(state), p = so.pending;
    if (!p) return null;
    return choose(state, p.clues.every(k => k[0] === 'bad') ? 'inv' : 'desk', true);
  }

  // The signed claims that are still open (null when there are none), and what to do when one of them closes
  function watching(state) { const ids = ensure(state).log.filter(r => !r.out).map(r => r.id); return ids.length ? new Set(ids) : null; }
  function closed(state, c, out) {
    const row = record(state, c.id); if (!row) return;
    row.out = c.st; row.at = c.paidAt; row.net = c.st === 'R' ? 0 : c.amt - c.rec;
    if (c.st === 'R') row.saved = c.amt - c.rec;
    else if (row.ch === 'inv' && !row.auto) state.satisfaction = Math.max(0, state.satisfaction - S().investigate.honestSat);  // an honest customer waited for nothing
    if (!row.auto) (out.signoffDone = out.signoffDone || []).push(row);
  }

  // For the UI: the claim on your desk, with the choices worked out
  function view(state) {
    const p = ensure(state).pending; if (!p) return null;
    const c = state.claims.open.find(x => x.id === p.id); if (!c) return null;
    const cfg = S(), ask = asked(c);
    return { claim: c, t: p.t, ask, yours: c.est, clues: p.clues.map(([k, i]) => ({ good: k === 'good', text: cfg.clues[k][i] })),
      fee: fee(state, c), extra: C().claimsDesk.investigationExtraMonths, offer: Math.round(ask * cfg.offer.pay), offerPct: Math.round((1 - cfg.offer.pay) * 100), accept: cfg.offer.accept, refusedMonths: cfg.offer.refusedMonths };
  }
  const record = (state, id) => (state.signoff ? state.signoff.log.find(r => r.id === id) : null) || null;

  IT.signoff = { ensure, limit, roll, choose, autoResolve, watching, closed, view, record, find, fee, asked };
})(globalThis.IT = globalThis.IT || {});
