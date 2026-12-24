/* =====================================================================
   LICENCES (iteration 44) - a shelf of pictures. What you can buy now
   comes first and big, then what comes next, then what you already sell.
   Long explanations wait behind "Details".
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products;

  // every rule for one product, met or not: [met, short words]
  function rules(st, p) {
    const fee = IT.progression.licenceFee(st, p), cap = IT.reserves.capital(st);
    const L = [[st.level >= p.level, 'Level ' + p.level]];
    if (p.minYear) L.push([st.t >= p.minYear * 12, 'Year ' + IT.reports.yearLabel(p.minYear * 12)]);
    if (p.needs) L.push([IT.districts.canSell(st, p.key), 'Branch in ' + IT.districts.needsText(p), 'map']);
    if (p.needsProduct) L.push([p.needsProduct.some(k => P.isUnlocked(st, k)), 'Sold with ' + p.needsProduct.map(k => P.get(k).short).join(' or ')]);
    L.push([st.cash >= fee, F.rm(fee) + ' cash'], [cap - fee >= p.minCapital, F.rm(p.minCapital) + ' capital left']);
    return L;
  }
  const details = (st, p) => `<details class="lic-more"><summary>Details</summary><p class="small">${F.esc(IT.learn.PRODUCT_TIPS[p.key])}</p>
      <ul class="checklist small">${rules(st, p).map(r => `<li class="${r[0] ? 'done' : ''}">${F.esc(r[1])}</li>`).join('')}</ul></details>`;

  function big(st, p) {
    const chk = IT.progression.canUnlock(st, p.key), fee = IT.progression.licenceFee(st, p), miss = rules(st, p).filter(r => !r[0]);
    return `<article class="lic big ${chk.ok ? 'ready' : 'wait'}">${IT.ui.pic(p.key)}
        <div class="lic-body"><h3>${IT.ui.famIcon(IT.ui.famOf(p.key), 20)} ${F.esc(p.name)}</h3><p class="lic-hook">${F.esc(IT.ui.hook(p.key))}</p>
        ${chk.ok ? '' : `<ul class="lic-miss">${(miss.length ? miss : [[0, chk.reasons[0]]]).map(r => `<li><span aria-hidden="true">&#10005;</span> <span class="sr-only">Still missing: </span>${F.esc(r[1])}${r[2] ? ' <button class="linklike" data-action="go" data-screen="map">Open the map</button>' : ''}</li>`).join('')}</ul>`}
        ${chk.ok ? `<button class="btn primary" data-action="buy" data-key="${p.key}">Buy for ${F.rm(fee)}</button>` : ''}
        ${details(st, p)}</div></article>`;
  }
  const tile = (p, foot, cls) => `<li class="lic-tile ${cls || ''}">${IT.ui.pic(p.key)}<b>${F.esc(p.short)}</b><small>${foot}</small></li>`;

  function districts(st) {
    const pm = IT.districts.permits(st), nx = IT.districts.nextPermitLevel(st), all = IT.districts.list().filter(d => !d.open);
    const can = d => IT.districts.canOpen(st, d.key).ok, row = d => {
      const on = IT.districts.isOpen(st, d.key), chk = IT.districts.canOpen(st, d.key);
      return `<li class="dist-tile ${on ? 'on' : ''}"><b>${F.esc(d.name)}</b><small>${on ? '&#10003; Open since ' + F.month(st.districts[d.key].at) : 'Flood risk: ' + F.esc(IT.ui.floodRiskText(d).split(/[,.(]/)[0].trim())}</small>
        ${on ? '' : chk.ok ? `<button class="btn small primary" data-action="lic-open-district" data-k="${d.key}" aria-label="Open ${F.esc(d.name)} for ${F.rm(d.fee)}">Open for ${F.rm(d.fee)}</button>` : `<small>${F.esc(chk.reasons[0])}</small>`}</li>`;
    };
    const now = all.filter(d => can(d) || IT.districts.isOpen(st, d.key)), rest = all.filter(d => !now.includes(d));
    return `<section class="card district-card"><div class="card-head"><h2>Districts of Johor</h2><span class="chip ${pm.free ? 'info' : ''}">${pm.free ? F.n(pm.free, 'permit') + ' free' : nx ? 'Next permit: level ' + nx : 'All permits used'}</span>
        <button class="btn small" data-action="go" data-screen="map">Open the map</button></div>
      ${now.length ? `<ul class="dist-tiles">${now.map(row).join('')}</ul>` : ''}
      ${rest.length ? `<details class="lic-more"><summary>${now.length ? F.n(rest.length, 'more district') : 'See the ' + F.n(rest.length, 'district')}</summary><ul class="dist-tiles">${rest.map(row).join('')}</ul></details>` : ''}</section>`;
  }

  IT.ui.screens.licences = {
    title: 'Licences',
    subtitle: () => 'Each new product needs a licence.',
    render(app) {
      const st = app.state, list = P.list().slice().sort((a, b) => a.level - b.level);
      const mine = list.filter(p => P.isUnlocked(st, p.key)), open = list.filter(p => !P.isUnlocked(st, p.key));
      const ok = p => IT.progression.canUnlock(st, p.key).ok;
      const here = open.filter(p => st.level >= p.level && (!p.minYear || st.t >= p.minYear * 12)).sort((a, b) => ok(b) - ok(a)), later = open.filter(p => !here.includes(p));
      const riL = IT.CONFIG.reinsurance.unlockLevel, ri = IT.reinsurance.isAvailable(st);
      const next = later.slice(0, 6), rest = later.slice(6), L = IT.CONFIG.ladder, ch = IT.ladder.chapterOf(st.level);
      const when = p => st.level < p.level ? 'Level ' + p.level : 'Year ' + IT.reports.yearLabel(p.minYear * 12);
      const badges = (st.badges || []).map(i => `<li class="badge-chip">${F.esc(L.badges[i])}</li>`).join('');
      return `${st.voucher ? `<p><span class="chip good">Your voucher: ${Math.round(st.voucher * 100)}% off the next licence</span></p>` : ''}${here.length ? `<h2 class="lic-h">${here.some(ok) ? 'You can buy now' : 'Almost yours'}</h2><div class="lic-shelf">${here.slice(0, 4).map(p => big(st, p)).join('')}</div>
          ${here.length > 4 ? `<details class="lic-more"><summary>${F.n(here.length - 4, 'more licence')}</summary><div class="lic-shelf">${here.slice(4).map(p => big(st, p)).join('')}</div></details>` : ''}` : ''}
        ${later.length ? `<section class="card"><h2>Coming next</h2><ul class="lic-tiles locked">${next.map(p => tile(p, when(p))).join('')}</ul>
          ${!ri ? `<p class="small muted">Reinsurance opens at level ${riL}.</p>` : ''}
          ${rest.length ? `<details class="lic-more"><summary>${F.n(rest.length, 'more product')}</summary><ul class="lic-tiles locked">${rest.map(p => tile(p, when(p))).join('')}</ul></details>` : ''}</section>` : ''}
        ${districts(st)}
        <section class="card"><h2>You sell ${F.n(mine.length, 'product')}</h2><ul class="lic-tiles">${mine.slice(0, 6).map(p => tile(p, F.num(P.productPolicies(st, p.key)) + ' customers', 'mine')).join('')}</ul>
          ${mine.length > 6 ? `<details class="lic-more"><summary>${F.num(mine.length - 6)} more</summary><ul class="lic-tiles">${mine.slice(6).map(p => tile(p, F.num(P.productPolicies(st, p.key)) + ' customers', 'mine')).join('')}</ul></details>` : ''}</section>
        <section class="card company-card"><h2>Your company</h2><p>Chapter ${ch.n}: <b>${F.esc(ch.name)}</b> &middot; Office: <b>${F.esc(IT.ladder.officeName(st))}</b></p>
          ${badges ? `<details class="lic-more"><summary>Badges (${st.badges.length})</summary><ul class="badge-list">${badges}</ul></details>` : ''}</section>`;
    },
    actions: {
      buy(app, el) {
        const key = el.dataset.key, p = P.get(key);
        IT.ui.spendCheck(app, { cost: IT.progression.licenceFee(app.state, p), title: 'Buy the ' + p.name + ' licence?', yes: 'Yes, buy the licence', permanent: 'A licence cannot be sold back.' }, () => {
          const res = IT.game.buyLicence(app.state, key);
          if (res.ok) { app.queue.push({ type: 'unlock', key }); app.render(); app.flush(); }
          else app.toast(res.reasons.join('. '), 'bad');
        });
      },
      'lic-open-district'(app, el) { IT.ui.districtCheck(app, el.dataset.k); }
    }
  };
})(globalThis.IT = globalThis.IT || {});
