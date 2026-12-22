/* =====================================================================
   LADDER - about 200 levels in 12 chapters (iteration 17)
   Analogy: a long staircase with a landing (chapter) every 16-17 steps.
   Every step gives something: a product licence to apply for, a
   district permit, reinsurance, a new decision card, or else an office
   upgrade, a badge or a small one-off boost.
   The reward list is worked out from the config, so changing a
   product's level moves its reward with it.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG;

  const max = () => C().ladder.maxLevel;
  const chapterCount = () => C().ladder.chapters.length;
  // first level of each chapter: 1, 18, 34, 51, ... (12 chapters over 200 levels)
  const chapterStart = c => Math.round(1 + (c - 1) * max() / chapterCount());
  function chapterOf(level) {
    let c = 1; while (c < chapterCount() && level >= chapterStart(c + 1)) c++;
    return { n: c, name: C().ladder.chapters[c - 1], start: chapterStart(c), end: c < chapterCount() ? chapterStart(c + 1) - 1 : max() };
  }

  // The rewards of every level, worked out once per config
  let table = null, tableSrc = null;
  function build() {
    const cfg = C(), L = cfg.ladder, t = [];
    let office = 0, badge = 0, boost = 0;
    for (let lvl = 1; lvl <= L.maxLevel; lvl++) {
      const r = [];
      cfg.products.filter(p => p.level === lvl && lvl > 1).forEach(p => r.push({ kind: 'product', key: p.key }));
      if (cfg.reinsurance.unlockLevel === lvl) r.push({ kind: 'reinsurance' });
      if (cfg.investments && cfg.investments.unlockLevel === lvl) r.push({ kind: 'invest' });
      cfg.reinsurance.options.filter(o => o.level === lvl).forEach(o => r.push({ kind: 'option', id: o.id }));
      const permits = cfg.districtPermitLevels.filter(x => x === lvl).length;
      if (permits) r.push({ kind: 'permit', n: permits });
      cfg.dilemmas.filter(d => d.minLevel === lvl).forEach(d => r.push({ kind: 'card', id: d.id }));
      if (!r.length && lvl > 1) {
        // fillers: offices every 10 levels, badges every 5, small boosts in between; mastery levels alternate office and badge
        const useOffice = lvl > 175 ? lvl % 2 === 0 : lvl % 10 === 0;
        const useBadge = lvl > 175 ? !useOffice : lvl % 5 === 0;
        if (useOffice && office < L.offices.length) r.push({ kind: 'office', i: office++ });
        else if ((useBadge || useOffice) && badge < L.badges.length) r.push({ kind: 'badge', i: badge++ });
        else { const n = boost++, X = L.extras; r.push({ kind: 'boost', i: n % L.boosts.length, ids: [L.boosts[n % L.boosts.length].id, X[2 * n % X.length].id, X[(2 * n + 1) % X.length].id] }); }
      }
      t[lvl] = r;
    }
    return t;
  }
  function rewardsAt(level) {
    if (!table || tableSrc !== C()) { table = build(); tableSrc = C(); }
    return table[level] || [];
  }

  // One line of plain words per reward
  function describe(r) {
    const L = C().ladder;
    switch (r.kind) {
      case 'product': return { title: IT.products.get(r.key).name, text: 'A new licence you can apply for', kind: r.kind };
      case 'reinsurance': return { title: 'Reinsurance', text: 'Pass part of big claims and floods to a reinsurer', kind: r.kind };
      case 'invest': return { title: 'Investment styles', text: 'Invest the float more boldly: Balanced and Bold styles', kind: r.kind };
      case 'option': return { title: C().reinsurance.options.find(o => o.id === r.id).name, text: 'A stronger reinsurance option', kind: r.kind };
      case 'permit': return { title: 'District permit' + (r.n > 1 ? 's (' + r.n + ')' : ''), text: 'Open a branch office in a new district', kind: r.kind };
      case 'card': return { title: 'New decision card', text: '"' + C().dilemmas.find(d => d.id === r.id).title + '" can now come up', kind: r.kind };
      case 'office': return { title: 'Office upgrade', text: L.offices[r.i] + ' (claims team +' + Math.round(L.officeCapacityStep * 100) + '%)', kind: r.kind };
      case 'badge': return { title: 'Badge', text: L.badges[r.i], kind: r.kind };
      case 'boost': return { title: 'Pick your reward', text: r.ids.map(id => reward(id).name.toLowerCase()).join(', or '), kind: r.kind };
    }
    return { title: '', text: '', kind: r.kind };
  }

  const reward = id => C().ladder.boosts.concat(C().ladder.extras).find(b => b.id === id);
  // Rewards you can pick (iteration 37). They wait in state.picks until you choose.
  function offer(state, level, ids) {
    const X = C().ladder.extras.map(x => x.id);
    // a voucher is no use once every licence is bought: offer something else
    const useful = id => id !== 'voucher' || IT.products.list().some(p => !IT.products.isUnlocked(state, p.key));
    const o = ids.filter(useful); X.filter(id => useful(id) && !o.includes(id)).forEach(id => { if (o.length < ids.length) o.push(id); });
    state.picks.push({ l: level, o });
    while (state.picks.length > C().ladder.picksKept) pick(state, state.picks[0].l, state.picks[0].o[0]);
  }
  function pick(state, level, id) {
    ensure(state);
    const k = state.picks.findIndex(x => x.l === level); if (k < 0 || !state.picks[k].o.includes(id)) return null;
    state.picks.splice(k, 1);
    const b = reward(id), res = { id, level, name: b.name, text: b.text };
    if (b.sat) state.satisfaction = Math.min(100, state.satisfaction + b.sat);
    if (b.voucher) state.voucher = b.voucher;
    if (b.grant) { const last = state.history.months[state.history.months.length - 1]; res.cash = Math.round(Math.max(b.grant.min, (last ? last.premium : 0) * b.grant.prem)); state.cash += res.cash; state.finance.oneOffThisMonth = (state.finance.oneOffThisMonth || 0) - res.cash; }
    // rewards of the same kind don't stack: the new one replaces the old one (and restarts the clock)
    (b.mods || []).forEach(m => {
      state.mods = state.mods.filter(x => !(x.src === 'ladder' && x.k === m.k && x.p === m.p));
      state.mods.push({ k: m.k, p: m.p, v: m.v, until: state.t + m.months, at: state.t, src: 'ladder', label: b.name });
    });
    IT.reserves.recompute(state);
    return res;
  }
  const waiting = state => ensure(state).picks.map(x => ({ level: x.l, options: x.o.map(reward) }));

  // Give the rewards of one level (products, permits and reinsurance are checked elsewhere by level)
  function grant(state, level, onlyLasting) {
    ensure(state);
    rewardsAt(level).forEach(r => {
      if (r.kind === 'office') state.office = Math.max(state.office, r.i + 1);
      if (r.kind === 'badge' && !state.badges.includes(r.i)) state.badges.push(r.i);
      if (r.kind === 'boost' && !onlyLasting) {
        offer(state, level, r.ids);
      }
    });
  }

  function ensure(state) {
    if (state.office == null) state.office = 0;
    if (!state.badges) state.badges = [];
    if (!state.mods) state.mods = [];
    if (!state.picks) state.picks = [];
    return state;
  }

  // claims team capacity from office upgrades
  // The building on the dashboard: which stage the office upgrades have reached
  function officeStage(state) {
    const S = C().ladder.officeStages || [{ at: 0, name: 'Shophouse' }], n = state.office || 0;
    let i = 0; while (i + 1 < S.length && n >= S[i + 1].at) i++;
    return { i, name: S[i].name, stages: S, next: S[i + 1] || null };
  }
  const officeBoost = state => 1 + officeStage(state).i * (C().ladder.officeStageNewBiz || 0);
  const capacityFactor = state => 1 + (state.office || 0) * C().ladder.officeCapacityStep;
  const officeName = state => state.office ? C().ladder.offices[state.office - 1] : 'A shophouse office in Johor Bahru';

  // the next few levels and what they bring (for the "Next rewards" strip)
  function upcoming(state, n) {
    const out = [];
    for (let l = state.level + 1; l <= max() && out.length < n; l++)
      out.push({ level: l, cp: C().levelThresholds[l - 1], rewards: rewardsAt(l).map(describe) });
    return out;
  }

  IT.ladder = { max, chapterStart, chapterOf, rewardsAt, describe, grant, ensure, capacityFactor, officeName, officeStage, officeBoost, upcoming, pick, waiting, reward };
})(globalThis.IT = globalThis.IT || {});
