/* =====================================================================
   DASHBOARD - the five numbers that matter, warning lights, trends
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products;

  // Warning lights: green / amber / red with a plain-language reason
  function lights(st) {
    const out = [];
    const sol = IT.reserves.solvencyRatio(st), sl = IT.reserves.solvencyLevel(sol);
    out.push({ name: 'Solvency', level: sl === 'ok' ? 'ok' : sl === 'amber' ? 'amber' : 'red',
      text: sl === 'ok' ? 'Comfortable cushion above the regulator\'s minimum.' : 'Capital is thin compared with what the regulator requires.' });
    const cover = st.finance.reserves > 0 ? st.cash / st.finance.reserves : 99;
    out.push({ name: 'Reserves covered by cash', level: cover >= 1.5 ? 'ok' : cover >= 1.1 ? 'amber' : 'red',
      text: cover >= 99 ? 'No unpaid claims.' : 'Cash is ' + cover.toFixed(1) + 'x the money promised to claimants.' });
    const m = st.history.months.slice(-3);
    const prem = m.reduce((a, r) => a + r.premium, 0), inc = m.reduce((a, r) => a + r.incurred + r.expenses, 0);
    const cr = prem > 0 ? inc / prem : 0;
    out.push({ name: 'Profitability (last 3 months)', level: !m.length ? 'ok' : cr < 1 ? 'ok' : cr < 1.1 ? 'amber' : 'red',
      text: m.length ? 'Combined ratio ' + F.pct(cr) + (cr < 1 ? ': making money on insurance.' : ': paying out more than you take in.') : 'No results yet.' });
    const last = st.history.months[st.history.months.length - 1];
    const backlog = last ? last.backlog : 0;
    out.push({ name: 'Claims desk', level: backlog === 0 ? 'ok' : backlog < (last.capacity || 1) * 0.5 ? 'amber' : 'red',
      text: backlog ? backlog + ' claims over capacity last month: payments will be slower.' : 'Keeping up with new claims.' });
    out.push({ name: 'Customer satisfaction', level: st.satisfaction >= 70 ? 'ok' : st.satisfaction >= 55 ? 'amber' : 'red',
      text: Math.round(st.satisfaction) + '/100. Slow claim payments push customers away.' });
    return out;
  }

  IT.ui.screens.dashboard = {
    title: 'Dashboard',
    subtitle: app => 'A snapshot of ' + F.esc(app.state.meta.companyName) + ' at the start of ' + F.month(app.state.t),
    render(app) {
      const st = app.state, H = st.history.months, last = H[H.length - 1];
      const cap = IT.reserves.capital(st), sol = IT.reserves.solvencyRatio(st);
      const q = st.history.quarters[st.history.quarters.length - 1];
      const recent = H.slice(-12);
      const kpi = (label, value, sub, sparkVals, cls, help) => `<div class="card kpi-card ${cls || ''}">
          <div class="kpi-label">${label}${help ? ` <span class="help" title="${F.esc(help)}">?</span>` : ''}</div>
          <div class="kpi-value">${value}</div><div class="kpi-sub muted">${sub || ''}</div>${sparkVals ? IT.charts.spark(sparkVals) : ''}</div>`;
      const kpis = [
        kpi('Cash', F.rm(st.cash), 'Money in the bank', recent.map(r => r.cash)),
        kpi('Reserves', F.rm(st.finance.reserves), 'Promised to claimants', recent.map(r => r.reserves), '', IT.learn.GLOSSARY.reserves.analogy),
        kpi('Capital', F.rm(cap), 'Cash minus reserves', recent.map(r => r.capital), cap < 0 ? 'bad' : '', IT.learn.GLOSSARY.capital.analogy),
        kpi('Premiums in', last ? F.rm(last.premium) : '-', 'Last month', recent.map(r => r.premium)),
        kpi('Claims paid', last ? F.rm(last.paidNet) : '-', 'Last month' + (last && last.recovered ? ', after ' + F.rm(last.recovered) + ' from reinsurers' : ''), recent.map(r => r.paidNet)),
        kpi('Loss ratio', q ? F.pct(q.lr) : '-', q ? 'Last quarter (' + F.esc(q.label) + ')' : 'After your first quarter', st.history.quarters.slice(-8).map(x => x.lr), '', IT.learn.GLOSSARY.lossRatio.analogy),
        kpi('Combined ratio', q ? F.pct(q.cr) : '-', q ? (q.cr < 1 ? 'Under 100%: profit' : 'Over 100%: loss') : 'After your first quarter', st.history.quarters.slice(-8).map(x => x.cr), q ? (q.cr < 1 ? 'good' : 'bad') : '', IT.learn.GLOSSARY.combinedRatio.analogy),
        kpi('Customers', F.num(P.totalPolicies(st)), last ? F.signed(last.joined) + ' joined, ' + F.num(last.left) + ' left last month' : '', recent.map(r => r.policies))
      ].join('');

      const L = lights(st).map(l => `<li class="light-row"><span class="light ${l.level}" aria-label="${l.level === 'ok' ? 'green' : l.level}"></span><div><b>${l.name}</b><div class="muted small">${F.esc(l.text)}</div></div></li>`).join('');

      const chart = IT.charts.lineChart({
        title: 'Premium and claims, last 24 months',
        labels: H.slice(-24).map(r => F.month(r.t).slice(0, 3)),
        series: [
          { name: 'Premium in', values: H.slice(-24).map(r => r.premium), color: 'var(--c1)' },
          { name: 'Claims cost', values: H.slice(-24).map(r => r.incurred), color: 'var(--c2)' },
          { name: 'Running costs', values: H.slice(-24).map(r => r.expenses), color: 'var(--c3)', dash: '4 3' }
        ],
        yFormat: v => F.rmAxis(v), height: 210
      });

      const prodRows = P.activeKeys(st).map(k => {
        const p = P.get(k), b = last && last.byProduct && last.byProduct[k];
        return `<tr><td>${F.esc(p.short)}</td><td class="num">${F.num(P.productPolicies(st, k))}</td><td class="num">${b ? F.rm(b.premium) : '-'}</td><td class="num">${b ? F.num(b.count) : '-'}</td></tr>`;
      }).join('');

      const active = st.events.active.map(a => `<li><b>${F.esc(IT.events.def(a.id).name)}</b> <span class="muted small">until ${F.month(a.end)}</span></li>`).join('');
      const next = IT.progression.nextThreshold(st.level);
      const nextProd = P.list().find(p => !P.isUnlocked(st, p.key));
      const goal = nextProd ? (() => {
        const chk = IT.progression.canUnlock(st, nextProd.key);
        return `<p>Next product: <b>${F.esc(nextProd.name)}</b> (level ${nextProd.level})</p>
          <ul class="checklist">
            <li class="${st.level >= nextProd.level ? 'done' : ''}">Reach level ${nextProd.level}${next ? ` (${F.num(st.cp)} / ${F.num(IT.CONFIG.levelThresholds[nextProd.level - 1])} CP)` : ''}</li>
            <li class="${IT.reserves.capital(st) - nextProd.licenceFee >= nextProd.minCapital ? 'done' : ''}">Capital of ${F.rm(nextProd.minCapital)} after the ${F.rm(nextProd.licenceFee)} fee</li>
          </ul>${chk.ok ? '<button class="btn small primary" data-action="go" data-screen="licences">Apply for licence</button>' : ''}`;
      })() : '<p>All products licensed. Keep the company healthy.</p>';

      return `<section class="kpi-grid" aria-label="Key numbers">${kpis}</section>
        <div class="grid-2">
          <section class="card"><h2>Warning lights</h2><ul class="lights">${L}</ul></section>
          <section class="card"><h2>Trend</h2>${chart}</section>
        </div>
        <div class="grid-3">
          <section class="card"><h2>Products</h2><table class="table compact"><thead><tr><th>Product</th><th class="num">Customers</th><th class="num">Premium/mo</th><th class="num">Claims/mo</th></tr></thead><tbody>${prodRows}</tbody></table></section>
          <section class="card"><h2>Goals</h2>${goal}</section>
          <section class="card"><h2>Events</h2>${active ? '<ul class="plain">' + active + '</ul>' : '<p class="muted">No active shocks. Calm seas.</p>'}
            <h3 class="small">Latest news</h3><ul class="plain small">${st.news.slice(-4).reverse().map(n => `<li>${F.esc(n.text)}</li>`).join('')}</ul></section>
        </div>`;
    }
  };
})(globalThis.IT = globalThis.IT || {});
