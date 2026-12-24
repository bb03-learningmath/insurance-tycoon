/* =====================================================================
   MANAGEMENT REPORT - ratios over time, quarterly and annual tables
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt;

  IT.ui.screens.reports = {
    title: 'Management report',
    subtitle: () => 'How the company is doing.',
    render(app) {
      const st = app.state, Q = st.history.quarters, Y = st.history.years;
      const v = app.view.reports || (app.view.reports = { tab: 'quarters' });
      // long games: charts can show every year instead of the last 20 quarters
      const allYears = v.range === 'all' && Y.length > 5;
      const pts = allYears ? Y.map(y => Object.assign({}, y, { label: y.label })) : Q.slice(-20);
      const last = pts;
      const ratios = IT.charts.lineChart({
        title: 'Loss, expense and combined ratio by quarter',
        labels: last.map(q => allYears ? String(q.label).replace(/^Year /, '') : q.label.replace(' 20', " '")),
        series: [
          { name: 'Loss ratio', values: last.map(q => q.lr), color: 'var(--c2)' },
          { name: 'Expense ratio', values: last.map(q => q.er), color: 'var(--c3)' },
          { name: 'Combined ratio', values: last.map(q => q.cr), color: 'var(--c1)', width: 3 }
        ],
        refLine: { value: 1, label: '100%: break-even' }, yFormat: v => F.pct(v), yMax: 2.5, height: 240
      });
      const capChart = IT.charts.lineChart({
        title: 'Capital and required capital',
        labels: last.map(q => allYears ? String(q.label).replace(/^Year /, '') : q.label.replace(' 20', " '")),
        series: [
          { name: 'Capital', values: last.map(q => q.capital), color: 'var(--c1)' },
          { name: 'Reserves', values: last.map(q => q.reserves), color: 'var(--c3)', dash: '4 3' }
        ],
        yFormat: v => F.rmAxis(v), height: 200
      });
      const qShown = v.allQ ? Q : Q.slice(-12);
      const qRows = qShown.slice().reverse().map(q => `<tr><td>${F.esc(q.label)}</td><td class="num">${F.rm(q.premium)}</td><td class="num">${F.rm(q.incurred)}</td><td class="num">${F.rm(q.expenses)}</td>
        <td class="num">${F.pct(q.lr, 1)}</td><td class="num">${F.pct(q.er, 1)}</td><td class="num ${q.cr < 1 ? 'good' : 'bad'}"><b>${F.pct(q.cr, 1)}</b></td>
        <td class="num ${q.uw >= 0 ? 'good' : 'bad'}">${F.rm(q.uw)}</td><td class="num ${(q.invest || 0) >= 0 ? '' : 'bad'}">${F.rm(q.invest || 0)}</td><td class="num">${F.num(q.policies)}</td><td class="num">${F.pct(q.solvency)}</td><td class="num">${q.cpGained >= 0 ? '+' : ''}${q.cpGained || 0}</td></tr>`).join('');
      const yRows = Y.slice().reverse().map(y => `<tr><td>${F.esc(y.label)}</td><td><span class="grade-chip g${y.grade.letter}">${y.grade.letter}</span></td><td class="num">${F.rm(y.premium)}</td>
        <td class="num">${F.pct(y.lr, 1)}</td><td class="num">${F.pct(y.er, 1)}</td><td class="num ${y.cr < 1 ? 'good' : 'bad'}"><b>${F.pct(y.cr, 1)}</b></td><td class="num ${y.uw >= 0 ? 'good' : 'bad'}">${F.rm(y.uw)}</td><td class="num ${(y.invest || 0) >= 0 ? '' : 'bad'}">${F.rm(y.invest || 0)}</td>
        <td class="num">${F.num(y.policies)}</td><td class="num">${F.pct(y.solvency)}</td><td class="num">${y.level}</td></tr>`).join('');
      const lastQ = Q[Q.length - 1];
      // results by product over the last 4 quarters
      const byP = {};
      Q.slice(-4).forEach(q => Object.keys(q.byProduct || {}).forEach(k => {
        const b = byP[k] || (byP[k] = { premium: 0, claims: 0 }); b.premium += q.byProduct[k].premium; b.claims += q.byProduct[k].claims;
      }));
      const totP = Object.keys(byP).reduce((a, k) => a + byP[k].premium, 0) || 1;
      // Over 12 products: bars per family first (button to show every product)
      const pKeys = Object.keys(byP).filter(k => byP[k].premium > 0);
      const famView = pKeys.length > 12 && !v.allProducts;
      let groups = pKeys.map(k => ({ label: IT.products.get(k).short, keys: [k] }));
      if (famView) {
        const FAM = IT.ui.FAMILY || {}, FAMN = IT.ui.FAMILY_NAME || {};
        groups = Object.keys(FAMN).map(f => ({ label: FAMN[f], keys: pKeys.filter(k => FAM[k] === f) })).filter(g => g.keys.length);
      }
      const prodRows = groups.map(g => { const pr = g.keys.reduce((a, k) => a + byP[k].premium, 0), cl = g.keys.reduce((a, k) => a + byP[k].claims, 0);
          return { label: g.label, value: cl / pr, note: F.rm(pr) + (pr / totP < 0.03 ? ' · small, jumpy' : '') }; })
        .sort((a, b) => b.value - a.value);
      const prodToggle = pKeys.length > 12 ? `<button class="btn small" data-action="rep-products" aria-pressed="${!famView}">${famView ? `Show all ${pKeys.length} products` : 'Show families only'}</button>` : '';
      const prodBars = IT.charts.hbars(prodRows, { ref: 0.7, refLabel: '70%: above this a product struggles to make money after running costs', format: v => F.pct(v), classify: v => v > 0.8 ? 'bad' : v <= 0.7 ? 'good' : 'warn' });
      const invLine = lastQ && lastQ.invest ? `<li>Investment income ${F.rm(lastQ.invest)}: ${lastQ.uw < 0 && lastQ.uw + lastQ.invest > 0 ? 'it turned an insurance loss into an overall profit, but it does not count for Company Points.' : lastQ.invest < 0 ? 'your investments lost money this quarter.' : 'money earned by investing the float, on top of the insurance result.'}</li>` : '';
      const explain = lastQ ? `<ul class="explain">${['lr', 'er', 'cr'].map(k => `<li>${F.esc(IT.reports.explain(k, lastQ[k]))}</li>`).join('')}${invLine}</ul>` : '<p class="muted">Your first quarterly report arrives at the end of March.</p>';
      const rangeBtns = Y.length > 5 ? `<div class="seg report-range" role="group" aria-label="Chart range"><button class="btn small ${!allYears ? 'on' : ''}" aria-pressed="${!allYears}" data-action="range" data-r="5y">Last 5 years, by quarter</button><button class="btn small ${allYears ? 'on' : ''}" aria-pressed="${allYears}" data-action="range" data-r="all">All ${Y.length} years, by year</button></div>` : '';
      const moreQ = !v.allQ && Q.length > 12 ? `<button class="btn small" data-action="all-q">Show all ${Q.length} quarters</button>` : '';
      const hero = lastQ ? `<section class="card q-pic">${IT.ui.hundred.mood(lastQ.cr < 0.97 ? 'happy' : lastQ.cr < 1.03 ? 'flat' : 'sad', lastQ.cr < 0.97 ? 'good' : lastQ.cr < 1.03 ? 'warn' : 'bad', 64)}<div><h2>${F.esc(lastQ.label)}: ${lastQ.uw >= 0 ? `you made <span class="good">${F.rm(lastQ.uw)}</span>` : `you lost <span class="bad">${F.rm(-lastQ.uw)}</span>`} on insurance</h2>
          <div class="q-key"><b>Of every RM 100:</b> ${IT.ui.hundred.key('running costs', 'yours')}</div>${IT.ui.hundred.bar({ claims: lastQ.lr, costs: lastQ.er, costName: 'running costs', leftName: 'yours' })}</div></section>` : IT.ui.empty('Your first report arrives at the end of March.', 'paper');
      if (!lastQ) return hero;
      return `${hero}${rangeBtns}<div class="grid-2">
          <section class="card"><h2>Ratios</h2>${ratios}${IT.ui.how(explain, 'What they mean')}</section>
          <section class="card"><h2>Capital and reserves</h2>${capChart}${IT.ui.how('<p>Capital is your safety cushion: cash minus money promised to claimants. Reserves rise when many claims are waiting to be paid.</p>', 'What they mean')}</section>
        </div>
        <section class="card"><div class="card-head"><h2>Loss ratio by ${famView ? 'product family' : 'product'}, last 4 quarters</h2>${prodToggle}</div>${prodBars}<p class="muted small">Claims as first reported, before reinsurance pays its share: higher than in the tables below.</p>${IT.ui.how('<p>Which products earn their keep. These are first estimates, and the reinsurer\'s part is still in them; the tables count what you paid in the end. Numbers after each bar are premium. Products marked "small" have too few customers for the ratio to mean much yet.</p>', 'Reading the bars')}</section>
        <p><button class="btn" data-action="rep-table" aria-expanded="${!!v.table}">${v.table ? 'Hide the tables' : 'Show the tables'}</button></p>
        ${!v.table ? '' : `<section class="card">
          <div class="tabs" role="tablist">
            <button class="tab ${v.tab === 'quarters' ? 'active' : ''}" role="tab" aria-selected="${v.tab === 'quarters'}" data-action="tab" data-tab="quarters">Quarters</button>
            <button class="tab ${v.tab === 'years' ? 'active' : ''}" role="tab" aria-selected="${v.tab === 'years'}" data-action="tab" data-tab="years">Years</button>
          </div>
          <div class="table-scroll">${v.tab === 'quarters'
            ? `<table class="table"><thead><tr><th>Quarter</th><th class="num">Premium</th><th class="num">Claims cost</th><th class="num" title="Running costs: staff, rent, commission">Costs</th><th class="num">Loss</th><th class="num">Expense</th><th class="num">Combined</th><th class="num" title="Insurance result: premium minus claims and costs">Insurance result</th><th class="num" title="Income from investing the float; not part of the combined ratio">Investments</th><th class="num">Customers</th><th class="num">Solvency</th><th class="num" title="Company Points earned">Points</th></tr></thead><tbody>${qRows || '<tr><td colspan="12" class="muted">No quarters yet</td></tr>'}</tbody></table>${moreQ}`
            : `<table class="table"><thead><tr><th>Year</th><th>Grade</th><th class="num">Premium</th><th class="num">Loss</th><th class="num">Expense</th><th class="num">Combined</th><th class="num">Insurance result</th><th class="num">Investments</th><th class="num">Customers</th><th class="num">Solvency</th><th class="num">Level</th></tr></thead><tbody>${yRows || '<tr><td colspan="11" class="muted">No full year yet</td></tr>'}</tbody></table>`}
          </div></section>`}`;
    },
    actions: {
      'rep-table'(app) { const v = app.view.reports; v.table = !v.table; app.render(); const b = document.querySelector('[data-action="rep-table"]'); if (b) b.focus(); },
      tab(app, el) { app.view.reports.tab = el.dataset.tab; app.render(); },
      'rep-products'(app) { app.view.reports.allProducts = !app.view.reports.allProducts; app.render(); },
      range(app, el) { app.view.reports.range = el.dataset.r; app.render(); },
      'all-q'(app) { app.view.reports.allQ = true; app.render(); }
    }
  };
})(globalThis.IT = globalThis.IT || {});
