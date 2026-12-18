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
  const VERSION = 2;
  const AUTO_KEYS = 8;
  const PREFIX = 'insurance-tycoon:';

  // Each entry upgrades a save from version N to N+1.
  const MIGRATIONS = {
    // 1 -> 2 (iteration 13): the 10 districts. Old games open with Johor Bahru and Kulai, like a new game.
    1: function (state) { IT.districts.initState(state); return state; }
  };

  function serialize(state, label) {
    return JSON.stringify({ format: FORMAT, version: VERSION, savedAt: new Date().toISOString(), label: label || '',
      dev: !!state.meta.dev, seed: state.meta.seed, month: state.t, state });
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

  function saveSlot(state, slot) {
    const ls = store(); if (!ls) return false;
    ls.setItem(PREFIX + slot, serialize(state, slot));
    return true;
  }

  function listSlots() {
    const ls = store(); if (!ls) return [];
    const out = [];
    const keys = ['manual'].concat(Array.from({ length: AUTO_KEYS }, (_, i) => 'auto' + i));
    keys.forEach(k => {
      const raw = ls.getItem(PREFIX + k); if (!raw) return;
      try { const o = JSON.parse(raw); out.push({ slot: k, savedAt: o.savedAt, month: o.month, dev: o.dev, label: o.label }); } catch (e) { /* skip */ }
    });
    return out.sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || ''));
  }

  function loadSlot(slot) {
    const ls = store(); if (!ls) return null;
    const raw = ls.getItem(PREFIX + slot); return raw ? deserialize(raw) : null;
  }

  function setPref(k, v) { const ls = store(); if (ls) ls.setItem(PREFIX + 'pref:' + k, JSON.stringify(v)); }
  function getPref(k, d) { const ls = store(); if (!ls) return d; const r = ls.getItem(PREFIX + 'pref:' + k); return r == null ? d : JSON.parse(r); }

  IT.save = { FORMAT, VERSION, serialize, deserialize, autosave, saveSlot, listSlots, loadSlot, setPref, getPref };
})(globalThis.IT = globalThis.IT || {});
