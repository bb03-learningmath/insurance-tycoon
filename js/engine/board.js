/* =====================================================================
   BOARD - the yearly goals from your board of directors (iteration 24)
   Analogy: a school report with three targets set in January.
   Each January the board sets 3 goals that fit the company's size:
   always a combined ratio target, plus two of: customer growth,
   satisfaction, solvency, open a district, start a new product, climb
   the league table. In December each goal met earns Company Points,
   and meeting all of them lifts the year grade one step (C to B).
   Goals are picked with the game's dice, so replays stay exact.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products, R = () => IT.rng;
  const pct = v => Math.round(v * 100) + '%';

  function ensure(state) {
    if (!state.board) state.board = { year: Math.floor(state.t / 12), goals: [], log: [] };
    return state.board;
  }

  // Combined ratio, customers and the rest measured over this calendar year so far
  function yearSoFar(state) {
    const year = ensure(state).year;
    const M = state.history.months.filter(m => Math.floor(m.t / 12) === year);
    const prem = M.reduce((a, m) => a + m.premium, 0), cost = M.reduce((a, m) => a + m.incurred + m.expenses, 0);
    return { months: M.length, cr: prem > 0 ? cost / prem : null };
  }
  const licensed = state => P().list().filter(p => P().isUnlocked(state, p.key)).length;
  const districtsOpen = state => IT.districts.openKeys(state).length;

  // Which goals fit this year, and their targets
  function candidates(state) {
    const B = C().board, out = [];
    const lastYear = state.history.years[state.history.years.length - 1];
    const crT = lastYear ? Math.max(B.cr.min, Math.min(B.cr.max, Math.round((lastYear.cr + B.cr.slack) * 100) / 100)) : B.cr.firstYear;
    out.push({ k: 'cr', target: crT });
    const gr = B.growth.find(g => state.level < g.belowLevel) || B.growth[B.growth.length - 1];
    out.push({ k: 'growth', target: gr.rate });
    out.push({ k: 'sat', target: Math.min(B.sat.max, Math.max(B.sat.min, Math.round(state.satisfaction) + B.sat.add)) });
    const sol = IT.reserves.solvencyRatio(state);
    out.push({ k: 'solv', target: sol < B.solv.min ? B.solv.recover : Math.min(B.solv.max, Math.floor(sol * 10) / 10) });
    if (IT.districts.permits(state).free > 0) out.push({ k: 'district', target: 1 });
    const nextP = P().list().slice().sort((a, b) => a.level - b.level).find(p => !P().isUnlocked(state, p.key));
    if (nextP && nextP.level <= state.level + B.licenceLevelsAhead) out.push({ k: 'licence', target: 1, prod: nextP.key });
    if (state.rivals) {
      const rows = IT.rivals.league(state), me = rows.find(x => x.you), above = rows[me.rank - 2];
      if (above && above.prem <= me.prem * B.rankGap) out.push({ k: 'rank', target: me.rank - 1 });
    }
    return out;
  }

  // January: a letter from the board with this year's goals
  function setGoals(state, quiet, at) {
    const B = C().board, b = ensure(state), t = at == null ? state.t : at;
    b.year = Math.floor(t / 12);
    const all = candidates(state), c = all.slice(), first = c.shift();   // the combined ratio goal is always there
    const picks = [first];
    while (picks.length < B.goalsPerYear && c.length) picks.push(c.splice(R().int(state, c.length), 1)[0]);
    b.goals = picks.map(g => Object.assign(g, {
      cp: B.cp[g.k], start: startOf(state, g.k)
    }));
    b.offers = all.map(g => Object.assign({}, g));   // everything you may swap in, until January is over
    if (!quiet) {
      const lines = b.goals.map(g => text(state, g));
      state.inbox.push({ t, kind: 'board', title: 'Letter from the board: goals for ' + IT.reports.yearLabel(t),
        body: 'The board asks you for these this year. Each goal met earns Company Points in December; meet all of them and the year grade goes up one step. In January you may swap goals, or make them harder for double points.', goals: lines });
    }
    return b.goals;
  }

  const startOf = (state, k) => k === 'growth' ? P().totalPolicies(state) : k === 'district' ? districtsOpen(state) : k === 'licence' ? licensed(state) : null;

  // ---- goals you pick (iteration 38): in January, before you play the month ----
  const canChoose = state => { const b = ensure(state); return !!(b.offers && b.goals.length && !state.flags.gameOver && state.t === b.year * 12); };
  // the harder version of a goal (null: this kind has none)
  function harder(g) {
    const H = C().board.hard, to = { cr: v => v + H.cr, growth: v => v * H.growth, sat: v => Math.min(95, v + H.sat), solv: v => v + H.solv }[g.k];
    return to ? Object.assign({}, g, { target: Math.round(to(g.target) * 1000) / 1000, cp: C().board.cp[g.k] * H.points, hard: true }) : null;
  }
  // every goal on offer, with its harder version and whether it is on the list now
  function offers(state) {
    const b = ensure(state);
    return (b.offers || []).map(o => { const on = b.goals.find(x => x.k === o.k), n = Object.assign({}, o, { cp: C().board.cp[o.k] }), h = harder(o);
      return { k: o.k, fixed: o.k === 'cr', on: !!on, isHard: !!(on && on.hard), normal: { text: text(state, n), cp: n.cp }, hard: h ? { text: text(state, h), cp: h.cp } : null }; });
  }
  // picks = [{k, hard}]: the combined ratio goal plus others, as many as the board set
  function choose(state, picks) {
    const b = ensure(state);
    if (!canChoose(state) || !Array.isArray(picks) || picks.length !== b.goals.length || !picks.some(p => p.k === 'cr') || new Set(picks.map(p => p.k)).size !== picks.length) return false;
    const goals = picks.map(p => { const o = b.offers.find(x => x.k === p.k); if (!o) return null;
      const g = p.hard ? harder(o) : Object.assign({}, o, { cp: C().board.cp[o.k] }); return g && Object.assign(g, { start: startOf(state, g.k) }); });
    if (goals.some(g => !g)) return false;
    b.goals = goals;
    const letter = state.inbox.filter(m => m.kind === 'board').pop();
    if (letter && letter.goals) letter.goals = goals.map(g => text(state, g));
    return true;
  }

  function text(state, g) {
    switch (g.k) {
      case 'cr': return 'Keep the combined ratio under ' + pct(g.target) + ' for the year';
      case 'growth': return 'Grow customers by ' + pct(g.target);
      case 'sat': return 'End the year with customer satisfaction of at least ' + g.target;
      case 'solv': return 'End the year with solvency of at least ' + pct(g.target);
      case 'district': return 'Open a branch in one new district';
      case 'licence': return 'Start selling ' + P().get(g.prod).name;
      case 'rank': return 'Climb to number ' + g.target + ' in the Johor league table';
      default: return g.k;
    }
  }

  // How a goal stands now: value (in words), share done (0-1), and on track / close / behind / still to do
  function progress(state, g) {
    const done = Math.max(1, yearSoFar(state).months) / 12;   // share of the year gone
    switch (g.k) {
      case 'cr': {
        const v = yearSoFar(state).cr;
        if (v == null) return { now: 'No results yet this year', frac: 0, status: 'todo', met: false };
        return { now: 'So far ' + (Math.round(v * 1000) / 10) + '%', frac: Math.max(0, Math.min(1, (1.2 - v) / (1.2 - g.target))),
          status: v < g.target - 0.01 ? 'on' : v < g.target + 0.02 ? 'close' : 'behind', met: v < g.target };
      }
      case 'growth': {
        const v = g.start > 0 ? P().totalPolicies(state) / g.start - 1 : 0, f = Math.max(0, Math.min(1, v / g.target));
        return { now: 'So far ' + (v >= 0 ? '+' : '') + (Math.floor(v * 1000) / 10) + '%', frac: f,   // rounded down: a miss never reads as the target
          status: f >= done - 0.05 ? 'on' : f >= done * 0.6 ? 'close' : 'behind', met: v >= g.target };
      }
      case 'sat': {
        const v = state.satisfaction;
        return { now: 'Now ' + Math.floor(v), frac: Math.max(0, Math.min(1, v / g.target)), status: v >= g.target ? 'on' : v >= g.target - 3 ? 'close' : 'behind', met: v >= g.target };
      }
      case 'solv': {
        const v = IT.reserves.solvencyRatio(state);
        return { now: 'Now ' + (Math.floor(v * 1000) / 10) + '%', frac: Math.max(0, Math.min(1, v / g.target)), status: v >= g.target ? 'on' : v >= g.target - 0.1 ? 'close' : 'behind', met: v >= g.target };
      }
      case 'district': {
        const ok = districtsOpen(state) > g.start;
        return { now: ok ? 'Done' : 'Not yet: a district permit is ready', frac: ok ? 1 : 0, status: ok ? 'on' : done < 0.7 ? 'todo' : 'behind', met: ok };
      }
      case 'licence': {
        const ok = P().isUnlocked(state, g.prod), lvl = P().get(g.prod).level;
        return { now: ok ? 'Done' : state.level >= lvl ? 'Not yet: you can apply on Licences' : 'Not yet: needs level ' + lvl, frac: ok ? 1 : Math.min(0.9, state.level / lvl * 0.5),
          status: ok ? 'on' : done < 0.7 ? 'todo' : 'behind', met: ok };
      }
      case 'rank': {
        const r = state.rivals ? IT.rivals.yourRank(state) : 99, rows = state.rivals ? IT.rivals.league(state) : [];
        const me = rows.find(x => x.you), above = rows[g.target - 1];
        const f = r <= g.target ? 1 : above && me ? Math.min(0.95, me.prem / above.prem) : 0;
        return { now: 'Now number ' + r, frac: f, status: r <= g.target ? 'on' : f > 0.9 || done < 0.5 ? 'close' : 'behind', met: r <= g.target };
      }
      default: return { now: '', frac: 0, status: 'behind', met: false };
    }
  }

  function view(state) {
    const b = ensure(state);
    return b.goals.map(g => Object.assign({ text: text(state, g), cp: g.cp, k: g.k, hard: !!g.hard }, progress(state, g)));
  }

  // December: the verdict, before the year's points are added
  function verdict(state, y) {
    const b = ensure(state);
    if (!b.goals.length) return null;
    const goals = view(state), met = goals.filter(g => g.met).length;
    const res = { year: b.year, goals: goals.map(g => ({ k: g.k, text: g.text, met: g.met, now: g.now.replace(/^(So far|Now) /, 'Ended at '), cp: g.cp })), met, of: goals.length, allMet: met === goals.length,
      awards: goals.filter(g => g.met).map(g => ({ reason: 'Board goal met: ' + g.text.charAt(0).toLowerCase() + g.text.slice(1), cp: g.cp })) };
    b.log.push({ year: b.year, met, of: goals.length });
    if (b.log.length > 60) b.log.shift();
    b.goals = [];
    return res;
  }

  // Meeting every goal lifts the grade one letter (A stays A)
  function liftGrade(grade) {
    const order = ['E', 'D', 'C', 'B', 'A'], i = order.indexOf(grade.letter);
    if (i < 0 || i === order.length - 1) return grade;
    const letter = order[i + 1];
    return { letter, words: { A: 'Excellent', B: 'Good', C: 'Fair', D: 'Weak', E: 'Poor' }[letter], score: grade.score, lifted: grade.letter };
  }

  // A quarter-end news line
  function meetingNews(state) {
    const g = view(state);
    if (!g.length) return;
    const on = g.filter(x => x.status === 'on').length;
    const words = ['none', 'one', 'two', 'three', 'four'];
    IT.events.addNews(state, 'Board meeting: ' + (words[on] || on) + ' of ' + (words[g.length] || g.length) + ' goals on track', 'board');
  }

  IT.board = { ensure, setGoals, view, text, progress, verdict, liftGrade, meetingNews, candidates, canChoose, offers, choose };
})(globalThis.IT = globalThis.IT || {});
