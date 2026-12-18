/* =====================================================================
   CLAIMS DESK - table of claims with filters and sorting
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products, A = IT.CONFIG.areas;
  const PAGE = 50;

  function rows(st) {
    // reported open claims + recently closed claims
    return st.claims.open.filter(c => c.st !== 'U').concat(st.claims.closed.slice().reverse());
  }

  function amountOf(c) { return c.st === 'P' ? c.amt - c.rec : c.st === 'R' ? 0 : c.est; }

  IT.ui.screens.claims = {
    title: 'Claims desk',
    subtitle: () => 'Reported claims and recently closed ones. Amounts are after reinsurance: estimates for open claims, actual payment for paid ones.',
    render(app) {
      const st = app.state;
      const v = app.view.claims || (app.view.claims = { product: '', status: '', area: '', sort: 'rep', dir: -1, page: 0 });
      let list = rows(st);
      const counts = { O: 0, I: 0, P: 0, R: 0 };
      list.forEach(c => { counts[c.st] = (counts[c.st] || 0) + 1; });
      if (v.product) list = list.filter(c => c.p === v.product);
      if (v.status) list = list.filter(c => c.st === v.status);
      if (v.area !== '') list = list.filter(c => String(c.loc) === String(v.area));
      const key = { id: c => c.id, rep: c => c.rep, loc: c => A[c.loc].name, p: c => c.p, amt: amountOf, st: c => c.st }[v.sort] || (c => c.rep);
      list.sort((a, b) => { const x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : a.id - b.id) * v.dir; });
      const pages = Math.max(1, Math.ceil(list.length / PAGE)); v.page = Math.min(v.page, pages - 1);
      const shown = list.slice(v.page * PAGE, v.page * PAGE + PAGE);
      const unreported = st.claims.open.filter(c => c.st === 'U').length;
      const openTotal = st.claims.open.filter(c => c.st === 'O' || c.st === 'I').reduce((a, c) => a + c.est, 0);

      const th = (k, label, num) => `<th class="${num ? 'num' : ''} sortable" aria-sort="${v.sort === k ? (v.dir > 0 ? 'ascending' : 'descending') : 'none'}"><a href="#" data-action="sort" data-k="${k}">${label}${v.sort === k ? (v.dir > 0 ? ' &#9650;' : ' &#9660;') : ''}</a></th>`;
      const opt = (val, label, cur) => `<option value="${val}" ${String(cur) === String(val) ? 'selected' : ''}>${F.esc(label)}</option>`;

      const body = shown.map(c => {
        const prod = P.get(c.p);
        return `<tr><td class="mono">${F.claimNo(c.id)}</td><td>${F.month(c.rep)}${c.rep > c.occ ? `<div class="muted small">happened ${F.month(c.occ)}</div>` : ''}</td>
          <td>${F.esc(A[c.loc].name)}</td><td>${F.esc(prod.short)}<div class="muted small">${F.esc(prod.items[c.item] || '')}</div></td>
          <td>${F.esc(c.cause)}${c.ev ? ' <span class="chip small warn">event</span>' : ''}</td>
          <td class="num">${c.st === 'R' ? '<span class="muted">RM 0</span>' : F.rm(amountOf(c), true)}${c.rec ? `<div class="muted small">reinsurer pays ${F.rm(c.rec)}</div>` : ''}</td>
          <td><span class="status s${c.st}">${IT.claims.STATUS[c.st]}</span>${(c.st === 'O' || c.st === 'I') ? `<div class="muted small">due ${F.month(c.due)}</div>` : c.paidAt != null ? `<div class="muted small">${F.month(c.paidAt)}</div>` : ''}</td></tr>`;
      }).join('');

      return `<div class="summary-row">
          <div class="stat"><span>Open</span><b>${F.num(counts.O)}</b></div>
          <div class="stat"><span>Investigating</span><b>${F.num(counts.I)}</b></div>
          <div class="stat"><span>Recently paid</span><b>${F.num(counts.P)}</b></div>
          <div class="stat"><span>Recently rejected</span><b>${F.num(counts.R)}</b></div>
          <div class="stat"><span>Estimated still to pay</span><b>${F.rm(openTotal)}</b></div>
          <div class="stat" title="Claims that have happened but nobody has told us yet. Covered by the IBNR reserve."><span>Not yet reported</span><b>~${F.rm(st.finance.ibnr)}</b><small>${unreported} hidden</small></div>
        </div>
        <section class="card">
          <div class="filters">
            <label>Product <select data-filter="product">${opt('', 'All products', v.product)}${P.activeKeys(st).map(k => opt(k, P.get(k).short, v.product)).join('')}</select></label>
            <label>Status <select data-filter="status">${opt('', 'All', v.status)}${['O', 'I', 'P', 'R'].map(s => opt(s, IT.claims.STATUS[s], v.status)).join('')}</select></label>
            <label>Location <select data-filter="area">${opt('', 'All of Johor', v.area)}${A.map((a, i) => opt(i, a.name, v.area)).join('')}</select></label>
            <span class="muted small">${F.num(list.length)} claims</span>
          </div>
          <div class="table-scroll"><table class="table claims-table">
            <thead><tr>${th('id', 'Claim no.')}${th('rep', 'Reported')}${th('loc', 'Location')}${th('p', 'Product')}<th>Cause</th>${th('amt', 'Amount', true)}${th('st', 'Status')}</tr></thead>
            <tbody>${body || '<tr><td colspan="7" class="muted">No claims match. Claims appear after your first month.</td></tr>'}</tbody></table></div>
          <div class="pager"><button class="btn small" data-action="page" data-d="-1" ${v.page === 0 ? 'disabled' : ''}>Previous</button>
            <span class="muted small">Page ${v.page + 1} of ${pages}</span>
            <button class="btn small" data-action="page" data-d="1" ${v.page >= pages - 1 ? 'disabled' : ''}>Next</button></div>
        </section>`;
    },
    onChange(app, el) {
      if (!el.dataset.filter) return;
      app.view.claims[el.dataset.filter] = el.value; app.view.claims.page = 0; app.render();
    },
    actions: {
      sort(app, el) { const v = app.view.claims; if (v.sort === el.dataset.k) v.dir *= -1; else { v.sort = el.dataset.k; v.dir = el.dataset.k === 'amt' || el.dataset.k === 'rep' ? -1 : 1; } app.render(); },
      page(app, el) { app.view.claims.page += Number(el.dataset.d); app.render(); }
    }
  };

  /* ===================================================================
     POLICY REGISTER - customers by product and group, renewals,
     who joined and who left
     =================================================================== */
  IT.ui.screens.policies = {
    title: 'Policy register',
    subtitle: () => 'Customers by product and group. Each column in the renewal calendar is a month in which a group of customers renews.',
    render(app) {
      const st = app.state, mNow = st.t % 12;
      const months = IT.reports.MONTHS;
      const cards = P.activeKeys(st).map(k => {
        const prod = P.get(k), pr = st.products[k];
        let maxCohort = 1; pr.segments.forEach(s => s.counts.forEach(n => { maxCohort = Math.max(maxCohort, n); }));
        const rows = pr.segments.map((seg, si) => {
          const cal = seg.counts.map((n, m) => `<td class="cal ${m === mNow ? 'now' : ''}" style="--a:${(n / maxCohort).toFixed(2)}" title="${months[m]}: ${F.num(n)} customers at ${F.rm(seg.prices[m], true)}">${n >= 1000 ? (n / 1000).toFixed(1) + 'k' : n}</td>`).join('');
          return `<tr><th scope="row">${F.esc(prod.segments[si].name)}</th><td class="num">${F.num(P.policiesIn(seg))}</td><td class="num">${F.rm(seg.price, true)}</td>
            <td class="num good">${F.signed(seg.joined || 0)}</td><td class="num bad">${seg.left ? '-' + F.num(seg.left) : '0'}</td>
            <td class="num">${seg.due ? F.pct((seg.renewed || 0) / seg.due) : '-'}</td>${cal}</tr>`;
        }).join('');
        return `<section class="card"><div class="card-head"><h2>${F.esc(prod.name)}</h2><span class="muted small">${F.num(P.productPolicies(st, k))} ${F.esc(prod.unit)}s insured</span></div>
          <div class="table-scroll"><table class="table register">
          <thead><tr><th>Customer group</th><th class="num">Customers</th><th class="num">Price now</th><th class="num">Joined last month</th><th class="num">Left last month</th><th class="num">Renewed</th>
          ${months.map((m, i) => `<th class="cal-h ${i === mNow ? 'now' : ''}">${m}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>`;
      }).join('');
      const H = st.history.months.slice(-24);
      const chart = IT.charts.lineChart({ title: 'Joined and left per month', labels: H.map(r => F.month(r.t).slice(0, 3)),
        series: [{ name: 'Joined', values: H.map(r => r.joined), color: 'var(--c1)' }, { name: 'Left', values: H.map(r => r.left), color: 'var(--c2)' }],
        yFormat: v => F.num(v), height: 180 });
      return `<section class="card"><h2>Joiners and leavers</h2>${chart}</section>${cards}`;
    }
  };
})(globalThis.IT = globalThis.IT || {});
