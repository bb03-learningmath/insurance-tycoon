/* =====================================================================
   BECAUSE YOU... - links a result to something you decided (iteration 37)
   Analogy: a coach after the match. Not just "you lost 2-1", but "you
   lost because you left the wing open".
   Each note compares what happened with what the game's own rules say
   would have happened without your decision (your old price, no
   advert, no reinsurance). It only reads the game: no dice, no changes,
   nothing saved. Customer numbers are therefore rounded estimates.
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG, P = () => IT.products, rm = v => IT.reports.rm(v);
  const lastN = (a, n) => (a || []).slice(-n).reduce((x, y) => x + (y || 0), 0);
  const few = n => n < 1 ? 'almost nobody' : n < 20 ? 'about ' + Math.round(n) : 'about ' + (Math.round(n / 5) * 5).toLocaleString('en-MY');
  const people = (n, more) => few(n) + (n < 1 ? '' : (more || '') + (Math.round(n) === 1 ? ' customer' : ' customers'));
  const MOTOR = ['car', 'moto', 'tpo'];
  const covers = (p, key) => p === '*' || p === key || (p === 'motor' && MOTOR.includes(key)) || (p === 'takaful' && IT.takaful.isTakaful(key));

  // Prices you changed: how many stayed away or came because of it (last 3 months' changes at least)
  function prices(state, T, n, out) {
    const groups = {};
    (state.priceLog || []).filter(e => e.t <= T && e.t > T - Math.max(n, 3)).forEach(e => {
      const seg = state.products[e.p].segments[e.s], first = groups[e.p + '|' + e.s];
      groups[e.p + '|' + e.s] = first ? Object.assign(first, { to: seg.price }) : { p: e.p, s: e.s, t: e.t, from: e.from, to: seg.price, seg };
    });
    const by = {};
    Object.values(groups).filter(g => g.to !== g.from).forEach(g => {
      const M = IT.market, k = Math.min(n, T - g.t + 1), due = lastN(g.seg.hist.due, k), joined = lastN(g.seg.hist.joined, k), left = lastN(g.seg.hist.left, k);
      const lost = due * (M.retentionRate(state, g.p, g.s, g.from) - M.retentionRate(state, g.p, g.s, g.to))
        + joined * (M.newRate(state, g.p, g.s, g.from) / Math.max(1e-9, M.newRate(state, g.p, g.s, g.to)) - 1);
      const dir = g.to > g.from ? 'up' : 'down', b = by[g.p + dir] = by[g.p + dir] || { p: g.p, dir, segs: [], lost: 0, extra: 0, prem: 0 };
      b.segs.push(g); b.lost += lost; b.extra += (g.to - g.from) * Math.max(0, due - left + joined); b.prem = Math.max(b.prem, g.to);
    });
    Object.values(by).forEach(b => {
      const prod = P().get(b.p), up = b.dir === 'up', one = b.segs.length === 1, pc = b.segs.map(g => Math.round(Math.abs(g.to / g.from - 1) * 100));
      const lo = Math.max(1, Math.min(...pc)), hi = Math.max(1, ...pc);
      const what = one && prod.segments.length > 1 ? prod.short + ' prices for "' + prod.segments[b.segs[0].s].name + '"' : prod.short + ' prices';
      const lead = 'Because you ' + (up ? 'raised ' : 'cut ') + what + ' by ' + (lo === hi ? lo : lo + '-' + hi) + '%';
      const lost = Math.abs(b.lost), ex = Math.abs(b.extra);
      out.push({ k: 'price', go: 'pricing', tone: 'mixed', score: lost * b.prem + ex, lead,
        text: up ? people(lost) + (lost < 1 ? ' left over it' : ' went elsewhere') + '. Those who stayed or joined pay ' + rm(ex) + ' more a year.'
          : people(lost, ' more') + ' joined or stayed. Each pays a little less: ' + rm(ex) + ' less a year in total.' });
    });
  }

  const up2 = m => m.v > 1;
  // Decision cards and level rewards that are still working
  function effects(state, T, n, out) {
    (state.mods || []).forEach(m => {
      if (m.until < 0 && (m.at == null || T - m.at >= 12)) return;   // a lasting effect is news for a year
      if (m.at != null && m.at > T) return;
      const k = m.at == null ? n : Math.min(n, T - m.at + 1), months = state.history.months.slice(-k);
      const keys = P().activeKeys(state).filter(x => covers(m.p, x)), sum = f => keys.reduce((a, x) => a + state.products[x].segments.reduce((b, seg) => b + f(seg), 0), 0);
      const d = IT.dilemmas.def(m.src), log = d && state.dilemmaLog.filter(l => l.id === d.id).pop(), ch = log && d.choices[log.c];
      const lead = m.src === 'duel' ? 'Because you ' + (up2(m) ? 'won' : 'lost') + ' the yearly race with Madam Helena' : m.label ? 'Because you chose "' + m.label + '"' : ch ? 'Because you chose "' + ch.label + '" (' + d.title + ')' : null;
      if (!lead) return;
      const price = keys.length ? sum(s => s.monthPremium || 0) * 12 / Math.max(1, sum(s => P().policiesIn(s))) : 0, up = m.v > 1;
      let count = 0, text = '', good = up, score = 0;
      if (m.k === 'newBiz') { count = Math.abs(sum(s => lastN(s.hist.joined, k)) * (1 - 1 / m.v)); text = people(count, up ? ' more' : ' fewer') + ' joined.'; score = count * price; }
      else if (m.k === 'retention') { count = Math.abs(sum(s => lastN(s.hist.due, k) - lastN(s.hist.left, k)) * (1 - 1 / m.v)); text = people(count) + (up ? ' stayed who would have left.' : ' left who would have stayed.'); score = count * price; }
      else if (m.k === 'sev' || m.k === 'commission') {
        const base = m.k === 'sev' ? months.reduce((a, r) => a + keys.reduce((b, x) => b + (r.byProduct && r.byProduct[x] ? r.byProduct[x].claims : 0), 0), 0) : months.reduce((a, r) => a + (r.commission || 0), 0);
        count = Math.abs(base * (1 / m.v - 1)); good = !up; score = count; text = (m.k === 'sev' ? 'new claims' : 'agents\' commission') + ' cost about ' + rm(count) + (up ? ' more.' : ' less.');
      }
      if (text && (m.k === 'newBiz' || m.k === 'retention' ? count >= 1 : count >= 500)) out.push({ k: 'choice', who: d && d.who, good, score, lead, text });
    });
  }

  function covered(state, T, n, out) {
    const ms = state.history.months.slice(-n), back = ms.reduce((a, m) => a + (m.recovered || 0), 0), cost = ms.reduce((a, m) => a + (m.reCost || 0), 0);
    if (state.reinsurance !== 'none' && back > 20000) out.push({ k: 're', go: 'reinsurance', good: true, score: back, lead: 'Because you bought reinsurance', text: 'your reinsurer paid ' + rm(back) + ' of your claims. The cover cost you ' + rm(cost) + '.' });
  }

  function signed(state, T, n, out) {
    IT.signoff.ensure(state).log.filter(r => !r.auto && r.at != null && r.at > T - n).forEach(r => {
      if (r.ch === 'inv' && r.saved) out.push({ k: 'sign', go: 'claims', good: true, score: r.saved * 2, lead: 'Because you sent an investigator', text: 'a false claim was caught. You kept ' + rm(r.saved) + '.' });
      if (r.ch === 'offer' && r.ok && r.off) out.push({ k: 'sign', go: 'claims', good: true, score: r.off, lead: 'Because you offered less on a big claim', text: 'you paid ' + rm(r.off) + ' less.' });
    });
  }

  function opened(state, T, n, out) {
    P().activeKeys(state).forEach(key => {
      const pr = state.products[key], age = T - pr.unlockedAt;
      if (!pr.unlockedAt || age < 0 || age >= 12) return;
      const pol = P().productPolicies(state, key), prem = pr.segments.reduce((a, s) => a + lastN(s.hist.prem, n), 0);
      out.push({ k: 'new', go: 'pricing', good: true, score: prem * 0.5, lead: 'Because you started selling ' + P().get(key).name, text: 'you now have ' + pol.toLocaleString('en-MY') + ' more policies, paying ' + rm(prem) + (n === 1 ? ' last month.' : ' this quarter.') });
    });
  }

  function invested(state, T, n, out) {
    const s = IT.investments.style(state), safe = C().investments.styles[0]; if (n < 3 || !s || s.id === safe.id) return;
    const ms = state.history.months.slice(-n), got = ms.reduce((a, m) => a + (m.invest || 0), 0), would = ms.reduce((a, m) => a + (m.cash || 0), 0) * safe.mean / 12;
    if (!isFinite(would) || Math.abs(got - would) < 10000) return;
    out.push({ k: 'invest', go: 'invest', good: got > would, score: Math.abs(got - would) * 0.7, lead: 'Because you invest in the ' + s.name + ' style', text: 'your cash earned ' + rm(got) + '. Safe would have earned about ' + rm(would) + '.' });
  }

  // The notes for the last n months played, the most important first
  function notes(state, n, most) {
    const T = state.t - 1, out = [];
    if (T < 0) return out;
    [prices, effects, covered, signed, opened, invested].forEach(f => f(state, T, n, out));
    // at most two about prices, so other decisions get their turn
    let pr = 0;
    return out.sort((a, b) => b.score - a.score).filter(x => x.k !== 'price' || ++pr <= 2).slice(0, most || 3)
      .map(x => Object.assign(x, { tone: x.tone || (x.good ? 'good' : 'bad') }));
  }

  IT.because = { notes };
})(globalThis.IT = globalThis.IT || {});
