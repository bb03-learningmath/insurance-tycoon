/* =====================================================================
   PRICING DESK - one slider per product and customer group, with a
   live preview of customers and profit over the next 12 months.
   Layout: product tabs on top; each customer group is a row with
   [who they are] [price slider] [what this price will do].
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products, M = IT.market;
  const LR_MAX = 1.2; // loss-ratio bar runs 0-120%

  function actual(st, key, si) {
    const seg = st.products[key].segments[si], prod = P.get(key);
    const p = seg.hist.prem.reduce((a, b) => a + b, 0), c = seg.hist.claims.reduce((a, b) => a + b, 0);
    const expectedClaims = P.policiesIn(seg) * prod.freq * prod.segments[si].risk * seg.hist.prem.length / 12;
    return { lr: p > 0 ? c / p : null, reliable: expectedClaims >= 30, few: expectedClaims < 10 };
  }

  function productTotals(st, key) {
    let now = 0, end = 0, prem = 0, claims = 0, profit = 0;
    st.products[key].segments.forEach((seg, si) => {
      const pv = M.preview(st, key, si, seg.price);
      now += pv.policiesNow; end += pv.policiesEnd; prem += pv.premium; claims += pv.claims; profit += pv.profit;
    });
    return { now, end, prem, lr: prem > 0 ? claims / prem : 0, profit };
  }

  // One plain sentence about a price: the forecast for a calm year, then what last year really cost.
  function verdict(pv, a) {
    const lr = pv.lossRatio, drift = pv.policiesEnd < pv.policiesNow;
    let v = lr > 0.8 ? { cls: 'bad', mood: 'sad', head: 'Too cheap', text: 'Too cheap: claims eat most of the premium' }
      : lr > 0.72 ? { cls: 'warn', mood: 'flat', head: 'Thin margin', text: 'Thin margin: a bad year costs you money' }
      : lr >= 0.6 ? { cls: 'good', mood: 'happy', head: 'Healthy price', text: 'Healthy price' }
      : lr >= 0.5 ? { cls: 'good', mood: 'happy', head: 'Good margin', text: 'Good margin' + (drift ? ', a little dear: some customers leave' : '') }
      : { cls: 'rich', mood: drift ? 'flat' : 'happy', head: 'Very profitable', text: drift ? 'Very expensive: profitable, but customers will drift away' : 'Very profitable, and customers still come' };
    // enough claims to trust, and last year was far worse than this forecast: say so
    if (a.reliable && a.lr > 0.8 && a.lr > lr + 0.12 && lr <= 0.8) v = { cls: 'warn', mood: 'flat', head: 'Watch it', text: `Fine for a calm year, but last year really ran at ${F.pct(a.lr)}. If that keeps up, raise the price` };
    return v;
  }

  // The "what will happen" part of a row (re-drawn live while dragging)
  function previewHTML(st, key, si) {
    const seg = st.products[key].segments[si];
    const pv = M.preview(st, key, si, seg.price);
    const pos = v => Math.max(0, Math.min(100, v / LR_MAX * 100));
    const change = pv.policiesEnd - pv.policiesNow;
    const vd = verdict(pv, actual(st, key, si)), lrCls = vd.cls, words = vd.text;
    return `<div class="pv-line"><span class="pv-label">Customers (12 mo)</span>
        <b>${F.num(pv.policiesNow)} &rarr; ${F.num(pv.policiesEnd)}</b> <span class="${change >= 0 ? 'good' : 'bad'} small">(${F.signed(change)})</span>
        <span class="muted small">&middot; ${pv.newPerMonth.toFixed(pv.newPerMonth < 10 ? 1 : 0)} new/month &middot; ${F.pct(pv.retention)} renew</span></div>
      <div class="pv-line"><span class="pv-label">Loss ratio</span>
        <div class="lr-bar" role="img" aria-label="Expected loss ratio ${F.pct(pv.lossRatio)} in a calm year; a typical real year ${F.pct(pv.lrLow)} to ${F.pct(pv.lrHigh)}; target 60 to 70 percent">
          <span class="lr-range" style="left:${pos(pv.lrLow)}%;width:${Math.max(1, pos(pv.lrHigh) - pos(pv.lrLow))}%"></span>
          <span class="lr-band" style="left:${pos(0.6)}%;width:${pos(0.7) - pos(0.6)}%"></span>
          <span class="lr-mark ${lrCls}" style="left:${pos(pv.lossRatio)}%"></span></div>
        <b class="lr-val ${lrCls}">${F.pct(pv.lossRatio)}</b></div>
      <div class="pv-line small"><span class="pv-label">A real year</span><span>likely <b>${F.pct(pv.lrLow)}–${F.pct(pv.lrHigh)}</b>
        <span class="muted">(${pv.expectedClaims >= 100 ? 'two years in three' : 'more than half of all years'}; seasons, floods and bad luck included${pv.expectedClaims < 30 ? '. Few claims, so it swings a lot' : ''})</span></span></div>
      <div class="pv-line"><span class="pv-label">Profit (12 mo)</span><b class="${pv.profit >= 0 ? 'good' : 'bad'}">${F.rm(pv.profit)}</b>
        <span class="muted small">${words}</span></div>`;
  }

  function rowHTML(st, key, si) {
    const prod = P.get(key), seg = st.products[key].segments[si], sd = prod.segments[si];
    const mkt = P.marketPrice(st, key, si), C = IT.CONFIG.market;
    const min = Math.min(seg.price, Math.round(mkt * C.priceSliderMin)), max = Math.max(seg.price, Math.round(mkt * C.priceSliderMax));
    const mktPos = (mkt - min) / (max - min) * 100;
    const diff = seg.price / mkt - 1;
    const a = actual(st, key, si);
    const riskWord = sd.risk >= 1.3 ? 'claims a lot more than average' : sd.risk > 1.05 ? 'claims a bit more than average' : sd.risk < 0.95 ? 'claims less than average' : 'average claims';
    return `<div class="price-row" data-key="${key}" data-si="${si}">
      <div class="pr-who"><b>${F.esc(sd.name)}</b>
        <div class="muted small">${F.num(P.policiesIn(seg))} customers &middot; ${riskWord} (x${sd.risk})</div>
        <div class="small">Actual loss ratio, last 12 months: ${a.lr == null ? '<span class="muted">no data yet</span>'
          : `<b class="${a.lr > 0.8 ? 'bad' : ''}">${F.pct(a.lr)}</b> <span class="muted">${a.few ? '(few claims: mostly luck)' : a.reliable ? '(reliable)' : '(some luck)'}</span>`}</div></div>
      <div class="pr-price">
        <div class="price-line"><span class="rm">RM</span><input type="number" class="price-input" value="${seg.price}" data-price="${key}:${si}" aria-label="Yearly premium for ${F.esc(sd.name)} in RM" min="${min}" max="${max}">
          <span class="pr-diff" data-cell="diff">${diffHTML(diff)}</span></div>
        <div class="slider-wrap"><input type="range" min="${min}" max="${max}" step="1" value="${seg.price}" data-price="${key}:${si}" aria-label="Premium slider for ${F.esc(sd.name)}">
          <span class="mkt-tick" style="left:${mktPos}%" title="Market price ${F.rm(mkt, true)}"><i>market ${F.rm(mkt, true)}</i></span></div>
        <div class="nudge"><button class="btn small" data-action="nudge" data-k="${key}" data-si="${si}" data-f="0.95">-5%</button>
          <button class="btn small" data-action="nudge" data-k="${key}" data-si="${si}" data-f="market">Market</button>
          <button class="btn small" data-action="nudge" data-k="${key}" data-si="${si}" data-f="1.05">+5%</button></div>
      </div>
      <div class="pr-preview" data-cell="preview">${previewHTML(st, key, si)}</div>
    </div>`;
  }

  function diffHTML(diff) {
    if (Math.abs(diff) < 0.005) return '<span class="muted">at market</span>';
    return `<span class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '+' : ''}${F.pct(diff)} vs market</span>`;
  }

  function totalsHTML(st, key) {
    const t = productTotals(st, key);
    return `<div class="stat"><span>Customers now &rarr; in 12 months</span><b>${F.num(t.now)} &rarr; ${F.num(t.end)}</b></div>
      <div class="stat"><span>Expected premium (12 months)</span><b>${F.rm(t.prem)}</b></div>
      <div class="stat"><span>Expected loss ratio</span><b class="${t.lr > 0.8 ? 'bad' : t.lr <= 0.72 ? 'good' : ''}">${F.pct(t.lr)}</b></div>
      <div class="stat"><span>Expected profit (12 months)</span><b class="${t.profit >= 0 ? 'good' : 'bad'}">${F.rm(t.profit)}</b><small>before fixed overheads</small></div>`;
  }

  function refreshRow(app, key, si) {
    const row = document.querySelector(`.price-row[data-key="${key}"][data-si="${si}"]`);
    if (!row) return;
    const st = app.state, seg = st.products[key].segments[si];
    row.querySelectorAll('[data-price]').forEach(x => { if (document.activeElement !== x || x.type === 'range') x.value = seg.price; });
    row.querySelector('[data-cell="diff"]').innerHTML = diffHTML(seg.price / P.marketPrice(st, key, si) - 1);
    row.querySelector('[data-cell="preview"]').innerHTML = previewHTML(st, key, si);
    const tot = document.querySelector('[data-totals]'); if (tot) tot.innerHTML = totalsHTML(st, key);
    const tab = document.querySelector(`.ptab[data-key="${key}"] .ptab-lr`); if (tab) tab.outerHTML = tabLR(st, key);
  }

  function tabLR(st, key) {
    const t = productTotals(st, key);
    return `<span class="ptab-lr ${t.lr > 0.8 ? 'bad' : t.lr <= 0.72 ? 'good' : 'warn'}">${F.pct(t.lr)}</span>`;
  }

  // Luck (iteration 27): the market's mood and any recent jump in claim costs for this product
  function luckHTML(st, key) {
    if (!IT.luck || !IT.CONFIG.luck) return '';
    const mv = IT.luck.moodView(st), out = [];
    const off = Math.round((mv.idx - 1) * 100);
    if (mv.mood !== 'normal' || off !== 0) {
      const dir = off < 0 ? `about <b>${-off}% less</b> than usual` : off > 0 ? `about <b>${off}% more</b> than usual` : 'the usual price';
      const what = mv.mood === 'soft' ? 'Rivals are chasing customers with cheaper prices. At the same price you win fewer new customers; cutting your price wins them back but thins your margin.'
        : mv.mood === 'hard' ? 'Everyone is charging more after losses. A good time to rebuild your margin: customers find dearer prices everywhere.'
        : 'Prices are drifting back to normal.';
      out.push(`<b>${F.esc(mv.label)}</b> since ${F.month(mv.since)}: market prices are ${dir}${mv.idx !== mv.target ? ' and still moving' : ''}. ${what} Moods usually last two or three years.`);
    }
    IT.luck.recentJumps(st, key, 12).forEach(j => out.push(`<b>Claim costs jumped ${Math.round(j.pct * 100)}%</b> in ${F.month(j.t)}: ${F.esc(j.why)}. The costs below already include it; rivals' prices follow over the next year, so repricing now protects your margin.`));
    return out.length ? `<div class="callout small luck-callout" role="note"><b>The market:</b> ${out.join(' ')}</div>` : '';
  }

  IT.ui.screens.pricing = {
    title: 'Pricing desk',
    subtitle: () => 'Set a yearly premium for each customer group. New prices apply to new customers now and to existing ones when they renew.',
    render(app) {
      const st = app.state, keys = P.activeKeys(st);
      const v = app.view.pricing || (app.view.pricing = { product: keys[0] });
      if (!P.isUnlocked(st, v.product)) v.product = keys[0];
      const key = v.product, prod = P.get(key);
      const tab = k => `<button class="ptab ${k === key ? 'active' : ''}" style="--fam:${IT.ui.FAM_COLOR[IT.ui.famOf(k)]}" data-action="pick" data-key="${k}" data-key2="${k}" aria-pressed="${k === key}">${F.esc(P.get(k).short)} ${tabLR(st, k)}</button>`;
      // With many products, one row per family (Motor, Property, ...) so a product is easy to find
      const FAM = IT.ui.FAMILY || {}, FAMN = IT.ui.FAMILY_NAME || {};
      const fams = [];
      keys.forEach(k => { const f = FAM[k] || 'motor'; let g = fams.find(x => x.f === f); if (!g) fams.push(g = { f, keys: [] }); g.keys.push(k); });
      const tabs = keys.length <= 6 ? keys.map(tab).join('')
        : fams.map(g => `<div class="ptab-row"><span class="ptab-fam">${IT.ui.famIcon(g.f, 20)} ${F.esc(FAMN[g.f] || g.f)}</span><div class="ptab-chips">${g.keys.map(tab).join('')}</div></div>`).join('');
      return `<div class="callout small">${IT.ui.more('<b>Rule of thumb:</b> keep the expected loss ratio inside the shaded <b>60-70%</b> band. Running costs take another 25-35%, so the combined ratio stays under 100%. The big number is the average for a calm year. The striped band and "A real year" add busy seasons (monsoon, Hari Raya), shocks like floods and fraud rings, and plain chance: small groups with few claims swing the most.')}</div>
        <div class="ptabs ${keys.length > 6 ? 'grouped' : ''}" role="toolbar" aria-label="Products (percent = expected loss ratio)">${tabs}</div>
        <section class="card product-card">
          <div class="card-head"><h2>${IT.ui.famIcon(IT.ui.famOf(key), 26)} ${F.esc(prod.name)}</h2>
            <span class="muted small">Agent commission ${F.pct(prod.commission)} &middot; about ${(prod.freq * 100).toFixed(prod.freq < 0.1 ? 1 : 0)} claims per 100 ${F.esc(P.units(prod))} a year &middot; average claim ${F.rm(P.expectedSeverity(prod) * st.market[key].claimIndex)}</span>
            <div class="card-actions"><button class="btn small" data-action="price-market" data-key="${key}">Set all to market</button></div></div>
          ${prod.takaful ? `<p class="callout small"><b>Takaful:</b> customers pay a <i>contribution</i> into their own fund. You keep the wakalah fee (${F.pct(IT.takaful.ensure(st).fee, 0)}); the loss ratio here is the fund's. A low loss ratio means a surplus to share in December. <button class="btn small" data-action="go" data-screen="takaful">Open Takaful</button></p>` : ''}
          ${luckHTML(st, key)}
          <div class="summary-row" data-totals>${totalsHTML(st, key)}</div>
          <div class="price-head"><span>Customer group</span><span>Your yearly ${prod.takaful ? 'contribution' : 'premium'}</span><span>What this price will do</span></div>
          ${prod.segments.map((_, si) => rowHTML(st, key, si)).join('')}
        </section>`;
    },
    onInput(app, el) {
      if (!el.dataset.price || el.type !== 'range') return; // the RM box waits for Enter / leaving the box
      const [key, si] = el.dataset.price.split(':');
      IT.game.setPrice(app.state, key, Number(si), el.value);
      refreshRow(app, key, Number(si));
    },
    onChange(app, el) {
      if (!el.dataset.price) return;
      const [key, si] = el.dataset.price.split(':');
      IT.game.setPrice(app.state, key, Number(si), el.value);
      el.value = app.state.products[key].segments[Number(si)].price; // show the value after limits
      refreshRow(app, key, Number(si));
    },
    actions: {
      pick(app, el) { app.view.pricing.product = el.dataset.key; app.render(); },
      nudge(app, el) {
        const key = el.dataset.k, si = Number(el.dataset.si), seg = app.state.products[key].segments[si];
        const target = el.dataset.f === 'market' ? P.marketPrice(app.state, key, si) : seg.price * Number(el.dataset.f);
        IT.game.setPrice(app.state, key, si, target);
        refreshRow(app, key, si);
      },
      'price-market'(app, el) {
        const key = el.dataset.key;
        app.state.products[key].segments.forEach((seg, si) => { IT.game.setPrice(app.state, key, si, P.marketPrice(app.state, key, si)); });
        app.render();
      }
    }
  };
})(globalThis.IT = globalThis.IT || {});
