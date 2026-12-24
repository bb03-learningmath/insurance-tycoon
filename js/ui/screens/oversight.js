/* =====================================================================
   AUDIT & REGULATOR SCREEN (iteration 20)
   Reserve strength, the yearly audit, regulator inspections and warnings.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt;
  const monthLabel = t => IT.reports.monthLabel(t);

  IT.ui.screens.oversight = {
    title: 'Audit & regulator',
    subtitle: () => 'How much to put aside for claims you still owe.',
    render(app) {
      const st = app.state, O = IT.oversight, o = O.ensure(st), cfg = IT.CONFIG.oversight;
      const cur = O.strength(st), canChange = O.canChange(st), f = st.finance;
      const best = (f.caseReserves || 0) + (f.ibnr || 0);
      const cards = O.strengths().map(s => {
        const isCur = cur.id === s.id;
        const btn = isCur ? '<span class="chip good">Current</span>'
          : !canChange ? `<span class="chip">You can change again in ${F.month(O.nextChange(st))}</span>`
          : `<button class="btn" data-action="ov-strength" data-id="${s.id}">Choose ${F.esc(s.name)}</button>`;
        const diff = Math.round(best * (s.factor - 1));
        return `<article class="card ri-option ${isCur ? 'selected' : ''}">
          <h2>${F.esc(s.name)}</h2>
          ${IT.ui.shields({ cautious: 3, normal: 2, optimistic: 1 }[s.id] || 2)}
          <p class="big-pick"><b>${diff === 0 ? 'Best estimate' : `${F.rm(Math.abs(diff))} ${diff > 0 ? 'more' : 'less'}`}</b>${diff === 0 ? '' : ' than the best estimate'}</p>
          <p class="small ${s.id === 'optimistic' ? 'bad' : 'muted'}">${s.id === 'optimistic' ? `Auditor objects: ${F.pct(cfg.audit.firstYear, 0)} chance, and rising` : 'The auditor is happy'}</p>${btn}</article>`;
      }).join('');
      const chance = O.auditChance(st);
      const warnings = o.warnings.map(w => `<li><span class="chip bad">Warning</span> <b>${F.esc(O.KIND[w.kind])}</b>: found ${F.esc(monthLabel(w.t))}, fix by <b>${F.esc(monthLabel(w.deadline))}</b>. ${F.esc(HOW[w.kind])}</li>`).join('');
      const audits = o.audits.slice(-8).reverse().map(a => `<tr><td>${F.esc(monthLabel(a.t))}</td><td>${F.esc((O.strengths().find(s => s.id === a.strength) || cur).name)}</td>
        <td>${a.clean ? '<span class="chip good">Clean</span>' : '<span class="chip bad">Objected</span>'}</td><td class="num">${a.topUp ? F.rm(a.topUp) : '-'}</td></tr>`).join('');
      const RES = { clean: '<span class="chip good">No findings</span>', warning: '<span class="chip warn">Warning</span>', fine: '<span class="chip bad">Fined</span>' };
      const insps = o.inspections.slice(-8).reverse().map(x => `<tr><td>${F.esc(monthLabel(x.t))}</td><td>${x.findings.length ? x.findings.map(k => F.esc(O.KIND[k])).join(', ') : 'none'}</td>
        <td>${RES[x.result] || ''}</td><td class="num">${x.fines ? F.rm(x.fines) : '-'}</td></tr>`).join('');
      return `<div class="hero-line"><div><b>${F.rm(best + (f.strengthAdj || 0))}</b><span>set aside, ${F.esc(cur.name)}</span></div>${cur.id === 'optimistic' ? `<div><b class="bad">${F.pct(chance, 0)}</b><span>chance the auditor objects in December</span></div>` : ''}</div>
        <div class="ri-grid">${cards}</div>
        ${IT.ui.how(`<p>${F.esc(IT.learn.GLOSSARY.reserveStrength.analogy)} ${F.esc(IT.learn.GLOSSARY.reserveStrength.detail)}</p><p>Your best estimate of unpaid claims is <b>${F.rm(best)}</b>. You can change this once a quarter. Moving to Cautious costs profit once (the extra is set aside now) and gives it back as claims settle. Moving to Optimistic does the reverse, and the auditor checks every December.</p>`)}
        <section class="card"><h2>Regulator</h2>
          ${warnings ? `<p><b>Open warnings.</b> Fix these before the deadline or pay a fine.</p><ul class="plain">${warnings}</ul>` : '<p><span class="chip good">No open warnings</span></p>'}
          <p>Fines so far: <b>${F.rm(o.fines)}</b></p>
          ${IT.ui.how(`<p>Inspectors visit now and then, more often when solvency is thin, customers are unhappy, the claims queue is long, or the auditor recently objected.</p>
          <p>They look at three things: reserves (not Optimistic), claims handling (satisfaction at least ${cfg.inspection.satisfactionFloor}, queue under ${F.pct(cfg.inspection.backlogShare, 0)} of a month's capacity) and pricing (no group below ${F.pct(cfg.inspection.priceFloor, 0)} of the market price).</p>
          <p>A first finding brings a warning with ${cfg.inspection.deadlineMonths} months to fix it; a repeat brings a fine of ${F.pct(cfg.inspection.fineShare, 0)} of a year's premium (at least ${F.rm(cfg.inspection.fineMin)}).</p>`, 'What inspectors check')}</section>
        <details class="lic-more"><summary>Past audits and inspections</summary><div class="grid-2">
          <section class="card"><h2>Yearly audits</h2><div class="table-scroll"><table class="table compact"><thead><tr><th>When</th><th>Reserves</th><th>Result</th><th class="num">Top-up</th></tr></thead>
            <tbody>${audits || '<tr><td colspan="4" class="muted">The first audit is in December.</td></tr>'}</tbody></table></div></section>
          <section class="card"><h2>Inspections</h2><div class="table-scroll"><table class="table compact"><thead><tr><th>When</th><th>Findings</th><th>Result</th><th class="num">Fine</th></tr></thead>
            <tbody>${insps || '<tr><td colspan="4" class="muted">No inspection yet. They start from your fourth year.</td></tr>'}</tbody></table></div></section>
        </div></details>`;
    },
    actions: {
      'ov-strength'(app, el) {
        if (IT.game.setReserveStrength(app.state, el.dataset.id)) app.toast('Reserves: ' + IT.oversight.strength(app.state).name);
        app.render();
      }
    }
  };
  const HOW = {
    reserves: 'Set reserves to Normal or Cautious above.',
    claims: 'Add claims staff (Claims desk) so the queue shrinks and customers are happier.',
    pricing: 'Raise the cheapest groups on the Pricing desk.'
  };
})(globalThis.IT = globalThis.IT || {});
