/* =====================================================================
   PARTNERS SCREEN (iteration 21)
   Sales partners, shared risks (co-insurance), the motor pool and
   customers bought from other insurers.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products;

  IT.ui.screens.partners = {
    title: 'Partners',
    subtitle: () => 'Friends who sell for you, for a cut.',
    render(app) {
      const st = app.state, Q = IT.partners, s = Q.ensure(st), cfg = IT.CONFIG.partners;
      const names = keys => keys.map(k => F.esc(P.get(k).short)).join(' and ');
      const cards = Q.salesList().map(x => {
        const on = Q.signed(st, x.id), r = s.sales[x.id], open = Q.salesAvailable(st, x.id), canCh = Q.canChange(st, x.id);
        const share = Q.partnerShare(x), add = on ? r.add : x.commissionAdd;
        const prem = x.products.filter(k => st.products[k] && st.products[k].active).reduce((a, k) => a + st.products[k].segments.reduce((b, seg) => b + IT.market.segmentPremium(seg) * 12, 0), 0);
        const btn = !open ? `<span class="chip">${st.level < x.minLevel ? 'From level ' + x.minLevel : 'Needs a ' + names(x.products) + ' licence'}</span>`
          : !canCh ? `<span class="chip">You can change this again in ${F.month(((s.salesChanged || {})[x.id] || 0) + cfg.changeEveryMonths)}</span>`
          : on ? `<button class="btn" data-action="partner-sales" data-id="${x.id}" data-on="0">End the agreement</button>`
          : `<button class="btn" data-action="partner-sales" data-id="${x.id}" data-on="1">Sign with ${F.esc(x.name)}</button>`;
        return `<article class="card ri-option ${on ? 'selected' : ''}">
          <h2>${F.esc(x.name)}</h2>
          ${IT.ui.partner(x.id)}
          <p class="big-pick"><b class="good">+${F.pct(x.newBiz - 1, 0)}</b> new ${names(x.products)} customers</p>
          <p class="small">Takes ${F.pct(add, 0)} extra commission${prem > 0 ? `: about ${F.rm(prem * add * share)} a year now` : ''}</p>
          ${on ? '<span class="chip good">Signed</span> ' : ''}${btn}
          <details class="lic-more"><summary>Details</summary><p class="small">${F.esc(x.kind)}. ${F.esc(x.text)} In time the partner sells about ${F.pct(share, 0)} of these customers' policies.</p></details></article>`;
      }).join('');
      const ROLE = { lead: 'Leader', follow: 'Follower' };
      const row = (d, ended) => `<tr><td>${F.esc(d.client.charAt(0).toUpperCase() + d.client.slice(1))}<span class="muted small item-sub"> · with ${F.esc(d.insurer)}</span></td>
        <td>${F.esc(P.get(d.p).short)}</td><td>${ROLE[d.role]} <span class="muted small">${F.pct(d.share, 0)}</span></td>
        <td class="num">${F.rm(d.si * d.share)}</td><td class="num">${F.rm(d.prem + d.fee)}${d.fee ? ` <span class="muted small" title="Leader's fee from the other insurers">incl. fee ${F.rm(d.fee)}</span>` : ''}</td>
        <td class="num">${d.n ? F.rm(d.claims) + ` <span class="muted small">(${d.n})</span>` : '-'}</td>
        <td class="nowrap">${ended ? '<span class="muted">Ended ' + F.monthShort(d.end - 1) + '</span>' : d.start > st.t ? 'Starts ' + F.monthShort(d.start) : 'Until ' + F.monthShort(d.end - 1)}</td></tr>`;
      const deals = s.deals.map(d => row(d, false)).join('') + s.past.slice(-5).reverse().map(d => row(d, true)).join('');
      const pool = s.pool, py = pool.years[pool.years.length - 1];
      const books = s.books.slice(-6).reverse().map(b => `<li>${F.month(b.t)}: ${F.num(b.n)} ${F.esc(P.get(b.p).short)} customers from ${F.esc(b.seller)} for ${F.rm(b.cost)}</li>`).join('');
      const firstCo = cfg.coins.products.map(k => P.get(k)).sort((a, b) => a.level - b.level)[0];
      return `<div class="ri-grid">${cards}</div>
        ${IT.ui.how(`<p>${F.esc(IT.learn.GLOSSARY.salesPartner.detail)}</p><p>You can sign or end each agreement once a quarter. Partners sometimes ask for a bigger cut through a decision card; refuse and they may leave.</p>`)}
        <section class="card"><h2>Shared risks</h2>${deals ? '' : `<p>None yet. Offers come once you sell ${F.esc(firstCo.short)} or other big-business cover.</p>`}
          ${IT.ui.how(`<p>${F.esc(IT.learn.GLOSSARY.coinsurance.analogy)} ${F.esc(IT.learn.GLOSSARY.coinsurance.detail)} Their claims show on the Claims desk marked "shared".</p>`)}
          ${!deals ? '' : `<div class="table-scroll"><table class="table compact"><thead><tr><th>Risk</th><th>Product</th><th>Your role</th><th class="num">Your cover</th><th class="num">Your premium a year</th><th class="num">Claims so far</th><th>When</th></tr></thead>
          <tbody>${deals}</tbody></table></div>`}</section>
        <div class="grid-2">
          <section class="card"><h2>Motor pool</h2>
            <p>${py ? `Last levy (${F.month(py.t)}): <b>${F.rm(py.levy)}</b>${py.loss ? `, plus a pool loss of <b>${F.rm(py.loss)}</b>` : ''}.` : 'The first levy is due in December.'}
            Paid so far: <b>${F.rm(pool.levy + pool.losses)}</b>.</p>${IT.ui.how(`<p>${F.esc(IT.learn.GLOSSARY.motorPool.detail)}</p>`)}</section>
          <section class="card"><h2>Customers bought from other insurers</h2>
            ${books ? `<ul class="plain small">${books}</ul>` : `<p class="muted small">None yet. Offers may come from level ${cfg.book.minLevel}.</p>`}</section>
        </div>`;
    },
    actions: {
      'partner-sales'(app, el) {
        const on = el.dataset.on === '1', x = IT.partners.salesDef(el.dataset.id);
        if (IT.game.setSalesPartner(app.state, el.dataset.id, on)) app.toast((on ? 'Signed with ' : 'Ended the agreement with ') + x.name);
        app.render();
      }
    }
  };
})(globalThis.IT = globalThis.IT || {});
