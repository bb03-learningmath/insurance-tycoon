/* =====================================================================
   REINSURANCE - insurance for the insurer
   Analogy: you lend friends money, and you pay a bigger friend a small
   fee to cover any single loan above RM 250k. You give up a slice of
   income every month so one disaster can't sink you.
   Two parts:
     - per-claim cover: pays share x (claim - retention), up to a limit
     - disaster (catastrophe) cover: for all claims from one event (e.g. a
       flood) added together, pays share x (event total - catRetention)
   The recovery is worked out when the claim is created, so reserves are
   always held "net" (after what the reinsurer will pay back).
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG;

  function option(state) {
    return C().reinsurance.options.find(o => o.id === state.reinsurance) || C().reinsurance.options[0];
  }

  function isAvailable(state) { return state.level >= C().reinsurance.unlockLevel; }
  // some options come later on the ladder (strong cover)
  function optionAvailable(state, id) { const o = C().reinsurance.options.find(x => x.id === id); return !!o && isAvailable(state) && state.level >= (o.level || 0); }

  function recover(state, claim) {
    const o = option(state);
    if (o.id === 'none') return 0;
    const perClaim = o.share * Math.min(o.limit, Math.max(0, claim.amt - o.retention));
    let cat = 0;
    if (claim.ev) {
      const ev = state.events.active.find(e => e.uid === claim.ev);
      if (ev) {
        const before = ev.gross, after = before + (claim.amt - perClaim);
        const layer = x => Math.min(o.catLimit, Math.max(0, x - o.catRetention));
        cat = o.share * (layer(after) - layer(before));
        ev.gross = after;
        ev.recovered = (ev.recovered || 0) + perClaim + cat;
      }
    } else if (perClaim > 0) {
      // nothing else to track
    }
    return Math.round(Math.min(claim.amt, perClaim + cat));
  }

  // Monthly cost: a percentage of premium written
  function monthlyCost(state, premium) {
    if (!isAvailable(state)) return 0;
    return premium * option(state).rate * (state.reIndex || 1);
  }

  IT.reinsurance = { optionAvailable, option, isAvailable, recover, monthlyCost };
})(globalThis.IT = globalThis.IT || {});
