/* =====================================================================
   PRICING DESK - one slider per product and customer group, with a
   live preview of customers and profit over the next 12 months.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products, M = IT.market;

  function previewCells(st, key, si) {
    const seg = st.products[key].segments[si];
    const pv = M.preview(st, key, si, seg.price);
    const diff = seg.price / pv.market - 1;
    return {
      diff: `<span class="${diff > 0.001 ? 'up' : diff < -0.001 ? 'down' : ''}">${diff > 0 ? '+' : ''}${F.pct(diff)}</span>`,
      newm: pv.newPerMonth.toFixed(pv.newPerMonth < 10 ? 1 : 0),
      ret: F.pct(pv.retention),
      end: F.num(pv.policiesEnd) + ` <span class="muted small">(${F.signed(pv.policiesEnd - pv.policiesNow)})</span>`,
      lr: `<span class="${pv.lossRatio > 0.85 ? 'bad' : pv.lossRatio < 0.6 ? 'good' : ''}">${F.pct(pv.lossRatio)}</span>`,
      profit: `<span class="${pv.profit >= 0 ? 'good' : 'bad'}">${F.rm(pv.profit)}</span>`,
      pv
    };
  }

  function actualLR(seg) {
    const p = seg.hist.prem.reduce((a, b) => a + b, 0), c = seg.hist.claims.reduce((a, b) => a + b, 0);
    return p > 0 ? c / p : null;
  }

  function productCard(st, key) {
    const prod = P.get(key), pr = st.products[key];
    const mkt0 = IT.CONFIG.market;
    let totProfit = 0;
    const rows = pr.segments.map((seg, si) => {
      const c = previewCells(st, key, si), mkt = c.pv.market; totProfit += c.pv.profit;
      const lr = actualLR(seg);
      return `<tr data-key="${key}" data-si="${si}">
        <th scope="row">${F.esc(prod.segments[si].name)}<div class="muted small">risk x${prod.segments[si].risk}</div></th>
        <td class="num">${F.num(P.policiesIn(seg))}</td>
        <td class="num">${F.rm(mkt, true)}</td>
        <td class="slider-cell">
          <input type="range" min="${Math.round(mkt * mkt0.priceSliderMin)}" max="${Math.round(mkt * mkt0.priceSliderMax)}" step="1" value="${seg.price}"
            data-price="${key}:${si}" aria-label="Premium for ${F.esc(prod.segments[si].name)}">
          <div class="price-line"><span class="rm">RM</span><input type="number" class="price-input" value="${seg.price}" data-price="${key}:${si}" aria-label="Premium in RM"> <span data-cell="diff">${c.diff}</span></div>
        </td>
        <td class="num" data-cell="newm">${c.newm}</td>
        <td class="num" data-cell="ret">${c.ret}</td>
        <td class="num" data-cell="end">${c.end}</td>
        <td class="num" data-cell="lr">${c.lr}</td>
        <td class="num" data-cell="profit">${c.profit}</td>
        <td class="num">${lr == null ? '-' : `<span class="${lr > 0.85 ? 'bad' : ''}">${F.pct(lr)}</span>`}</td>
      </tr>`;
    }).join('');
    return `<section class="card product-card" id="price-${key}">
      <div class="card-head"><h2>${F.esc(prod.name)}</h2>
        <div class="muted small">Commission ${F.pct(prod.commission)} &middot; claims ~${(prod.freq * 100).toFixed(prod.freq < 0.1 ? 1 : 0)} per 100 ${F.esc(prod.unit)}s a year &middot; avg claim ${F.rm(P.expectedSeverity(prod) * st.market[key].claimIndex)}</div>
        <div class="card-actions"><button class="btn small" data-action="price-market" data-key="${key}">Set all to market</button></div></div>
      <div class="table-scroll"><table class="table pricing">
        <thead><tr><th>Customer group</th><th class="num">Customers</th><th class="num">Market price</th><th>Your yearly premium</th>
          <th class="num" title="Expected new customers per month at this price">New / month</th>
          <th class="num" title="Chance a customer renews when due">Renewal rate</th>
          <th class="num">Customers in 12 months</th>
          <th class="num" title="Expected claims as a share of premium at this price">Expected loss ratio</th>
          <th class="num" title="Expected profit over the next 12 months, after commission and per-policy staff costs, before fixed overheads">Expected profit (12 mo)</th>
          <th class="num" title="Claims reported / premium over the last 12 months">Actual loss ratio</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td colspan="8" class="num muted">Expected profit, all groups</td><td class="num" data-total="${key}"><b>${F.rm(totProfit)}</b></td><td></td></tr></tfoot>
      </table></div></section>`;
  }

  IT.ui.screens.pricing = {
    title: 'Pricing desk',
    subtitle: () => 'Set a yearly premium for each customer group. New prices apply to new customers now and to existing ones when they renew.',
    render(app) {
      const st = app.state;
      return `<div class="callout small">Rule of thumb: keep the <b>expected loss ratio</b> around 60-70%. Your running costs take another 25-35%, so the combined ratio stays under 100%. Previews are averages: real months will be luckier or unluckier.</div>`
        + P.activeKeys(st).map(k => productCard(st, k)).join('');
    },
    onInput(app, el) {
      if (!el.dataset.price) return;
      const [key, si] = el.dataset.price.split(':'); const s = Number(si);
      const price = IT.game.setPrice(app.state, key, s, el.value);
      const row = el.closest('tr');
      row.querySelectorAll('[data-price]').forEach(x => { if (x !== el) x.value = price; });
      const c = previewCells(app.state, key, s);
      ['diff', 'newm', 'ret', 'end', 'lr', 'profit'].forEach(k => { const cell = row.querySelector(`[data-cell="${k}"]`); if (cell) cell.innerHTML = c[k]; });
      let tot = 0; app.state.products[key].segments.forEach((_, i) => { tot += M.preview(app.state, key, i, app.state.products[key].segments[i].price).profit; });
      const t = document.querySelector(`[data-total="${key}"]`); if (t) t.innerHTML = '<b>' + F.rm(tot) + '</b>';
    },
    onChange(app, el) { if (el.dataset.price && el.type === 'number') this.onInput(app, el); },
    actions: {
      'price-market'(app, el) {
        const key = el.dataset.key;
        app.state.products[key].segments.forEach((seg, si) => { IT.game.setPrice(app.state, key, si, P.marketPrice(app.state, key, si)); });
        app.render();
      }
    }
  };
})(globalThis.IT = globalThis.IT || {});
