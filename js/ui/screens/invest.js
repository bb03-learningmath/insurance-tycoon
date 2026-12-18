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
    subtitle: () => IT.learn.GLOSSARY.float.analogy,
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
          <p class="muted small">${F.esc(s.text)}</p>
          <ul class="plain small">
            <li>Average return: <b>${F.pct(s.mean, 1)}</b> a year</li>
            <li>A typical year: between <b>${F.pct(s.mean - s.sd, 0)}</b> and <b>${F.pct(s.mean + s.sd, 0)}</b></li>
            <li>In a market crash: ${s.crash ? `loses about <b>${F.pct(-s.crash, 0)}</b> at once` : 'hardly affected'}</li>
            <li>Extra capital the regulator wants: ${s.capitalCharge ? `<b>${F.pct(s.capitalCharge, 0)}</b> of the money invested (now ${F.rm(s.capitalCharge * amount)})` : '<b>none</b>'}</li>
          </ul>${btn}</article>`;
      }).join('');
      const y = lastMonths(st, 12);
      const quarters = st.history.quarters.slice(-8).reverse().map(q => `<tr><td>${F.esc(q.label)}</td>
        <td class="num ${q.uw >= 0 ? 'good' : 'bad'}">${F.rm(q.uw)}</td><td class="num ${(q.invest || 0) >= 0 ? 'good' : 'bad'}">${F.rm(q.invest || 0)}</td>
        <td class="num ${q.uw + (q.invest || 0) >= 0 ? 'good' : 'bad'}"><b>${F.rm(q.uw + (q.invest || 0))}</b></td></tr>`).join('');
      return `<section class="card"><h2>Your money while it waits</h2>
          <p>${F.esc(IT.learn.GLOSSARY.float.detail)}</p>
          <p>You have <b>${F.rm(amount)}</b> invested in the <b>${F.esc(cur.name)}</b> style.
          ${y.months ? `Over the last ${y.months === 1 ? 'month' : y.months + ' months'} it earned <b class="${y.income >= 0 ? 'good' : 'bad'}">${F.rm(y.income)}</b> (${F.pct(y.ret, 1)}).` : 'Its first return arrives at the end of this month.'}</p>
          <p class="muted small">You can change the style once a quarter. Bolder styles earn more on average, but some years they lose money,
          a market crash hits them hard, and the regulator asks for more capital because shares are risky (a simplified version of the real rules).
          Company Points and year grades count only the insurance result, never investment income.</p></section>
        <div class="ri-grid">${cards}</div>
        <section class="card"><h2>Insurance result and investment income</h2>
          <p class="muted small">A company can lose money on insurance and still make a profit overall thanks to investments. Leaning on that to keep prices cheap is how insurers get into trouble.</p>
          <div class="table-scroll"><table class="table compact"><thead><tr><th>Quarter</th><th class="num">Insurance result</th><th class="num">Investment income</th><th class="num">Overall</th></tr></thead>
          <tbody>${quarters || '<tr><td colspan="4" class="muted">Your first quarter ends in March.</td></tr>'}</tbody></table></div></section>`;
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
