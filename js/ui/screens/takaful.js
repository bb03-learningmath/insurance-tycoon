/* =====================================================================
   TAKAFUL SCREEN (iteration 25)
   The participants' risk fund: what goes in and out, the wakalah fee,
   how a surplus is shared, the qard, retakaful and the fund's history.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products;

  IT.ui.screens.takaful = {
    title: 'Takaful',
    subtitle: () => IT.learn.GLOSSARY.takaful.analogy,
    render(app) {
      const st = app.state, T = IT.takaful, t = T.ensure(st), cfg = IT.CONFIG.takaful;
      const prods = T.keys().map(k => P.get(k));
      const licensed = T.active(st);
      const first = prods.slice().sort((a, b) => a.level - b.level)[0];
      const H = st.history.months.slice(-12);
      const sum = k => H.reduce((a, m) => a + (m[k] || 0), 0);
      const c12 = sum('contrib'), paid12 = sum('tkPaid'), re12 = sum('tkRe'), inv12 = sum('tkInv');
      const lr = c12 > 0 ? paid12 / c12 : first.marketLossRatio;
      const per = 100, fee = Math.round(t.fee * per), toFund = per - fee;
      const reShare = c12 > 0 ? re12 / c12 : 0.03;
      const left = Math.round(toFund - lr * per - reShare * per);
      const spare = t.fund - t.reserves - cfg.cushion * T.contrib12(st);

      const chain = `<ol class="chain">
        <li><b>A customer pays RM 100.</b> In takaful this is a <i>contribution</i>, not a premium: it goes into a pot the customers share.</li>
        <li><b>RM ${fee} is your wakalah fee.</b> It is the company's income. You pay the agents' commission (and your staff and rent) out of it.</li>
        <li><b>RM ${toFund} goes into the participants' fund.</b> The fund pays the claims (${c12 > 0 ? 'last 12 months: about RM ' + Math.round(lr * per) : 'usually about RM ' + Math.round(lr * per)}) and the retakaful (about RM ${Math.round(reShare * per)}), and earns a little from sukuk.</li>
        <li><b>What is left</b> (about RM ${left} in a normal year) stays in the fund. In December the fund keeps a cushion of ${F.pct(cfg.cushion, 0)} of a year's contributions, repays any qard, and shares the rest: <b>${F.pct(t.share, 0)}</b> back to the customers, ${F.pct(1 - t.share, 0)} to you.</li>
        <li><b>If the fund runs short</b>, the company must lend it the difference with no interest (a <i>qard</i>). The fund repays it from later surpluses.</li></ol>`;

      if (!licensed) {
        const chk = IT.progression.canUnlock(st, first.key);
        return `<section class="card"><h2>Islamic insurance: the takaful fund</h2>
          <p>${F.esc(IT.learn.GLOSSARY.takaful.detail)}</p>${chain}</section>
          <section class="card"><h2>Your takaful licence</h2>
          <p>${F.esc(first.name)} is the first takaful product. The licence opens in <b>${F.esc(IT.reports.yearLabel(first.minYear * 12))}</b> (year ${first.minYear + 1} of play) for a company at level <b>${first.level}</b> or above.</p>
          <ul class="checklist">
            <li class="${st.t >= first.minYear * 12 ? 'done' : ''}">The year ${F.esc(IT.reports.yearLabel(first.minYear * 12))} <span class="muted small">(now ${F.esc(F.month(st.t))})</span></li>
            <li class="${st.level >= first.level ? 'done' : ''}">Level ${first.level} <span class="muted small">(you are level ${st.level})</span></li>
            <li class="${IT.reserves.capital(st) - IT.progression.licenceFee(st, first) >= first.minCapital ? 'done' : ''}">Capital ${F.rm(first.minCapital)} after the ${F.rm(IT.progression.licenceFee(st, first))} fee</li>
          </ul>
          ${chk.ok ? '<button class="btn primary" data-action="go" data-screen="licences">Apply on Licences</button>' : ''}
          <p class="muted small">A simplified teaching version: the rules vary between takaful operators and Shariah scholars.</p></section>`;
      }

      const tile = (label, v, cls, sub) => `<div class="kpi"><span>${label}</span><b class="${cls || ''}">${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
      const nextYear = IT.reports.monthLabel(st.t - (st.t % 12) + 11);
      const changeBtn = (what, vals, cur, fmt, label) => {
        const can = T.canChange(st, what);
        return `<div class="btn-row" role="group" aria-label="${label}">${vals.map(v => `<button class="btn ${v === cur ? 'primary' : ''}" data-action="tk-set" data-what="${what}" data-v="${v}" aria-pressed="${v === cur}" ${!can && v !== cur ? 'disabled' : ''}>${fmt(v)}</button>`).join('')}</div>
          ${can ? `<p class="muted small">You can change this once every ${cfg.changeEveryMonths} months.</p>` : `<p class="muted small">You can change this again in ${F.esc(F.month(t[what + 'At'] + cfg.changeEveryMonths))}.</p>`}`;
      };
      const reCards = cfg.retakaful.map(o => `<article class="card ri-option ${t.re === o.id ? 'selected' : ''}"><h3>${F.esc(o.name)}</h3><p class="small">${F.esc(o.text)}</p>
        <p class="small">Costs the fund ${o.cost.tcar ? F.pct(o.cost.tcar, 0) + ' of car contributions' + (o.cost.thome ? ', ' + F.pct(o.cost.thome, 0) + ' of home' : '') : 'nothing'}.</p>
        ${t.re === o.id ? '<span class="chip good">Chosen</span>' : `<button class="btn" data-action="tk-set" data-what="retakaful" data-v="${o.id}">Choose</button>`}</article>`).join('');
      const rows = t.log.slice(-12).reverse().map(e => `<tr><td>${F.esc(IT.reports.yearLabel(e.year * 12))}</td><td class="num">${F.rm(e.contrib)}</td><td class="num">${F.rm(e.fee)} <span class="muted small">${F.pct(e.feeRate, 0)}</span></td>
        <td class="num">${F.rm(e.paid)}</td><td class="num">${e.refund ? F.rm(e.refund) : '-'}</td><td class="num">${e.opShare ? F.rm(e.opShare) : '-'}</td>
        <td class="num">${e.lent ? '<span class="bad">' + F.rm(e.lent) + ' lent</span>' : ''}${e.repaid ? ' <span class="good">' + F.rm(e.repaid) + ' repaid</span>' : ''}${!e.lent && !e.repaid ? '-' : ''}</td><td class="num">${F.rm(e.fund)}</td></tr>`).join('');

      return `<section class="card"><h2>How the fund works</h2>${chain}</section>
        <section class="card"><div class="card-head"><h2>The participants' fund now</h2><span class="muted small">last 12 months</span></div>
          <div class="kpi-row five">
            ${tile('Contributions', F.rm(c12), '', 'from ' + F.num(T.keys().reduce((a, k) => a + P.productPolicies(st, k), 0)) + ' takaful customers')}
            ${tile('Claims paid by the fund', F.rm(paid12), '', c12 > 0 ? F.pct(lr) + ' of contributions' : '')}
            ${tile('In the fund', F.rm(t.fund), '', 'owes claimants ' + F.rm(t.reserves))}
            ${tile('Surplus to share now', spare > 0 ? F.rm(spare) : 'None', spare > 0 ? 'good' : '', 'after the ' + F.pct(cfg.cushion, 0) + ' cushion; shared in December')}
            ${tile('Qard owed to you', F.rm(t.qard), t.qard > 0 ? 'bad' : '', t.qard > 0 ? 'repaid from future surpluses' : 'the fund owes you nothing')}
          </div>
          <p class="muted small">Your fees in the last 12 months: <b>${F.rm(sum('tkFee'))}</b>. Retakaful: ${F.rm(re12)}. Sukuk and Shariah-approved shares earned the fund ${F.rm(inv12)}. None of the fund's money is in your cash or capital, and its claims are not in your combined ratio.</p></section>
        <div class="grid-2">
          <section class="card"><h2>Wakalah fee</h2>
            <p class="small">Your share of every contribution. A higher fee earns you more now, but leaves less in the fund: smaller surpluses, smaller refunds, and a qard if claims run high.</p>
            ${changeBtn('fee', cfg.fees, t.fee, v => F.pct(v, 0), 'Wakalah fee')}</section>
          <section class="card"><h2>Sharing a surplus</h2>
            <p class="small">How much of a December surplus goes back to the customers. A bigger refund wins and keeps takaful customers for the next year; the rest is a performance fee for you.${t.refundRate > 0 && st.t <= t.refundUntil ? ` <b>Last refund: ${F.pct(t.refundRate, 1)} of contributions</b>, bringing +${F.pct(T.loyalty(st, 'newBiz') - 1, 0)} new customers until ${F.esc(F.month(t.refundUntil))}.` : ''}</p>
            ${changeBtn('share', cfg.shares, t.share, v => F.pct(v, 0) + ' to customers', 'Participants\' share of a surplus')}</section>
        </div>
        <section class="card"><h2>Retakaful</h2><p class="small">Takaful's own reinsurance: the fund pays a contribution to a bigger takaful operator, which takes most of any huge claim or flood. It protects the fund, so it protects you from lending a qard. You can change it at any time.</p>
          <div class="grid-3">${reCards}</div></section>
        <section class="card"><h2>The fund year by year</h2>${rows ? `<div class="table-scroll"><table class="table compact"><thead><tr><th>Year</th><th class="num">Contributions</th><th class="num">Your fee</th><th class="num">Claims</th><th class="num">Refund to customers</th><th class="num">Your share</th><th class="num">Qard</th><th class="num">Fund at year end</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="muted">The first year ends in ${F.esc(nextYear)}.</p>`}
          <p class="muted small">A simplified teaching version: the rules vary between takaful operators and Shariah scholars.</p></section>`;
    },
    actions: {
      'tk-set'(app, el) {
        const what = el.dataset.what, v = what === 'retakaful' ? el.dataset.v : Number(el.dataset.v);
        const ok = IT.game.setTakaful(app.state, what, v);
        if (ok) app.toast(what === 'fee' ? 'Wakalah fee set to ' + F.pct(v, 0) : what === 'share' ? F.pct(v, 0) + ' of a surplus will go to customers' : 'Retakaful: ' + IT.CONFIG.takaful.retakaful.find(o => o.id === v).name);
        app.render();
      }
    }
  };
})(globalThis.IT = globalThis.IT || {});
