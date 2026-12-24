/* =====================================================================
   CLAIMS DESK - table of claims with filters and sorting
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products, A = IT.CONFIG.areas;
  // a claim's place: a greater-JB area, or a district name for the rest of Johor
  const placeName = c => A[c.loc] ? A[c.loc].name : IT.districts.get(IT.districts.ofClaim(c)).name;
  // location filter: 'd:<district>' for a whole district, or an area number
  const atPlace = (c, f) => f.startsWith('d:') ? IT.districts.ofClaim(c) === f.slice(2) : String(c.loc) === f;
  const PAGE = 50;

  function rows(st) {
    // reported open claims + recently closed claims
    return st.claims.open.filter(c => c.st !== 'U').concat(st.claims.closed.slice().reverse());
  }

  function amountOf(c) { return c.st === 'P' ? c.amt - c.rec : c.st === 'R' ? 0 : c.est; }

  const GLYPH = { O: '&#9679;', I: '&#9670;', P: '&#10003;', R: '&#10005;' }; // shape as well as colour
  const LARGE = 50000;
  const statusPill = st => `<span class="status s${st}"><span aria-hidden="true">${GLYPH[st]}</span> ${IT.claims.STATUS[st]}</span>`;

  // your own desk: the big claim that needs a signature, and how the last ones you signed ended
  function desk(st) {
    const v = IT.signoff.view(st), log = st.signoff.log.slice(-5).reverse();
    const CH = { pay: 'You paid at once', inv: 'You sent an investigator', offer: 'You offered less' };
    const res = r => r.ch === 'offer' && !r.ok ? ['bad', 'Offer refused' + (r.out === 'P' ? ', paid in full' : '')]
      : r.ch === 'offer' ? ['good', 'Accepted, saved ' + F.rm(r.off || 0)]
      : r.out === 'R' ? ['good', 'It was false! Saved ' + F.rm(r.saved)] : r.out === 'P' ? ['', r.ch === 'inv' ? 'Honest claim, paid ' + F.rm(r.net) : 'Paid ' + F.rm(r.net)] : r.out ? ['', 'Closed'] : ['', 'Not closed yet'];
    const saved = st.signoff.log.reduce((a, r) => a + (r.auto ? 0 : (r.saved || 0) + (r.off || 0) - (r.cost || 0)), 0);
    if (!v && !log.length) return '';
    const hist = log.length ? `<details class="lic-more"><summary>Your last decisions${saved > 0 ? `: <b class="good">${F.rm(saved)} saved</b>` : ''}</summary><ul class="plain desk-log">${log.map(r => { const x = res(r); return `<li><span class="muted small">${F.monthShort(r.t)}</span> ${F.esc(P.get(r.p).short)}, ${F.rm(r.ask)}: ${r.auto ? (r.ch === 'desk' ? 'You left it; Aishah handled it the usual way' : 'You left it; Aishah sent an investigator') : CH[r.ch]}. <span class="chip small ${x[0]}">${x[1]}</span></li>`; }).join('')}</ul></details>` : '';
    return v ? `<section class="card desk-card" aria-label="Your desk"><h2>This one needs you</h2><div class="desk-now big">${IT.ui.art.scene(v.claim)}
        <div><b class="desk-rm">${F.rm(v.ask)}</b><p>${F.esc(IT.ui.stories.sentence(v.claim))}.</p><button class="btn primary" data-action="open-signoff">Decide</button></div></div>${hist}</section>`
      : `<section class="card desk-card" aria-label="Your desk">${hist}</section>`;
  }

  // a claim as a small picture card; opens its story
  const card = c => `<li><button class="cl-card s${c.st}" data-action="claim-story" data-id="${c.id}">${IT.ui.art.scene(c)}
      <span class="cl-top"><b>${c.st === 'R' ? 'RM 0' : F.rm(amountOf(c))}</b>${statusPill(c.st)}</span><span class="cl-who">${F.esc(P.get(c.p).short)}, ${F.esc(placeName(c))}</span><span class="sr-only">Open the story of claim ${F.claimNo(c.id)}</span></button></li>`;

  IT.ui.screens.claims = {
    title: 'Claims desk',
    subtitle: () => 'Tap a picture for its story.',
    render(app) {
      const st = app.state;
      const v = app.view.claims || (app.view.claims = { product: '', status: '', area: '', large: false, q: '', sort: 'rep', dir: -1, page: 0 });
      let list = rows(st);
      const counts = { O: 0, I: 0, P: 0, R: 0 };
      list.forEach(c => { counts[c.st] = (counts[c.st] || 0) + 1; });
      if (v.product) list = list.filter(c => c.p === v.product);
      if (v.status) list = list.filter(c => c.st === v.status);
      if (v.area !== '') list = list.filter(c => atPlace(c, String(v.area)));
      if (v.large) list = list.filter(c => amountOf(c) >= LARGE);
      if (v.q) { const q = v.q.replace(/\D/g, ''); if (q) list = list.filter(c => String(c.id).includes(q)); }
      const key = { id: c => c.id, rep: c => c.rep, loc: placeName, p: c => c.p, amt: amountOf, st: c => c.st }[v.sort] || (c => c.rep);
      list.sort((a, b) => { const x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : a.id - b.id) * v.dir; });
      const pages = Math.max(1, Math.ceil(list.length / PAGE)); v.page = Math.min(v.page, pages - 1);
      const cards = list.slice().sort((a, b) => (b.st === 'P' || b.st === 'R' ? b.paidAt || b.rep : b.rep) - (a.st === 'P' || a.st === 'R' ? a.paidAt || a.rep : a.rep) || amountOf(b) - amountOf(a) || a.id - b.id).slice(0, 8);
      const shown = list.slice(v.page * PAGE, v.page * PAGE + PAGE);
      const unreported = st.claims.open.filter(c => c.st === 'U').length;
      const openTotal = st.claims.open.filter(c => c.st === 'O' || c.st === 'I').reduce((a, c) => a + c.est, 0);
      const filteredTotal = list.reduce((a, c) => a + amountOf(c), 0);

      const th = (k, label, num) => `<th class="${num ? 'num' : ''} sortable" aria-sort="${v.sort === k ? (v.dir > 0 ? 'ascending' : 'descending') : 'none'}"><a href="#" data-action="sort" data-k="${k}">${label}<span class="sort-ind" aria-hidden="true">${v.sort === k ? (v.dir > 0 ? '&#9650;' : '&#9660;') : '&#8693;'}</span></a></th>`;
      const opt = (val, label, cur) => `<option value="${val}" ${String(cur) === String(val) ? 'selected' : ''}>${F.esc(label)}</option>`;
      const statCard = (code, label) => `<button class="stat stat-btn s${code} ${v.status === code ? 'on' : ''}" data-action="status-filter" data-st="${code}" aria-pressed="${v.status === code}" title="Show only ${IT.claims.STATUS[code]} claims">
          <span class="stat-label"><i class="glyph g${code}" aria-hidden="true">${GLYPH[code]}</i>${IT.claims.STATUS[code]}</span><b>${F.num(counts[code] || 0)}</b><small>${label}</small></button>`;

      // only the newest closed claims are kept, so say what the two closed tiles count
      const closed = st.claims.closed.length, closedNote = closed >= 300 ? 'of the last 300 closed' : 'so far';

      const body = shown.map(c => {
        const prod = P.get(c.p), amt = amountOf(c);
        return `<tr class="claim-row ${amt >= LARGE * 2 ? 'row-large' : ''}" data-action="claim-story" data-id="${c.id}"><td class="mono"><button class="linklike" data-action="claim-story" data-id="${c.id}" aria-label="Open claim ${F.claimNo(c.id)}: its story">${F.claimNo(c.id)}</button></td>
          <td class="nowrap">${F.monthShort(c.rep)}${c.rep > c.occ ? ` <span class="muted small" title="Happened ${F.month(c.occ)}, reported later">(late)</span>` : ''}</td>
          <td>${F.esc(placeName(c))}</td>
          <td title="${F.esc(prod.items[c.item] || '')}">${F.esc(prod.short)}<span class="muted small item-sub"> &middot; ${F.esc(prod.items[c.item] || '')}</span></td>
          <td>${F.esc(c.cause)}${c.ev ? ' <span class="chip small warn">event</span>' : ''}${c.sh ? ' <span class="chip small" title="A shared risk: you pay only your share">shared</span>' : ''}</td>
          <td class="num">${c.st === 'R' ? '<span class="muted">RM 0</span>' : `<b>${F.rm(amt, true)}</b>`}${c.rec ? ` <span class="muted small" title="Reinsurer pays ${F.rm(c.rec, true)}">+RI</span>` : ''}</td>
          <td>${statusPill(c.st)}</td>
          <td class="muted small nowrap">${(c.st === 'O' || c.st === 'I') ? 'due ' + F.monthShort(c.due) : c.paidAt != null ? F.monthShort(c.paidAt) : ''}</td></tr>`;
      }).join('');

      return `${desk(st)}<div class="summary-row six cl-tiles">
          ${statCard('O', 'to be paid')}${statCard('I', 'being checked')}${statCard('P', closedNote)}${statCard('R', closedNote)}
          <div class="stat"><span>Still to pay</span><b>${F.rm(openTotal)}</b><small>estimate</small></div>
          <div class="stat" title="Claims that have happened but nobody has told us yet. Covered by the IBNR reserve."><span>Not yet reported</span><b>~${F.rm(st.finance.ibnr)}</b><small>${F.n(unreported, 'claim')} (IBNR)</small></div>
        </div>
        ${cards.length ? `<ul class="cl-cards">${cards.map(card).join('')}</ul>` : IT.ui.empty('No claims here.', 'quiet')}
        <p><button class="btn" data-action="claims-table" aria-expanded="${!!v.table}" ${v.table ? 'aria-controls="claims-all"' : ''}>${v.table ? 'Hide the list' : 'See all ' + F.n(list.length, 'claim') + ' as a list'}</button></p>
        ${!v.table ? '' : `<section class="card" id="claims-all">
          <div class="filters">
            <label>Claim no. <input type="search" data-filter="q" value="${F.esc(v.q)}" placeholder="e.g. 1234" size="10"></label>
            <label>Product <select data-filter="product">${opt('', 'All products', v.product)}${P.activeKeys(st).map(k => opt(k, P.get(k).short, v.product)).join('')}</select></label>
            <label>Status <select data-filter="status">${opt('', 'All', v.status)}${['O', 'I', 'P', 'R'].map(x => opt(x, IT.claims.STATUS[x], v.status)).join('')}</select></label>
            <label>Location <select data-filter="area">${opt('', 'All of Johor', v.area)}${IT.districts.list().filter(d => IT.districts.isOpen(st, d.key)).map(d => opt('d:' + d.key, d.name + ' (whole district)', v.area)).join('')}${A.map((a, i) => opt(i, a.name, v.area)).join('')}</select></label>
            <label class="switch check"><input type="checkbox" data-filter="large" ${v.large ? 'checked' : ''}> Large claims (RM 50k+)</label>
            ${v.product || v.status || v.area !== '' || v.large || v.q ? '<button class="btn small" data-action="clear-filters">Clear filters</button>' : ''}
            <span class="filter-count muted small">${F.n(list.length, 'claim')} &middot; ${F.rm(filteredTotal)}</span>
          </div>
          <div class="table-scroll"><table class="table claims-table dense">
            <thead><tr>${th('id', 'Claim no.')}${th('rep', 'Reported')}${th('loc', 'Location')}${th('p', 'Product')}<th>Cause</th>${th('amt', 'Amount', true)}${th('st', 'Status')}<th>Due / closed</th></tr></thead>
            <tbody>${body || '<tr><td colspan="8" class="muted">No claims match these filters.</td></tr>'}</tbody></table></div>
          <div class="pager"><span class="muted small">Showing ${list.length ? v.page * PAGE + 1 : 0}-${Math.min(list.length, (v.page + 1) * PAGE)} of ${F.num(list.length)}</span>
            <button class="btn small" data-action="page" data-d="-1" ${v.page === 0 ? 'disabled' : ''}>Previous</button>
            <span class="muted small">Page ${v.page + 1} of ${pages}</span>
            <button class="btn small" data-action="page" data-d="1" ${v.page >= pages - 1 ? 'disabled' : ''}>Next</button></div>
          ${IT.ui.how('<p>Amounts are what you pay after reinsurance: estimates for open claims, the real payment for paid ones. Bold red rows are RM 100k or more. "+RI" means a reinsurer pays part. "(late)" means it was reported months after it happened.</p>', 'Reading the list')}
        </section>`}`;
    },
    onChange(app, el) {
      if (!el.dataset.filter) return;
      app.view.claims[el.dataset.filter] = el.type === 'checkbox' ? el.checked : el.value; app.view.claims.page = 0; app.render();
      if (el.dataset.filter === 'q') { const i = document.querySelector('[data-filter="q"]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
    },
    actions: {
      'claims-table'(app) { const v = app.view.claims; v.table = !v.table; app.render(); const b = document.querySelector('[data-action="claims-table"]'); if (b) b.focus(); },
      sort(app, el) { const v = app.view.claims; if (v.sort === el.dataset.k) v.dir *= -1; else { v.sort = el.dataset.k; v.dir = el.dataset.k === 'amt' || el.dataset.k === 'rep' ? -1 : 1; } app.render(); },
      page(app, el) { app.view.claims.page += Number(el.dataset.d); app.render(); },
      'status-filter'(app, el) { const v = app.view.claims; v.status = v.status === el.dataset.st ? '' : el.dataset.st; v.page = 0; app.render(); },
      'clear-filters'(app) { Object.assign(app.view.claims, { product: '', status: '', area: '', large: false, q: '', page: 0 }); app.render(); }
    }
  };

  /* ===================================================================
     POLICY REGISTER - customers by product and group, renewals,
     who joined and who left, and how customers reacted to price changes
     =================================================================== */
  const sum = a => (a || []).reduce((x, y) => x + y, 0);

  IT.ui.screens.policies = {
    title: 'Policy register',
    subtitle: () => 'Who joins, who leaves.',
    render(app) {
      const st = app.state, mNow = st.t % 12, months = IT.reports.MONTHS;
      const v = app.view.policies || (app.view.policies = { product: P.activeKeys(st)[0] });
      if (!P.isUnlocked(st, v.product)) v.product = P.activeKeys(st)[0];
      const H = st.history.months.slice(-12);
      const joined12 = sum(H.map(r => r.joined)), left12 = sum(H.map(r => r.left));
      let due12 = 0, renewed12 = 0;
      P.activeKeys(st).forEach(k => st.products[k].segments.forEach(seg => { due12 += sum(seg.hist.due); }));
      renewed12 = due12 - left12;

      // book summary by product
      const bookRows = P.activeKeys(st).map(k => {
        const prod = P.get(k), pr = st.products[k];
        const has = pr.segments.some(s => s.hist.joined && s.hist.joined.length);
        const j = sum(pr.segments.map(s => sum(s.hist.joined))), l = sum(pr.segments.map(s => sum(s.hist.left))), d = sum(pr.segments.map(s => sum(s.hist.due)));
        return `<tr class="${k === v.product ? 'selected' : ''}"><td><a href="#" data-action="pick-product" data-key="${k}">${F.esc(prod.short)}</a></td><td class="num">${F.num(P.productPolicies(st, k))}</td>
          ${has ? `<td class="num good">+${F.num(j)}</td><td class="num bad">${l ? '-' + F.num(l) : '0'}</td><td class="num">${d ? F.pct((d - l) / d) : '-'}</td>` : '<td colspan="3" class="num muted small">collecting data</td>'}</tr>`;
      }).join('');

      // selected product detail
      const k = v.product, prod = P.get(k), pr = st.products[k];
      let maxCohort = 1; pr.segments.forEach(s => s.counts.forEach(n => { maxCohort = Math.max(maxCohort, n); }));
      const detailRows = pr.segments.map((seg, si) => {
        const mkt = P.marketPrice(st, k, si), j = sum(seg.hist.joined), l = sum(seg.hist.left), d = sum(seg.hist.due);
        return `<tr><th scope="row">${F.esc(prod.segments[si].name)}</th><td class="num">${F.num(P.policiesIn(seg))}</td>
          <td class="num">${F.rm(seg.price, true)} <span class="muted small">(${seg.price >= mkt ? '+' : ''}${F.pct(seg.price / mkt - 1)})</span></td>
          ${seg.hist.joined && seg.hist.joined.length ? `<td class="num good">+${F.num(j)}</td><td class="num bad">${l ? '-' + F.num(l) : '0'}</td><td class="num">${d ? F.pct((d - l) / d) : '-'}</td>` : '<td colspan="3" class="num muted small">collecting data</td>'}
          <td class="num">${F.num(seg.counts[(mNow) % 12])}</td></tr>`;
      }).join('');
      const calRows = pr.segments.map((seg, si) => `<tr><th scope="row" class="small">${F.esc(prod.segments[si].name)}</th>${seg.counts.map((n, m) => `<td class="cal ${m === mNow ? 'now' : ''}" style="--a:${(n / maxCohort).toFixed(2)}" title="${months[m]}: ${F.num(n)} customers paying ${F.rm(seg.prices[m], true)}">${n >= 1000 ? (n / 1000).toFixed(1) + 'k' : n}</td>`).join('')}</tr>`).join('');

      // price change reactions (newest first, all products)
      const log = (st.priceLog || []).slice().reverse().slice(0, 12).map(e => {
        const pd = P.get(e.p), ch = e.to / e.from - 1;
        const rateB = e.before.due ? (e.before.due - e.before.left) / e.before.due : null;
        const rateA = e.after.due ? (e.after.due - e.after.left) / e.after.due : null;
        const verdict = rateA == null || rateB == null ? '<span class="muted">waiting for renewals</span>'
          : rateA < rateB - 0.03 ? '<span class="bad">more customers left</span>' : rateA > rateB + 0.03 ? '<span class="good">more customers stayed</span>' : '<span class="muted">little change</span>';
        return `<tr><td>${F.month(e.t)}</td><td>${F.esc(pd.short)}: ${F.esc(pd.segments[e.s].name)}</td>
          <td class="num">${F.rm(e.from, true)} &rarr; ${F.rm(e.to, true)} <b class="${ch > 0 ? 'up' : 'down'}">${ch > 0 ? '+' : ''}${F.pct(ch)}</b></td>
          <td class="num">${F.num(e.before.joined)} &rarr; ${F.num(e.after.joined)}${e.after.months < 3 ? '<span class="muted small">*</span>' : ''}</td>
          <td class="num">${rateB == null ? '-' : F.pct(rateB)} &rarr; ${rateA == null ? '-' : F.pct(rateA)}</td><td>${verdict}</td></tr>`;
      }).join('');

      const chart = IT.charts.lineChart({ title: 'Joined and left per month', width: 620, height: 170, labels: st.history.months.slice(-24).map(r => F.month(r.t).slice(0, 3)),
        series: [{ name: 'Joined', values: st.history.months.slice(-24).map(r => r.joined), color: 'var(--c1)' }, { name: 'Left', values: st.history.months.slice(-24).map(r => r.left), color: 'var(--c2)' }],
        yFormat: v => F.num(v) });

      return `<div class="summary-row">
          <div class="stat"><span>Customers</span><b>${F.num(P.totalPolicies(st))}</b></div>
          <div class="stat"><span>Joined, 12 months</span><b class="good">+${F.num(joined12)}</b></div>
          <div class="stat"><span>Left</span><b class="bad">-${F.num(left12)}</b></div>
          <div class="stat" title="Of customers whose policy came up for renewal, the share who renewed"><span>Stayed</span><b>${due12 ? F.pct(renewed12 / due12) : '-'}</b></div>
        </div>
        <div class="grid-2">
          <section class="card"><h2>Book by product</h2><table class="table compact"><thead><tr><th>Product</th><th class="num">Customers</th><th class="num">Joined</th><th class="num">Left</th><th class="num">Stayed</th></tr></thead><tbody>${bookRows}</tbody></table></section>
          <section class="card"><h2>Joiners and leavers</h2>${chart}</section>
        </div>
        <section class="card"><div class="card-head"><h2>${F.esc(prod.name)}</h2></div>
          <div class="table-scroll"><table class="table"><thead><tr><th>Customer group</th><th class="num">Customers</th><th class="num">Price</th><th class="num">Joined</th><th class="num">Left</th><th class="num">Stayed</th><th class="num">Renewing now</th></tr></thead><tbody>${detailRows}</tbody></table></div>
          <details class="lic-more"><summary>Renewal calendar</summary><p class="muted small">Customers renewing in each month (darker = more). The outlined month is now. Hover for the price each group pays.</p>
          <div class="table-scroll"><table class="table register"><thead><tr><th><span class="sr-only">Customer group</span></th>${months.map((m, i) => `<th class="cal-h ${i === mNow ? 'now' : ''}">${m}</th>`).join('')}</tr></thead><tbody>${calRows}</tbody></table></div></details>
        </section>
        <section class="card"><details class="lic-more"><summary>Your price changes and what customers did</summary>
          <p class="muted small">Compares the 3 months before each price change with the 3 months after. Renewal rate = share of customers due who renewed.</p>
          <div class="table-scroll"><table class="table compact"><thead><tr><th>When</th><th>Customer group</th><th class="num">Price</th><th class="num">New customers (3 mo)</th><th class="num">Renewal rate</th><th>Reaction</th></tr></thead>
          <tbody>${log || '<tr><td colspan="6" class="muted">No price changes yet. Change a price on the Pricing desk, then play a few months.</td></tr>'}</tbody></table></div>
          ${log ? '<p class="muted small">* still collecting the 3 months after the change.</p>' : ''}</details>
        </section>`;
    },
    actions: { 'pick-product'(app, el) { app.view.policies.product = el.dataset.key; app.render(); } }
  };
})(globalThis.IT = globalThis.IT || {});
