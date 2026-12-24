/* =====================================================================
   DILEMMAS - decision cards
   Every so often the company faces a choice with a trade-off (hire extra
   claims staff after a flood, accept a discount for a big client, ...).
   The choice can cost money now and change things for a few months
   through "modifiers": temporary multipliers on new customers, renewals,
   claims-team capacity, claim sizes or commission.
   If nobody chooses (simulator, autopilot), the card's default choice is
   applied automatically at the start of the next month.
   Cards with "who" belong to a person's story: see people.js.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products, R = () => IT.rng;
  const MOTOR = ['car', 'moto', 'tpo'];

  function ensure(state) {
    if (!state.mods) state.mods = [];
    if (!state.dilemmaLog) state.dilemmaLog = [];
    if (state.dilemma === undefined) state.dilemma = null;
  }

  // Run once when a save loads: saves from before iteration 10 could hold a one-time offer bought twice
  function repair(state) {
    ensure(state);
    const seen = {};
    state.mods = state.mods.filter(m => {
      const d = def(m.src); if (!d || !d.once || m.until >= 0) return true;
      const key = m.src + '|' + m.k + '|' + m.p; if (seen[key]) return false; seen[key] = 1; return true;
    });
  }

  function def(id) { return C().dilemmas.find(d => d.id === id); }

  // Combined multiplier of all active modifiers of kind k for a product key ('*' = company-wide)
  function modifier(state, k, key) {
    let v = IT.partners && state.partners ? IT.partners.modifier(state, k, key) : 1;
    for (const e of IT.people.effects(state)) if (e.k === k && (e.p === '*' || e.p === key || (e.p === 'motor' && MOTOR.includes(key)))) v *= e.v;   // what people who trust you do
    if (!state.mods || !state.mods.length) return v;
    for (const m of state.mods) {
      if (m.k !== k) continue;
      if (m.until >= 0 && state.t >= m.until) continue;
      if (m.p === '*' || m.p === key || (m.p === 'motor' && MOTOR.includes(key)) || (m.p === 'takaful' && IT.takaful && IT.takaful.isTakaful(key))) v *= m.v;
    }
    return v;
  }

  function expire(state) {
    if (state.mods) state.mods = state.mods.filter(m => m.until < 0 || m.until > state.t);
  }

  function eligible(state, d) {
    if (d.trigger) return false;
    if (!IT.people.ready(state, d)) return false;   // a person's story: once each, in order
    if (d.minLevel && state.level < d.minLevel) return false;
    if (d.needs && !d.needs.every(k => state.products[k] && state.products[k].active)) return false;
    if (d.maxSatisfaction != null && state.satisfaction > d.maxSatisfaction) return false;
    const last = state.dilemmaLog.filter(l => l.id === d.id).pop();
    // a one-time offer that was taken never returns (its permanent effect is the record:
    // the decision log only keeps the last 60 entries)
    if (d.once && ((last && last.c === 0) || state.mods.some(m => m.src === d.id && m.until < 0))) return false;
    if (last && state.t - last.t < (d.cooldownMonths || C().dilemmaSettings.cooldownMonths)) return false;
    return true;
  }

  function fill(text, data) { return text.replace(/\{(\w+)\}/g, (_, k) => data[k] != null ? String(data[k]) : ''); }

  function makePending(state, d, rec, extra) {
    const data = Object.assign({}, extra || {}, d.id.startsWith('shariah_') && IT.takaful ? IT.takaful.cardData(state) : {});
    if (rec) data.claims = rec.reported;
    const add = d.choices.find(c => c.add);
    if (add) {
      const a = add.add, seg = state.products[a.p].segments[a.si];
      data.n = Math.max(a.min || 0, Math.round(P().productPolicies(state, a.p) * a.share));
      data.disc = Math.round((1 - a.price) * 100);
      data.price = seg.price;
    }
    state.dilemma = { id: d.id, t: state.t, data, text: fill(IT.people.textOf(state, d), data) };
    return state.dilemma;
  }

  // Called at the end of each month (state.t is still the month just played)
  function roll(state, out, rec) {
    ensure(state);
    const S = C().dilemmaSettings;
    if (state.flags.gameOver || state.dilemma || state.t < S.firstMonth) return null;
    // a pandemic brings the "do we cover it?" decision, if you sell travel or medical cover
    const pc = def('pandemic_cover');
    if (pc && out.events.some(e => e.id === 'pandemic') && pc.needsAny.some(k => state.products[k] && state.products[k].active)) return makePending(state, pc, rec);
    // a flood that started this month always brings the claims-backlog decision
    if (out.events.some(e => e.id === 'flood')) return makePending(state, def('flood_backlog'), rec);
    // two months after a flood: the relief-fund request
    const floodAgo = state.events.log.some(l => l.id === 'flood' && state.t - l.t === 2);
    if (floodAgo && def('flood_relief') && R().next(state) < S.reliefChance) return makePending(state, def('flood_relief'), rec);
    // takaful home customers hit by the flood: the Shariah committee suggests a gift from the fund
    const hb = def('shariah_hibah');
    if (floodAgo && hb && P().isUnlocked(state, 'thome') && R().next(state) < S.hibahChance) return makePending(state, hb, rec);
    const lastT = state.dilemmaLog.length ? state.dilemmaLog[state.dilemmaLog.length - 1].t : -99;
    if (state.t - lastT < S.minGapMonths) return null;
    if (R().next(state) >= (state.t < S.earlyMonths ? S.earlyChance : S.monthlyChance)) return null;
    const list = C().dilemmas.filter(d => eligible(state, d));
    if (!list.length) return null;
    const story = list.filter(IT.people.isStory), other = list.filter(d => !IT.people.isStory(d));
    const from = !story.length ? other : !other.length ? story : R().next(state) < S.storyShare ? story : other;
    return makePending(state, R().pick(state, from), rec);
  }

  function costOf(state, ch) {
    if (!ch.cost) return 0;
    const last = state.history.months[state.history.months.length - 1];
    return Math.round((ch.cost.fixed || 0) + (ch.cost.prem || 0) * (last ? last.premium : 0));
  }

  // Apply the player's choice. Returns a short report for the UI.
  function choose(state, idx, auto) {
    ensure(state);
    const pend = state.dilemma;
    if (!pend) return null;
    const d = def(pend.id), ch = d.choices[idx];
    if (!ch) return null;
    const cost = costOf(state, ch);
    if (cost) { state.cash -= cost; state.finance.oneOffThisMonth += cost; }
    const odds = IT.people.chance(state, d, ch), happens = odds == null || R().next(state) < odds;
    IT.people.note(state, d, idx, happens);
    if (happens) {
      if (ch.sat) state.satisfaction = Math.max(0, Math.min(100, state.satisfaction + ch.sat));
      if (ch.cp) (state.pendingAwards = state.pendingAwards || []).push({ reason: 'Decision: ' + d.title.toLowerCase(), cp: ch.cp });
      (ch.mods || []).forEach(m => state.mods.push({ k: m.k, p: m.p, v: m.v, until: m.months ? state.t + m.months : -1, at: state.t, src: d.id }));
      if (ch.act) { if (ch.act.startsWith('partners:')) IT.partners.act(state, ch.act.slice(9)); else if (ch.act.startsWith('takaful:')) IT.takaful.act(state, ch.act.slice(8)); else IT.oversight.act(state, ch.act); }
      if (ch.add) {
        const a = ch.add, seg = state.products[a.p].segments[a.si], m = state.t % 12;
        const n = pend.data.n, price = Math.round(seg.price * a.price);
        const total = seg.counts[m] + n;
        seg.prices[m] = Math.round((seg.prices[m] * seg.counts[m] + price * n) / total);
        seg.counts[m] = total; seg.joinedTotal = (seg.joinedTotal || 0) + n;
      }
    }
    // some choices have a price when they go wrong
    if (!happens) (ch.failMods || []).forEach(m => state.mods.push({ k: m.k, p: m.p, v: m.v, until: state.t + m.months, at: state.t, src: d.id }));
    const result = happens ? ch.result : (ch.failResult || ch.result);
    state.dilemmaLog.push({ id: d.id, t: state.t, c: idx, ok: happens, cost });
    if (state.dilemmaLog.length > 60) state.dilemmaLog.shift();
    state.inbox.push({ t: state.t, kind: 'decision', title: d.title.replace(/\?$/, '') + (d.title.includes(':') ? ' - ' : ': ') + ch.label, body: (auto ? '(Decided automatically.) ' : '') + result + (cost ? ' Cost: ' + IT.reports.rm(cost) + '.' : '') });
    state.dilemma = null;
    IT.reserves.recompute(state);
    return { title: d.title, label: ch.label, result, cost, happened: happens, who: d.who || null, trust: d.who ? IT.people.trust(state, d.who) : null };
  }

  // Simulator / autopilot / skipped: take the default choice, but when capital is thin
  // (solvency under 150%) take the cheapest option instead, as a prudent CEO would
  function autoResolve(state) {
    ensure(state);
    if (!state.dilemma) return null;
    const d = def(state.dilemma.id);
    let idx = d.def || 0;
    if (IT.reserves.solvencyRatio(state) < 1.5) {
      const costs = d.choices.map(ch => costOf(state, ch));
      if (costs[idx] > 0) idx = costs.indexOf(Math.min(...costs));
    }
    return choose(state, idx, true);
  }

  // For the UI: the pending card with its costs worked out
  function view(state) {
    ensure(state);
    const pend = state.dilemma; if (!pend) return null;
    const d = def(pend.id);
    return { id: d.id, title: d.title, who: d.who || null, pic: d.pic || null, text: pend.text, def: d.def || 0,
      choices: d.choices.map((ch, i) => ({ i, label: ch.label, hint: ch.hint ? fill(ch.hint, pend.data || {}) : ch.hint, cost: costOf(state, ch), chance: IT.people.chance(state, d, ch) })) };
  }

  // For the UI: modifiers in force, in plain words
  function activeEffects(state) {
    ensure(state);
    const names = { newBiz: 'new customers', retention: 'renewals', capacity: 'claims team capacity', sev: 'claim costs', commission: 'agent commission' };
    return state.mods.filter(m => m.until < 0 || state.t < m.until).map(m => {
      const prod = m.p === '*' ? 'all products' : m.p === 'motor' ? 'motor' : m.p === 'takaful' ? 'takaful' : P().get(m.p).short;
      const pct = Math.round((m.v - 1) * 100);
      return { text: (pct > 0 ? '+' : '') + pct + '% ' + names[m.k] + ' (' + prod + ')', until: m.until, src: m.label || (def(m.src) ? def(m.src).title : ''),
        good: m.k === 'sev' || m.k === 'commission' ? m.v < 1 : m.v > 1 };
    });
  }

  IT.dilemmas = { ensure, repair, modifier, expire, roll, choose, autoResolve, view, activeEffects, def, makePending };
})(globalThis.IT = globalThis.IT || {});
