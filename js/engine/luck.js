/* =====================================================================
   LUCK - three kinds of chance that change from year to year (iteration 27)
     1. The market's mood: soft (everyone charges less), normal, or hard
        (everyone charges more). Like durian prices: some seasons the
        stalls undercut each other, some seasons every stall charges more.
     2. Claim cost jumps: now and then one kind of repair suddenly costs
        more for good (car parts, hospital bills, building materials).
     3. Good and bad years: each product's claims come a little more or a
        little less often than usual this year. Nobody knows in advance.
   All three are drawn in January from the game's own dice (state.rng),
   so a replay of the same game gives the same luck.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, R = () => IT.rng, P = () => IT.products;
  const L = () => C().luck;
  const MOODS = { soft: 'Soft market', normal: 'Normal market', hard: 'Hard market' };

  function ensure(state) {
    if (!state.luck) state.luck = { mood: 'normal', idx: 1, since: state.t, prod: {}, jumps: [], drawn: -1, lag: {} };
    if (!state.luck.lag) state.luck.lag = {};
    return state.luck;
  }

  // what the market charges compared with normal (soft 0.93 ... hard 1.08, moving slowly)
  function priceFactor(state) { return state.luck ? state.luck.idx : 1; }
  // this year's luck for a product's claim frequency (1 = a normal year)
  function freqFactor(state, key) { return (state.luck && state.luck.prod[key]) || 1; }

  // Start of every month (step 1 of the turn, before customers and claims, so a cost jump is
  // counted in this month's claims cost like any other change). In January: draw the year's luck.
  function beginMonth(state, out) {
    const l = ensure(state), cfg = L();
    if (!cfg) return;
    const yi = Math.floor(state.t / 12);
    if (state.t % 12 === 0 && l.drawn !== yi) {
      l.drawn = yi;
      drawYear(state, l, cfg, yi, out);
    }
    // after a claim cost jump, rivals raise their prices too, spread over a year
    Object.keys(l.lag).forEach(k => {
      const step = Math.min(l.lag[k], Math.pow(l.lagStep && l.lagStep[k] || l.lag[k], 1 / cfg.jumps.catchUpMonths));
      if (state.market[k]) state.market[k].priceIndex *= step;
      l.lag[k] /= step;
      if (l.lag[k] < 1.0005) { delete l.lag[k]; if (l.lagStep) delete l.lagStep[k]; }
    });
    // the market price moves a point a month towards the mood's level
    const target = cfg.cycle.price[l.mood] || 1, step = cfg.cycle.stepPerMonth;
    if (l.idx < target) l.idx = Math.min(target, l.idx + step);
    else if (l.idx > target) l.idx = Math.max(target, l.idx - step);
  }

  function drawYear(state, l, cfg, yi, out) {
    // 3. good and bad years: one draw for every product, licensed or not (the same number of draws every year)
    const Y = cfg.yearLuck;
    l.prod = {};
    C().products.forEach(p => {
      const f = Math.exp(Y.sd * R().normal(state));
      l.prod[p.key] = Math.round(Math.min(Y.max, Math.max(Y.min, f)) * 1000) / 1000;
    });
    // 1. the market's mood
    const cyc = cfg.cycle;
    if (yi + 1 >= cyc.firstYear) {
      const floodYear = state.events.log.some(e => e.id === 'flood' && e.t >= state.t - 12);
      const chances = Object.assign({}, cyc.move[l.mood] || {});
      if (floodYear && l.mood !== 'hard') chances.hard = (chances.hard || 0) + cyc.afterBadYearHard;
      const r = R().next(state);
      let acc = 0, to = l.mood;
      for (const k of Object.keys(chances)) { acc += chances[k]; if (r < acc) { to = k; break; } }
      if (to !== l.mood) {
        const from = l.mood;
        l.mood = to; l.since = state.t;
        IT.events.addNews(state, moodNews(from, to, floodYear), 'market');
      }
    }
    // 2. a claim cost jump
    const J = cfg.jumps;
    if (yi + 1 >= J.firstYear && R().next(state) < J.chance) {
      const g = J.groups[R().int(state, J.groups.length)];
      const pct = Math.round((g.min + R().next(state) * (g.max - g.min)) * 100) / 100;
      applyJump(state, g, pct);
      l.jumps.push({ t: state.t, id: g.id, pct });
      if (l.jumps.length > 12) l.jumps.shift();
      if (g.keys.some(k => P().isUnlocked(state, k))) {
        IT.events.addNews(state, g.news.replace('{pct}', Math.round(pct * 100) + '%'), 'shock');
        if (out) out.luckJump = { id: g.id, pct, keys: g.keys.filter(k => P().isUnlocked(state, k)) };
      }
    }
  }

  function moodNews(from, to, floodYear) {
    if (to === 'soft') return 'Soft market: insurers are cutting prices to win customers. Expect cheaper rivals for a while';
    if (to === 'hard') return floodYear ? 'Hard market: after last year\'s floods, insurers across Johor raise their prices'
      : 'Hard market: insurers raise prices after a run of poor results';
    return from === 'soft' ? 'The price war ends: market prices return to normal' : 'Market prices settle back to normal';
  }

  // New claims of this kind cost more from now on. Claims already open keep their agreed repair
  // quotes and bills (the court-ruling shock is the one that raises open claims).
  function applyJump(state, g, pct) {
    const j = 1 + pct;
    const l = state.luck;
    l.lagStep = l.lagStep || {};
    g.keys.forEach(k => {
      if (!state.market[k]) return;
      state.market[k].claimIndex *= j;
      l.lag[k] = (l.lag[k] || 1) * j;          // rivals' prices follow over the next year
      l.lagStep[k] = l.lag[k];
    });
  }

  // For the annual report: what luck did this year
  function yearNote(state) {
    const l = state.luck, cfg = L();
    if (!l || !cfg) return null;
    const lucky = [], unlucky = [];
    P().activeKeys(state).forEach(k => {
      const f = l.prod[k] || 1;
      if (f >= 1 + cfg.yearLuck.noteAbove) unlucky.push({ k, f });
      else if (f <= 1 - cfg.yearLuck.noteAbove) lucky.push({ k, f });
    });
    const y0 = state.t - (state.t % 12);
    const jumps = l.jumps.filter(j => j.t >= y0 && j.t <= state.t);
    return { mood: l.mood, idx: Math.round(l.idx * 1000) / 1000, lucky, unlucky, jumps };
  }

  function moodView(state) {
    const l = ensure(state);
    return { mood: l.mood, label: MOODS[l.mood], idx: l.idx, target: (L() && L().cycle.price[l.mood]) || 1, since: l.since };
  }

  function groupOf(id) { return L().jumps.groups.find(g => g.id === id); }

  // recent jumps that touch a product (for the pricing desk)
  function recentJumps(state, key, months) {
    const l = state.luck;
    if (!l) return [];
    return l.jumps.filter(j => j.t > state.t - (months || 12) && (groupOf(j.id) || { keys: [] }).keys.includes(key))
      .map(j => Object.assign({ why: groupOf(j.id).why }, j));
  }

  function check(state, flag) {
    const l = state.luck;
    if (!l) return;
    if (typeof l.idx !== 'number' || !isFinite(l.idx) || l.idx < 0.5 || l.idx > 1.5) flag('LUCK', 'The market mood index is out of range');
    Object.keys(l.prod).forEach(k => { if (!(l.prod[k] > 0.5 && l.prod[k] < 2)) flag('LUCK', 'A product\'s year luck is out of range'); });
  }

  IT.luck = { MOODS, ensure, priceFactor, freqFactor, beginMonth, yearNote, moodView, recentJumps, groupOf, check };
})(globalThis.IT = globalThis.IT || {});
