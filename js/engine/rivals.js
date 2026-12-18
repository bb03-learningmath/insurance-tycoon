/* =====================================================================
   RIVALS - four other Johor insurers (iteration 24)
   Analogy: the other stalls in the same market. They start bigger than
   you, grow every year, sometimes cut prices to win customers, and
   sometimes have a bad year. They never go out of business here.
   All four are fictional. Their numbers live in config.rivals.
   What they change in your game:
     - a rival that cuts prices takes a few of your new customers (and
       one that raises prices sends a few your way), weighted by its size;
     - the league table, and news when you overtake one of them;
     - a rival losing money may offer to sell you its customers.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, R = () => IT.rng;

  // Growth this year for a rival: fast while the market is young, slower later
  function baseGrowth(r, year) { return r.gLate + (r.gEarly - r.gLate) * Math.exp(-year / C().rivals.growthFade); }

  // Premium of a rival after `years` of normal growth from its starting size (no luck)
  function sizeAt(r, years) {
    let p = r.start;
    for (let y = 0; y < years; y++) p *= 1 + baseGrowth(r, y);
    return p;
  }

  // New games and old saves. An old save's rivals start at the size normal growth gives them by now.
  function ensure(state) {
    if (state.rivals) return state.rivals;
    const years = state.t / 12;
    const list = C().rivals.list.map(r => {
      const whole = Math.floor(years);
      const prem = sizeAt(r, whole) * Math.pow(1 + baseGrowth(r, whole), years - whole);
      return { id: r.id, prem, g: baseGrowth(r, whole), cr: r.crBase, crPlan: r.crBase, stance: 'normal', lossYears: 0, sold: 0 };
    });
    state.rivals = { list, yourRankStart: null, best: null, overtaken: {}, lastShare: null };
    state.rivals.yourRankStart = league(state).find(x => x.you).rank;
    state.rivals.best = state.rivals.yourRankStart;
    return state.rivals;
  }

  const def = id => C().rivals.list.find(r => r.id === id);

  // Your premium over the last 12 months (a younger company: scaled up to a year)
  function yourPremium(state) {
    const M = state.history.months.slice(-12);
    if (!M.length) {
      // before the first month: the starting book's yearly premium
      let p = 0;
      IT.products.activeKeys(state).forEach(k => state.products[k].segments.forEach(seg => { p += IT.market.segmentPremium(seg) * 12; }));
      return p;
    }
    return M.reduce((a, m) => a + m.premium, 0) * 12 / M.length;
  }

  // The table: every insurer by premium, with market share and combined ratio
  function league(state) {
    const mine = yourPremium(state);
    const lastYear = state.history.years[state.history.years.length - 1];
    const rows = state.rivals.list.map(r => ({ id: r.id, name: def(r.id).name, short: def(r.id).short, prem: r.prem, cr: r.cr, stance: r.stance, you: false }));
    rows.push({ id: 'you', name: state.meta.companyName, short: state.meta.companyName, prem: mine, cr: lastYear ? lastYear.cr : null, stance: null, you: true });
    const total = rows.reduce((a, r) => a + r.prem, 0);
    rows.sort((a, b) => b.prem - a.prem);
    rows.forEach((r, i) => { r.rank = i + 1; r.share = total > 0 ? r.prem / total : 0; });
    return rows;
  }
  const yourRank = state => league(state).find(x => x.you).rank;
  const yourShare = state => league(state).find(x => x.you).share;

  // Rivals' prices move your new business a little: a size-weighted average of their stances
  function newBizFactor(state) {
    if (!state.rivals) return 1;
    const E = C().rivals.stanceNewBiz, L = state.rivals.list;
    const tot = L.reduce((a, r) => a + r.prem, 0);
    if (tot <= 0) return 1;
    return L.reduce((a, r) => a + (r.prem / tot) * (E[r.stance] || 1), 0);
  }

  // January: each rival picks this year's prices, growth and planned combined ratio
  function newYear(state, at) {
    const RV = C().rivals, s = state.rivals, year = Math.floor((at == null ? state.t : at) / 12);
    const share = yourShare(state);
    const gain = s.lastShare == null ? 0 : share - s.lastShare;   // you took share last year: they fight back
    s.lastShare = share;
    s.yourRankStart = yourRank(state);
    s.list.forEach(r => {
      const d = def(r.id), was = r.stance;
      const cheapChance = r.cr > 1 ? RV.cheapAfterLoss : RV.cheapChance + Math.max(0, Math.min(RV.reactMax, gain * RV.reactToShare));
      const dearChance = r.cr > 1 ? RV.dearAfterLoss : RV.dearChance;
      const u = R().next(state);
      r.stance = u < cheapChance ? 'cheap' : u < cheapChance + dearChance ? 'dear' : 'normal';
      const S = RV.stance[r.stance];
      r.g = baseGrowth(d, year) + S.growth + RV.growthNoise * R().normal(state) - (r.lossYears >= 2 ? RV.shrinkAfterLosses : 0);
      r.crPlan = d.crBase + S.cr + RV.crNoise * R().normal(state);
      if (r.stance !== was && r.stance !== 'normal' && year > 0) {
        IT.events.addNews(state, r.stance === 'cheap'
          ? d.name + ' cuts prices to win customers' + (gain > 0.005 ? ' after losing ground to ' + state.meta.companyName : '')
          : d.name + ' raises prices after ' + (r.cr > 1 ? 'a loss-making year' : 'rising claims'), 'rival');
      }
    });
  }

  // Every month: rivals grow; your rank may change
  function afterMonth(state, out) {
    const s = ensure(state);
    s.list.forEach(r => { r.prem *= Math.pow(1 + r.g, 1 / 12); });
    const rows = league(state), me = rows.find(x => x.you);
    // news when you pass a rival for the first time
    rows.filter(x => !x.you && x.rank > me.rank && !s.overtaken[x.id]).forEach(x => {
      s.overtaken[x.id] = state.t;
      if (state.t > 0) {
        IT.events.addNews(state, state.meta.companyName + ' overtakes ' + x.name + ': now number ' + me.rank + ' in Johor', 'good');
        out.overtook = { name: x.name, rank: me.rank };
      }
    });
    if (s.best == null || me.rank < s.best) s.best = me.rank;
  }

  // December: rivals' results for the year (a flood year hurts them too)
  function yearEnd(state, y) {
    const RV = C().rivals, s = ensure(state);
    const flood = state.events.log.some(l => l.id === 'flood' && l.t > state.t - 12);
    s.list.forEach(r => {
      const d = def(r.id);
      r.cr = Math.max(0.8, r.crPlan + (flood ? RV.floodYearCr * (0.5 + R().next(state)) : 0));
      r.lossYears = r.cr > 1 ? r.lossYears + 1 : 0;
      if (r.cr > 1.03) IT.events.addNews(state, d.name + ' reports a loss: combined ratio ' + Math.round(r.cr * 100) + '%' + (r.lossYears >= 2 ? ', the ' + (r.lossYears === 2 ? 'second' : 'latest') + ' bad year in a row' : ''), 'rival');
    });
    const rows = league(state), me = rows.find(x => x.you);
    y.league = { rank: me.rank, share: me.share, from: s.yourRankStart, of: rows.length, top: rows[0].you ? null : rows[0].name };
  }

  // The rival most likely to sell its customers: the one losing most money (if any is)
  function struggling(state) {
    if (!state.rivals) return null;
    const worst = state.rivals.list.slice().sort((a, b) => b.cr - a.cr)[0];
    return worst && worst.cr > 1 ? def(worst.id).name : null;
  }
  // You bought customers from a rival: its book shrinks by that much
  function sold(state, name, prem) {
    if (!state.rivals) return;
    const r = state.rivals.list.find(x => def(x.id).name === name);
    if (r) { r.prem = Math.max(r.prem * 0.5, r.prem - prem); r.sold += prem; }
  }

  IT.rivals = { ensure, def, league, yourRank, yourShare, yourPremium, newBizFactor, newYear, afterMonth, yearEnd, struggling, sold, sizeAt, baseGrowth };
})(globalThis.IT = globalThis.IT || {});
