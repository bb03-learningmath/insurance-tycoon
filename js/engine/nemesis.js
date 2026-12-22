/* =====================================================================
   NEMESIS - a rival with a face (iteration 38)
   Analogy: the runner in the next lane. You would run anyway, but you
   run harder when she looks back and smiles.
   Madam Helena runs Seri Mahkota General, the biggest insurer in the
   league table. Once you have met her (a decision card):
     - every December you race her: who kept more of each RM 100, that is,
       whose combined ratio was lower? Her figure is the one her company
       already has in the league table; nothing is invented for the race;
     - the winner gets the better headlines: a few more new customers
       for you, or a few fewer;
     - now and then she comments on what you just did. Her words are
       chosen by the month, not by dice, so nothing else changes.
     state.nemesis = { wins, losses, last: {year, you, her, won, t}, said }
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, S = () => C().nemesis;

  function ensure(state) {
    if (!state.nemesis) state.nemesis = { wins: 0, losses: 0, last: null, said: -99 };
    return state.nemesis;
  }
  const met = state => !!IT.people.ensure(state).seen[S().firstCard];
  const company = state => IT.rivals.ensure(state).list.find(r => r.id === S().company);
  const beaten = state => IT.rivals.ensure(state).overtaken[S().company] != null;

  // December, after the rivals' own results are in
  function yearEnd(state, y) {
    if (!met(state)) return;
    const n = ensure(state), her = company(state).cr, r4 = v => Math.round(v * 10000) / 10000;
    const won = r4(y.cr) < r4(her), e = won ? S().win : S().lose;
    if (won) n.wins++; else n.losses++;
    n.last = { year: Math.floor(state.t / 12), you: r4(y.cr), her: r4(her), won, t: state.t };
    state.mods = state.mods.filter(m => m.src !== 'duel');
    state.mods.push({ k: 'newBiz', p: '*', v: e.newBiz, until: state.t + 1 + e.months, at: state.t + 1, src: 'duel', label: won ? 'Winning the yearly race' : 'Losing the yearly race' });
    y.duel = { you: r4(y.cr), her: r4(her), won, wins: n.wins, losses: n.losses, newBiz: e.newBiz, months: e.months };
    IT.events.addNews(state, won ? state.meta.companyName + ' beats Seri Mahkota in the yearly race' : 'Seri Mahkota wins the yearly race against ' + state.meta.companyName, won ? 'good' : 'rival');
  }

  // What did you do that she would talk about? The first match wins.
  function topic(state, out, rec) {
    const T = state.t, cut = (state.priceLog || []).filter(e => e.t === T), avg = cut.reduce((a, e) => a + e.to / e.from - 1, 0) / (cut.length || 1);
    if (out.events.some(e => e.id === 'flood')) return 'flood';
    if (cut.length && avg <= -S().cut) return 'cut';
    if (cut.length && avg >= S().raise) return 'raise';
    if (T % 12 === 0 && company(state).stance === 'cheap') return 'cheap';
    if (out.quarter && out.quarter.cr >= S().badQuarter) return 'bad';
    if (out.quarter && out.quarter.cr <= S().goodQuarter) return 'good';
    if (rec.capacity > 0 && rec.backlog > rec.capacity * S().backlog) return 'backlog';
    return null;
  }
  function afterMonth(state, out, rec) {
    const n = ensure(state);
    if (!met(state) || out.year || state.flags.gameOver || state.t - n.said < S().gapMonths) return;
    const k = topic(state, out, rec); if (!k) return;
    const warm = IT.people.trust(state, S().person) >= S().warmFrom && S().lines[k + 'Warm'], L = warm || S().lines[k];
    n.said = state.t;
    out.remark = { who: S().person, k, text: L[state.t % L.length] };
  }

  // for the league card and her page
  const view = state => { const n = ensure(state); return met(state) ? { person: IT.people.find(S().person), wins: n.wins, losses: n.losses, last: n.last, lastCr: company(state).cr } : null; };

  IT.nemesis = { ensure, met, beaten, yearEnd, afterMonth, view };
})(globalThis.IT = globalThis.IT || {});
