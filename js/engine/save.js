/* =====================================================================
   SAVE / LOAD
   A save is the whole game state turned into text (JSON), with a
   version number. If a later version of the game changes the format,
   a "migration" upgrades old saves so they still load.
   Autosaves: one per quarter, rolling, the last 8 are kept in the
   browser's storage. Plus one manual slot.
   ===================================================================== */
(function (IT) {
  'use strict';
  const FORMAT = 'insurance-tycoon-save';
  const C = () => IT.CONFIG;
  const VERSION = 17;
  const AUTO_KEYS = 8;
  const PREFIX = 'insurance-tycoon:';

  // Each entry upgrades a save from version N to N+1.
  const MIGRATIONS = {
    // 1 -> 2 (iteration 13): the 10 districts. Old games open with Johor Bahru and Kulai, like a new game.
    1: function (state) { IT.districts.initState(state); return state; },
    // 2 -> 3 (iteration 16): claims are stored as compact rows (see packClaims). Version 2 saves
    // still hold one object per claim, which unpackClaims leaves as they are.
    2: function (state) { return state; },
    // 3 -> 4 (iteration 17): the 200-level ladder. Old level L becomes the first level of chapter L,
    // with at least the points that level needs, and the lasting rewards (offices, badges) on the way.
    3: function (state) {
      const old = Math.max(1, Math.min(12, state.level || 1)), lvl = IT.ladder.chapterStart(old);
      state.level = lvl;
      state.cp = Math.max(state.cp || 0, C().levelThresholds[lvl - 1]);
      IT.ladder.ensure(state);
      for (let l = 2; l <= lvl; l++) IT.ladder.grant(state, l, true);
      return state;
    },
    // 4 -> 5 (iteration 19): investments. Old games start on the Safe style.
    4: function (state) { IT.investments.ensure(state); return state; },
    // 5 -> 6 (iteration 20): reserve strength (normal), audits and inspections
    5: function (state) { IT.oversight.ensure(state); return state; },
    // 6 -> 7 (iteration 21): partnerships (no deals or partners yet)
    6: function (state) { IT.partners.ensure(state); return state; },
    // 7 -> 8 (iteration 22): staff teams, sized by auto-staff (on)
    7: function (state) { IT.ops.ensure(state); return state; },
    // 8 -> 9 (iteration 24): rivals (sized to where normal growth puts them by now) and board goals
    // (a save made in January gets this year's goals; any other, next year's at the end of December)
    8: function (state) { IT.rivals.ensure(state); IT.board.ensure(state); if (state.t % 12 === 0) IT.board.setGoals(state, true); return state; },
    // 9 -> 10 (iteration 25): the takaful fund (empty; the licence opens in year 11 of play)
    9: function (state) { IT.takaful.ensure(state); return state; },
    // 10 -> 11 (iteration 27): luck. Old games carry on in a normal market; this year counts as a normal year
    // (its luck was never drawn) and next January draws the first year of luck.
    10: function (state) { IT.luck.ensure(state).drawn = Math.floor(state.t / 12); return state; },
    // 11 -> 12 (iteration 34): claims that need your signature (none yet). The "shared risk" mark on a claim is now
    // kept in the file; older saves had already lost it, so their shared claims count as ordinary ones.
    11: function (state) { IT.signoff.ensure(state); return state; },
    // 12 -> 13 (iteration 36): people with stories. An old game meets them from their first card.
    12: function (state) { IT.people.ensure(state); return state; },
    // 13 -> 14 (iteration 37): level rewards you pick (none waiting)
    13: function (state) { IT.ladder.ensure(state); return state; },
    // 14 -> 15 (iteration 38): a rival with a face, and goals you pick (from next January)
    14: function (state) { IT.nemesis.ensure(state); return state; },
    // 15 -> 16 (iteration 39): trust helps or hurts, and later chapters. Nothing new is stored; the number only keeps an
    // older copy of the game from opening a story it does not know.
    15: function (state) { return state; },
    // 16 -> 17 (iteration 47): your own office. Coins for the levels already reached.
    16: function (state) { IT.ladder.ensure(state); IT.office.ensure(state); return state; }
  };

  // ---- compact claims (iteration 16) ----
  // A late game holds thousands of open claims. As objects with field names, they made saves over
  // 1 MB. In the file each claim is one row of numbers; the cause is stored as its place in the
  // product's list of causes when it is there. The game itself still works with objects.
  const COLS = ['id', 'p', 's', 'occ', 'rep', 'due', 'amt', 'rec', 'est', 'st', 'loc', 'item', 'cause'];
  function packClaim(c) {
    const causes = IT.products.get(c.p).causes, ci = causes.indexOf(c.cause);
    const row = [c.id, c.p, c.s, c.occ, c.rep, c.due, c.amt, c.rec, c.est, c.st, c.loc, c.item, ci >= 0 ? ci : c.cause];
    const flags = (c.fraud ? 1 : 0) | (c.inv ? 2 : 0) | (c.sh ? 4 : 0);
    const extra = [c.d || 0, flags, c.ev || 0, c.paidAt == null ? -1 : c.paidAt];
    while (extra.length && (extra[extra.length - 1] === 0 || (extra.length === 4 && extra[3] === -1))) extra.pop();
    return row.concat(extra);
  }
  function unpackClaim(r) {
    if (!Array.isArray(r)) return r;   // a version 2 claim object
    const c = {};
    COLS.forEach((k, i) => { c[k] = r[i]; });
    if (typeof c.cause === 'number') c.cause = IT.products.get(c.p).causes[c.cause];
    const [d, flags, ev, paidAt] = r.slice(COLS.length);
    if (d) c.d = d;
    if (ev) c.ev = ev;
    if (flags & 1) c.fraud = true;
    if (flags & 2) c.inv = true;
    if (flags & 4) c.sh = true;
    if (paidAt != null && paidAt >= 0) c.paidAt = paidAt;
    return c;
  }

  function serialize(state, label) {
    return JSON.stringify({ format: FORMAT, version: VERSION, savedAt: new Date().toISOString(), label: label || '',
      dev: !!state.meta.dev, seed: state.meta.seed, month: state.t,
      state: Object.assign({}, state, { claims: Object.assign({}, state.claims, { open: state.claims.open.map(packClaim), closed: state.claims.closed.map(packClaim) }) }) });
  }

  function deserialize(text) {
    const obj = typeof text === 'string' ? JSON.parse(text) : text;
    if (!obj || obj.format !== FORMAT) throw new Error('This file is not an Insurance Tycoon save.');
    let v = obj.version || 1, st = obj.state;
    if (v > VERSION) throw new Error('This save comes from a newer version of the game.');
    while (v < VERSION) {
      if (!MIGRATIONS[v]) throw new Error('No migration from save version ' + v);
      st = MIGRATIONS[v](st); v++;
    }
    st.claims.open = st.claims.open.map(unpackClaim);
    st.claims.closed = st.claims.closed.map(unpackClaim);
    st.meta.version = VERSION;
    if (IT.dilemmas) IT.dilemmas.repair(st);
    if (IT.game) IT.game.repairProducts(st);
    return st;
  }

  // ---- browser storage (safe to call in Node: does nothing) ----
  function store() { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; } }

  function autosave(state) {
    const ls = store(); if (!ls) return false;
    const idx = Number(ls.getItem(PREFIX + 'autoNext') || 0);
    const text = serialize(state, 'Autosave ' + IT.reports.quarterLabel(Math.max(0, state.t - 1)));
    // If browser storage is full, drop the oldest autosaves one by one and try again
    for (let k = 1; k <= AUTO_KEYS; k++) {
      try {
        ls.setItem(PREFIX + 'auto' + idx, text);
        ls.setItem(PREFIX + 'autoNext', String((idx + 1) % AUTO_KEYS));
        return true;
      } catch (e) { ls.removeItem(PREFIX + 'auto' + ((idx + k) % AUTO_KEYS)); }
    }
    return false;
  }

  // The latest game, overwritten after every month (iteration 31). If browser storage is full,
  // the oldest quarterly autosaves make room: the latest game matters most.
  function saveLatest(state) {
    const ls = store(); if (!ls) return false;
    const text = serialize(state, 'Latest save');
    const next = Number(ls.getItem(PREFIX + 'autoNext') || 0);
    for (let k = 0; k <= AUTO_KEYS; k++) {
      try { ls.setItem(PREFIX + 'latest', text); return true; }
      catch (e) { if (k < AUTO_KEYS) ls.removeItem(PREFIX + 'auto' + ((next + k) % AUTO_KEYS)); }
    }
    // still no room: the game being played matters more than the one before it
    try { ls.removeItem(PREFIX + 'previous'); ls.setItem(PREFIX + 'latest', text); return true; } catch (e) { return false; }
  }

  function saveSlot(state, slot) {
    const ls = store(); if (!ls) return false;
    const text = serialize(state, slot), next = Number(ls.getItem(PREFIX + 'autoNext') || 0);
    for (let k = 0; k <= AUTO_KEYS; k++) {   // full: the automatic quarterly copies make room
      try { ls.setItem(PREFIX + slot, text); return true; } catch (e) { if (k < AUTO_KEYS) ls.removeItem(PREFIX + 'auto' + ((next + k) % AUTO_KEYS)); }
    }
    return false;
  }

  // Before another game (or an older month) takes over "latest", keep the one that was there (iteration 34),
  // so starting a new company or loading a backup never wipes a game.
  function keepPrevious(next) {
    const ls = store(); if (!ls) return false;
    try {
      const raw = ls.getItem(PREFIX + 'latest'); if (!raw) return false;
      const o = JSON.parse(raw);
      if (o.month === 0 || (o.seed === next.meta.seed && o.month <= next.t)) return false;   // nothing to lose
      const idx = Number(ls.getItem(PREFIX + 'autoNext') || 0);
      for (let k = 0; k <= AUTO_KEYS; k++) {
        try { ls.setItem(PREFIX + 'previous', raw); return true; } catch (e) { if (k < AUTO_KEYS) ls.removeItem(PREFIX + 'auto' + ((idx + k) % AUTO_KEYS)); }
      }
    } catch (e) { /* damaged: nothing to keep */ }
    return false;
  }

  function listSlots() {
    const ls = store(); if (!ls) return [];
    const out = [];
    const keys = ['latest', 'manual', 'previous'].concat(Array.from({ length: AUTO_KEYS }, (_, i) => 'auto' + i));
    keys.forEach(k => {
      const raw = ls.getItem(PREFIX + k); if (!raw) return;
      try { const o = JSON.parse(raw); out.push({ slot: k, savedAt: o.savedAt, month: o.month, dev: o.dev, label: o.label, company: ((o.state || {}).meta || {}).companyName || '' }); } catch (e) { /* skip */ }
    });
    return out.sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || ''));
  }

  function loadSlot(slot) {
    const ls = store(); if (!ls) return null;
    const raw = ls.getItem(PREFIX + slot); return raw ? deserialize(raw) : null;
  }

  function setPref(k, v) { const ls = store(); if (ls) try { ls.setItem(PREFIX + 'pref:' + k, JSON.stringify(v)); } catch (e) { /* storage full: the choice lasts until the page closes */ } }
  function getPref(k, d) { const ls = store(); if (!ls) return d; const r = ls.getItem(PREFIX + 'pref:' + k); try { return r == null ? d : JSON.parse(r); } catch (e) { return d; } }

  IT.save = { FORMAT, VERSION, serialize, deserialize, autosave, saveLatest, keepPrevious, saveSlot, listSlots, loadSlot, setPref, getPref };
})(globalThis.IT = globalThis.IT || {});
