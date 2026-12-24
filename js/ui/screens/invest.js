/* =====================================================================
   INVESTMENTS SCREEN (iteration 19)
   One choice, the investment style, plus what the float earned.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt;

  // Investment income and returns over the last n months
  function lastMonths(st, n) {
    const M = st.history.months.slice(-n);
    const income = M.reduce((a, m) => a + (m.invest || 0), 0);
    const uw = M.reduce((a, m) => a + (m.uw || 0), 0);
    let growth = 1; M.forEach(m => { growth *= 1 + (m.investRate || 0); });
    return { months: M.length, income, uw, ret: growth - 1 };
  }

  IT.ui.screens.invest = {
    title: 'Investments',
    subtitle: () => 'Your cash earns money while it waits to pay claims.',
    render(app) {
      const st = app.state, I = IT.investments, cfg = IT.CONFIG.investments;
      const cur = I.style(st), amount = I.invested(st);
      const canChange = I.canChange(st);
      const cards = I.styles().map(s => {
        const open = I.styleAvailable(st, s.id), isCur = cur.id === s.id;
        const btn = isCur ? '<span class="chip good">Current</span>'
          : !open ? `<span class="chip">From level ${cfg.unlockLevel}</span>`
          : !canChange ? `<span class="chip">You can change again in ${F.month(I.nextChange(st))}</span>`
          : `<button class="btn" data-action="inv-style" data-id="${s.id}">Choose ${F.esc(s.name)}</button>`;
        return `<article class="card ri-option ${isCur ? 'selected' : ''}">
          <h2>${F.esc(s.name)}</h2>
          ${IT.ui.swing(s.mean - s.sd, s.mean + s.sd, s.crash ? Math.abs(s.crash) : 0)}
          <p class="big-pick"><b>${F.pct(s.mean, 1)}</b> a year on average</p>
          <p class="small muted">${s.capitalCharge ? `Needs ${F.rm(s.capitalCharge * amount)} more capital` : 'No extra capital'}</p>${btn}</article>`;
      }).join('');
      const y = lastMonths(st, 12);
      const quarters = st.history.quarters.slice(-8).reverse().map(q => `<tr><td>${F.esc(q.label)}</td>
        <td class="num ${q.uw >= 0 ? 'good' : 'bad'}">${F.rm(q.uw)}</td><td class="num ${(q.invest || 0) >= 0 ? 'good' : 'bad'}">${F.rm(q.invest || 0)}</td>
        <td class="num ${q.uw + (q.invest || 0) >= 0 ? 'good' : 'bad'}"><b>${F.rm(q.uw + (q.invest || 0))}</b></td></tr>`).join('');
      return `<div class="hero-line"><div><b>${F.rm(amount)}</b><span>invested, ${F.esc(cur.name)}</span></div>
          ${y.months ? `<div><b class="${y.income >= 0 ? 'good' : 'bad'}">${y.income >= 0 ? '+' : ''}${F.rm(y.income)}</b><span>earned in ${y.months === 12 ? 'a year' : F.n(y.months, 'month')} (${F.pct(y.ret, 1)})</span></div>` : ''}</div>
        <div class="ri-grid">${cards}</div>
        ${IT.ui.how(`<p>${F.esc(IT.learn.GLOSSARY.float.analogy)} ${F.esc(IT.learn.GLOSSARY.float.detail)}</p><p>You can change the style once a quarter. Bolder styles earn more on average, but some years they lose money, a market crash hits them hard, and the regulator asks for more capital (a simplified version of the real rules). Company Points and year grades count only the insurance result, never investment income.</p>`)}
        <details class="lic-more"><summary>Quarter by quarter</summary><section class="card"><h2>Insurance result and investment income</h2>
          <p class="muted small">A company can lose money on insurance and still make a profit overall thanks to investments. Leaning on that to keep prices cheap is how insurers get into trouble.</p>
          <div class="table-scroll"><table class="table compact"><thead><tr><th>Quarter</th><th class="num">Insurance result</th><th class="num">Investment income</th><th class="num">Overall</th></tr></thead>
          <tbody>${quarters || '<tr><td colspan="4" class="muted">Your first quarter ends in March.</td></tr>'}</tbody></table></div></section></details>`;
    },
    actions: {
      'inv-style'(app, el) {
        if (IT.game.setInvestStyle(app.state, el.dataset.id)) app.toast('Investment style: ' + IT.investments.style(app.state).name);
        app.render();
      }
    }
  };
  IT.ui.investLastMonths = lastMonths;
})(globalThis.IT = globalThis.IT || {});
