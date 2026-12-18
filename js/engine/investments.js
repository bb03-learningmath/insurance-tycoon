/* =====================================================================
   INVESTMENTS - the float (iteration 19)
   Analogy: a wedding caterer is paid months before the wedding and
   keeps the money in the bank until then. An insurer is paid premiums
   upfront and pays claims months or years later; the money waiting in
   between (the "float") is invested.
   One choice: a style (Safe, Balanced, Bold). Bolder styles earn more
   on average but swing more, lose more in a market crash, and make the
   regulator ask for more capital (shares count as risky).
   Investment income is kept apart from the underwriting result: it never
   turns a loss-making quarter into a "profitable" one for points.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG;

  function ensure(state) {
    if (!state.invest) state.invest = { style: 'safe', changedAt: -99, year: 0 };
    return state.invest;
  }
  function styles() { return C().investments.styles; }
  function style(state) { const id = ensure(state).style; return styles().find(s => s.id === id) || styles()[0]; }
  function styleAvailable(state, id) { return id === 'safe' || state.level >= C().investments.unlockLevel; }
  // the style can change at most once a quarter
  function canChange(state) { return state.t - ensure(state).changedAt >= C().investments.changeEveryMonths; }
  function nextChange(state) { return ensure(state).changedAt + C().investments.changeEveryMonths; }
  function setStyle(state, id) {
    const inv = ensure(state);
    if (inv.style === id || !styleAvailable(state, id) || !canChange(state) || !styles().some(s => s.id === id)) return false;
    inv.style = id; inv.changedAt = state.t;
    return true;
  }

  // The money invested: cash (it is all kept invested; claims are paid from it as they fall due)
  function invested(state) { return Math.max(0, state.cash); }

  // This month's return on the money invested (a share, e.g. 0.004 = 0.4%)
  function monthReturn(state, crashStarted) {
    const s = style(state);
    let r = s.mean / 12 + s.sd / Math.sqrt(12) * IT.rng.normal(state);
    if (crashStarted) r += s.crash;
    return r;
  }

  // Step: add investment income to cash. Returns the income (can be negative).
  function step(state, out) {
    ensure(state);
    const crash = (out.events || []).some(e => e.id === 'crash');
    const amount = invested(state);
    const r = monthReturn(state, crash);
    const income = Math.round(amount * r);
    state.cash += income;
    return { income, rate: r, crash };
  }

  // Extra capital the regulator wants for risky investments
  function capitalCharge(state) { return style(state).capitalCharge * invested(state); }

  IT.investments = { ensure, styles, style, styleAvailable, canChange, nextChange, setStyle, invested, monthReturn, step, capitalCharge };
})(globalThis.IT = globalThis.IT || {});
