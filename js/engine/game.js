/* =====================================================================
   GAME - the public "buttons" of the engine
   The UI, the simulator and the tests only talk to the engine through
   these functions. Developer actions always stamp the save as a dev run.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products;

  function newGame(opts) {
    opts = opts || {};
    const seed = opts.seed != null ? (typeof opts.seed === 'number' ? opts.seed >>> 0 : IT.rng.seedFrom(opts.seed)) : (Date.now() ^ (Math.random() * 1e9)) >>> 0;
    const state = {
      meta: { version: IT.save.VERSION, seed, createdAt: new Date().toISOString(), companyName: opts.companyName || C().start.companyName,
        dev: false, devActions: [], ironman: !!opts.ironman },
      rng: seed, t: 0,
      cash: C().start.cash, cp: 0, level: 1, satisfaction: C().satisfaction.start, reinsurance: 'none',
      finance: { reserves: 0, caseReserves: 0, ibnr: 0, reserveMargin: 0, oneOffThisMonth: 0 },
      market: {}, products: {},
      claims: { nextId: 1, open: [], closed: [] },
      events: { nextUid: 1, active: [], log: [] },
      history: { months: [], quarters: [], years: [] },
      inbox: [], news: [], checks: [], tipsSeen: {}, mods: [], dilemma: null, dilemmaLog: [], people: { seen: {}, trust: {} },
      flags: { gameOver: false, gameOverReason: '', negCapitalQuarters: 0 }
    };
    P().list().forEach(p => addProduct(state, p));
    IT.districts.initState(state);
    IT.ladder.ensure(state);
    IT.office.ensure(state);
    IT.investments.ensure(state);
    IT.oversight.ensure(state);
    IT.partners.ensure(state);
    IT.takaful.ensure(state);
    IT.luck.ensure(state);
    IT.signoff.ensure(state);
    IT.nemesis.ensure(state);
    // Starting book: private car customers spread across the 12 renewal months
    const car = state.products.car; car.active = true; car.unlockedAt = 0;
    P().get('car').segments.forEach((sd, si) => {
      const n = Math.round(C().start.carPolicies * sd.share);
      for (let m = 0; m < 12; m++) car.segments[si].counts[m] = Math.floor(n / 12) + (m < n % 12 ? 1 : 0);
    });
    IT.ops.ensure(state);   // staff teams sized for the starting book (auto-staff)
    IT.rivals.ensure(state);
    IT.board.setGoals(state);   // the board's goals for the first year
    IT.events.addNews(state, 'Welcome to Johor Bahru: ' + state.meta.companyName + ' opens for business', 'season');
    state.inbox.push({ t: 0, kind: 'welcome', title: 'Welcome, CEO', tip: 'welcome' });
    return state;
  }

  // An empty, unsold product (new games, and products added to the game after a save was made)
  function addProduct(state, p) {
    state.market[p.key] = state.market[p.key] || { priceIndex: 1, claimIndex: 1 };
    state.products[p.key] = {
      active: false, unlockedAt: null,
      segments: p.segments.map(() => ({ price: 0, counts: new Array(12).fill(0), prices: new Array(12).fill(0),
        joined: 0, left: 0, renewed: 0, due: 0, joinedTotal: 0, leftTotal: 0, hist: { prem: [], claims: [] } }))
    };
    state.products[p.key].segments.forEach((seg, si) => { seg.price = Math.round(P().marketPrice(state, p.key, si) * (p.key === 'car' && state.t === 0 ? (C().start.priceVsMarket || 1) : 1)); seg.prices.fill(seg.price); });
  }
  // Called on every load: products added to the game since the save was made start unsold.
  // (No save-version change needed: nothing old is altered.)
  function repairProducts(state) {
    P().list().forEach(p => { if (!state.products[p.key]) addProduct(state, p); });
  }

  // ---- replay support ----
  // We remember the state at the start of each quarter, plus a journal of the
  // player's decisions since then (prices, reinsurance, licences), so a replay
  // repeats exactly what happened. A developer action restarts the replay point.
  let quarterSnapshot = null;
  let journal = [];

  function snapshot(state) { quarterSnapshot = { t: state.t, text: IT.save.serialize(state) }; journal = []; }
  function record(state, op, args) { if (quarterSnapshot) journal.push({ t: state.t, op, args }); }

  function playMonth(state) {
    if (state.t % 3 === 0) snapshot(state);
    return IT.turn.playMonth(state);
  }

  // Play until the end of the current quarter
  function playQuarter(state) {
    const reports = [];
    do { reports.push(playMonth(state)); } while (state.t % 3 !== 0 && !state.flags.gameOver);
    return reports;
  }

  function setPrice(state, key, si, price) {
    const mkt = P().marketPrice(state, key, si), M = C().market;
    // the market moves: a price you already charge stays allowed, so "-5%" on a very low price never raises it
    const now = state.products[key].segments[si].price;
    const p = Math.round(Math.max(Math.min(now, mkt * M.priceSliderMin), Math.min(Math.max(now, mkt * M.priceSliderMax), Number(price) || mkt)));
    if (state.products[key].segments[si].price !== p) record(state, 'price', [key, si, p]);
    state.products[key].segments[si].price = p;
    return p;
  }

  function setReinsurance(state, id) {
    if (!IT.reinsurance.isAvailable(state)) return false;
    if (!IT.reinsurance.optionAvailable(state, id)) return false;
    record(state, 'reinsurance', [id]);
    state.reinsurance = id; return true;
  }

  // January: your own mix of board goals
  function setGoals(state, picks) {
    if (!IT.board.choose(state, picks)) return false;
    record(state, 'goals', [picks.map(p => ({ k: p.k, hard: !!p.hard }))]);
    return true;
  }
  // choose a level reward
  function pickReward(state, level, id) {
    const res = IT.ladder.pick(state, level, id);
    if (res) record(state, 'pick', [level, id]);
    return res;
  }

  function setInvestStyle(state, id) {
    if (!IT.investments.setStyle(state, id)) return false;
    record(state, 'invest', [id]);
    return true;
  }

  function setTeam(state, k, size) {
    if (!IT.ops.setTeam(state, k, size)) return false;
    record(state, 'team', [k, size]);
    return true;
  }
  function setAutoStaff(state, on) {
    if (!IT.ops.setAuto(state, on)) return false;
    record(state, 'auto', [!!on]);
    return true;
  }
  function buyIT(state) {
    if (!IT.ops.buyIT(state)) return false;
    record(state, 'it', []);
    return true;
  }

  // takaful levers: what = 'fee' | 'share' | 'retakaful'
  const TK_SET = { fee: (s, v) => IT.takaful.setFee(s, v), share: (s, v) => IT.takaful.setShare(s, v), retakaful: (s, v) => IT.takaful.setRetakaful(s, v) };
  function setTakaful(state, what, v) {
    if (!TK_SET[what] || !TK_SET[what](state, v)) return false;
    record(state, 'takaful', [what, v]);
    return true;
  }

  function setSalesPartner(state, id, on) {
    if (!IT.partners.setSales(state, id, on)) return false;
    record(state, 'partner', [id, !!on]);
    return true;
  }

  function setReserveStrength(state, id) {
    if (!IT.oversight.setStrength(state, id)) return false;
    record(state, 'strength', [id]);
    IT.reserves.recompute(state);
    return true;
  }

  function chooseDilemma(state, idx) {
    if (!state.dilemma) return null;
    record(state, 'dilemma', [idx]);
    return IT.dilemmas.choose(state, idx);
  }

  // a big claim on your desk: ch = 'pay' | 'inv' | 'offer'
  function signClaim(state, ch) {
    if (!IT.signoff.view(state) || !['pay', 'inv', 'offer'].includes(ch)) return null;
    record(state, 'sign', [ch]);
    return IT.signoff.choose(state, ch);
  }

  function buyLicence(state, key) {
    const r = IT.progression.unlock(state, key);
    if (r.ok) record(state, 'licence', [key]);
    return r;
  }

  function openDistrict(state, key) {
    const r = IT.districts.open(state, key);
    if (r.ok) record(state, 'district', [key]);
    return r;
  }

  // ---------------- developer tools ----------------
  function markDev(state, action, keepReplayPoint) {
    state.meta.dev = true;
    state.meta.devActions.push({ t: state.t, action });
    if (state.meta.devActions.length > 100) state.meta.devActions.shift();
    // a developer change can't be replayed, so the replay starts from here
    if (!keepReplayPoint) snapshot(state);
  }

  // Autopilot: keep prices, nudge them sensibly each quarter, stop when something big happens.
  function fastForward(state, quarters, opts) {
    opts = opts || {};
    if (!opts.noMark) markDev(state, 'fast-forward ' + quarters + ' quarters', true);
    const log = { quartersPlayed: 0, stopReason: null, months: [], quarters: [], events: [], levelUps: [], letters: [], startT: state.t };
    const stopOn = opts.stopOn || { event: true, level: true, gameOver: true };
    for (let q = 0; q < quarters; q++) {
      IT.bot.adjustPrices(state, opts.style || 'sensible');
      if (opts.planActions) IT.bot.planActions(state, opts.style);
      let stop = null;
      do {
        const r = playMonth(state);
        log.months.push(r.record);
        if (r.quarter) log.quarters.push(r.quarter);
        r.events.forEach(e => log.events.push({ t: r.t, id: e.id }));
        r.letters.forEach(l => log.letters.push(l));
        if (r.level) log.levelUps.push(r.level);
        if (r.gameOver && stopOn.gameOver) stop = 'gameover';
        // stopOn.event: true = any shock; 'major' = only floods and pandemics; false = never
        else if (r.events.length && stopOn.event && (stopOn.event !== 'major' || r.events.some(e => e.id === 'flood' || e.id === 'pandemic'))) stop = 'event';
        else if (r.level && stopOn.level) stop = 'level';
        if (stop || state.flags.gameOver) break;
      } while (state.t % 3 !== 0);
      if (state.t % 3 === 0) log.quartersPlayed++;
      if (stop || state.flags.gameOver) { log.stopReason = stop || 'gameover'; break; }
    }
    return log;
  }

  // Decorating the office: op is a function of IT.office (buy, move, turn, store, unbox, sell, paint)
  function office(state, op, ...args) {
    const res = IT.office[op](state, ...args); if (!res) return res;
    const done = IT.office.check(state);
    record(state, 'office', [op, args]);
    return { res, done };
  }

  function replayQuarter(state) {
    if (!quarterSnapshot) return null;
    const target = state.t, from = quarterSnapshot.t, steps = journal.slice();
    const replay = IT.save.deserialize(quarterSnapshot.text);
    replay.meta.dev = true;
    replay.meta.devActions.push({ t: replay.t, action: 'replayed from ' + IT.reports.monthLabel(from) });
    const reports = [];
    // re-apply each recorded decision at the month it was made (including "now")
    const applyUpTo = t => steps.filter(j => j.t === t).forEach(j => {
      if (j.op === 'price') { const [k, si, p] = j.args; replay.products[k].segments[si].price = p; }
      if (j.op === 'reinsurance') replay.reinsurance = j.args[0];
      if (j.op === 'invest') IT.investments.setStyle(replay, j.args[0]);
      if (j.op === 'office') { IT.office[j.args[0]](replay, ...j.args[1]); IT.office.check(replay); }
      if (j.op === 'team') IT.ops.setTeam(replay, j.args[0], j.args[1]);
      if (j.op === 'auto') IT.ops.setAuto(replay, j.args[0]);
      if (j.op === 'it') IT.ops.buyIT(replay);
      if (j.op === 'partner') IT.partners.setSales(replay, j.args[0], j.args[1]);
      if (j.op === 'strength') { IT.oversight.setStrength(replay, j.args[0]); IT.reserves.recompute(replay); }
      if (j.op === 'licence') IT.progression.unlock(replay, j.args[0]);
      if (j.op === 'dilemma') IT.dilemmas.choose(replay, j.args[0]);
      if (j.op === 'goals') IT.board.choose(replay, j.args[0]);
      if (j.op === 'pick') IT.ladder.pick(replay, j.args[0], j.args[1]);
      if (j.op === 'sign') IT.signoff.choose(replay, j.args[0]);
      if (j.op === 'district') IT.districts.open(replay, j.args[0]);
      if (j.op === 'takaful') TK_SET[j.args[0]](replay, j.args[1]);
    });
    while (replay.t < target && !replay.flags.gameOver) { applyUpTo(replay.t); reports.push(IT.turn.playMonth(replay)); }
    applyUpTo(replay.t);
    // keep the same replay point, so it can be replayed again
    quarterSnapshot = { t: from, text: quarterSnapshot.text }; journal = steps;
    return { state: replay, reports, from };
  }

  const dev = {
    setLevel(state, level) {
      level = Math.max(1, Math.min(C().levelThresholds.length, level | 0));
      const before = state.level;
      state.level = level; state.cp = Math.max(state.cp, C().levelThresholds[level - 1]);
      for (let l = before + 1; l <= level; l++) IT.ladder.grant(state, l, true);   // offices and badges (no boosts)
      IT.office.earn(state, Math.max(0, level - before) * C().office.coins.level); IT.office.sync(state);
      markDev(state, 'set level ' + level);
    },
    setCash(state, cash) { state.cash = Number(cash); markDev(state, 'set cash ' + cash); IT.reserves.recompute(state); },
    setReserveMargin(state, margin) { state.finance.reserveMargin = Math.max(0, Number(margin)); IT.reserves.recompute(state); markDev(state, 'set extra reserves ' + margin); },
    unlock(state, key) { IT.progression.unlock(state, key, true); markDev(state, 'unlock ' + key); },
    openDistrict(state, key) { IT.districts.open(state, key, true); markDev(state, 'open district ' + key); },
    triggerEvent(state, id) { IT.events.start(state, id); markDev(state, 'trigger ' + id); },
    jumpTo(state, t) {
      markDev(state, 'jump to ' + IT.reports.monthLabel(t));
      while (state.t < t && !state.flags.gameOver) {
        if (state.t % 3 === 0) IT.bot.adjustPrices(state, 'sensible');
        playMonth(state);
      }
    }
  };

  // after game over the books are closed: nothing can be changed any more (the office is only decoration)
  const shut = (f, no) => (state, ...a) => state.flags.gameOver ? no(state, ...a) : f(state, ...a), never = () => false;
  setPrice = shut(setPrice, (s, k, i) => s.products[k].segments[i].price);
  buyLicence = shut(buyLicence, () => ({ ok: false, reasons: ['The company has closed.'] })); openDistrict = shut(openDistrict, () => ({ ok: false, reasons: ['The company has closed.'] }));
  [setReinsurance, setInvestStyle, setTeam, setAutoStaff, buyIT, setTakaful, setSalesPartner, setReserveStrength] = [setReinsurance, setInvestStyle, setTeam, setAutoStaff, buyIT, setTakaful, setSalesPartner, setReserveStrength].map(f => shut(f, never));

  IT.game = { repairProducts, newGame, playMonth, playQuarter, setPrice, setGoals, pickReward, chooseDilemma, signClaim, setReinsurance, setInvestStyle, setReserveStrength, setSalesPartner, setTakaful, setTeam, setAutoStaff, buyIT, buyLicence, openDistrict, office, fastForward, replayQuarter, markDev, dev,
    hasReplay: () => !!quarterSnapshot, clearReplay: () => { quarterSnapshot = null; journal = []; } };
})(globalThis.IT = globalThis.IT || {});
