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
        else r.push({ kind: 'boost', i: boost++ % L.boosts.length });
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
      case 'boost': { const b = L.boosts[r.i]; return { title: b.name, text: b.text, kind: r.kind }; }
    }
    return { title: '', text: '', kind: r.kind };
  }

  // Give the rewards of one level (products, permits and reinsurance are checked elsewhere by level)
  function grant(state, level, onlyLasting) {
    const L = C().ladder;
    ensure(state);
    rewardsAt(level).forEach(r => {
      if (r.kind === 'office') state.office = Math.max(state.office, r.i + 1);
      if (r.kind === 'badge' && !state.badges.includes(r.i)) state.badges.push(r.i);
      if (r.kind === 'boost' && !onlyLasting) {
        const b = L.boosts[r.i];
        if (b.sat) state.satisfaction = Math.min(100, state.satisfaction + b.sat);
        // boosts of the same kind don't stack: the new one replaces the old one (and restarts the clock)
        (b.mods || []).forEach(m => {
          state.mods = state.mods.filter(x => !(x.src === 'ladder' && x.k === m.k && x.p === m.p));
          state.mods.push({ k: m.k, p: m.p, v: m.v, until: state.t + m.months, src: 'ladder', label: b.name });
        });
      }
    });
  }

  function ensure(state) {
    if (state.office == null) state.office = 0;
    if (!state.badges) state.badges = [];
    if (!state.mods) state.mods = [];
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

  IT.ladder = { max, chapterStart, chapterOf, rewardsAt, describe, grant, ensure, capacityFactor, officeName, officeStage, officeBoost, upcoming };
})(globalThis.IT = globalThis.IT || {});
