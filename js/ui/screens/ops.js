/* =====================================================================
   OPERATIONS SCREEN (iteration 23)
   The two staff teams, auto-staff, IT systems, and the chain from a
   claims queue to unhappy customers to lost renewals.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt;

  IT.ui.screens.ops = {
    title: 'Operations',
    subtitle: () => IT.learn.GLOSSARY.staffTeams.analogy,
    render(app) {
      const st = app.state, O = IT.ops, o = O.ensure(st), cfg = IT.CONFIG.operations;
      const last = st.history.months[st.history.months.length - 1];
      const H = st.history.months.slice(-24);
      const team = k => {
        const t = cfg.teams[k], tm = o.teams[k], pend = O.pending(st, k), cap = O.capacity(st, k), tg = O.target(st, k);
        // last month's workload against what the team could handle then (it may have grown since)
        const used = k === 'claims' ? (last ? last.work || last.reported : 0) : (last ? last.demand || 0 : Math.round(o.demand));
        const was = last ? (k === 'claims' ? last.capacity : last.salesCap || cap) : cap;
        const util = was > 0 ? used / was : 0;
        const cls = util > 1 ? 'bad' : util > 0.85 ? 'warn' : 'good';
        const unit = k === 'claims' ? 'standard claims' : 'standard new policies';
        const next = tm.hires.map(h => `${F.num(h.n)} start in ${F.month(h.at)}`).join(', ');
        const ctl = o.auto ? '<p class="muted small">Auto-staff sets this team for you.</p>'
          : `<div class="btn-row"><button class="btn small" data-action="ops-team" data-k="${k}" data-d="-1" aria-label="${F.esc(t.name)}: one fewer">&minus;1</button>
              <button class="btn small" data-action="ops-team" data-k="${k}" data-d="1" aria-label="${F.esc(t.name)}: one more">+1</button>
              <button class="btn small" data-action="ops-team" data-k="${k}" data-d="5" aria-label="${F.esc(t.name)}: five more">+5</button>
              <button class="btn small" data-action="ops-team" data-k="${k}" data-to="${tg}">Set to ${F.num(tg)} (recommended)</button></div>`;
        return `<article class="card ops-team">
          <h2>${F.esc(t.name)}</h2>
          <p class="ops-count"><b>${F.num(tm.n)}</b> people${pend ? ` <span class="muted small">+ ${F.num(pend)} hired (${next})</span>` : ''}</p>
          <div class="ops-meter" role="img" aria-label="${F.esc(t.name)} workload ${F.pct(util)} of what they can handle">
            <span class="${cls}" style="width:${Math.min(100, util * 100)}%"></span></div>
          <p class="small">Last month: <b class="${cls}">${F.pct(util)}</b> busy${util > 1 ? ' (overloaded)' : util > 0.85 ? ' (stretched)' : ''}, ${F.num(used)} of ${F.num(was)} ${unit}.${cap !== was ? ` The team can now handle ${F.num(cap)} a month.` : ''}</p>
          <ul class="plain small">
            <li>Salary: <b>${F.rm(O.salary(st, k))}</b> a month each, <b>${F.rm(tm.n * O.salary(st, k) * 12)}</b> a year for the team</li>
            <li>Each person handles about ${F.num(O.perHead(st, k))} ${unit} a month${k === 'claims' ? ' (office upgrades, IT and any temporary loss adjusters included)' : ''}</li>
            <li>Recommended size today: <b>${F.num(tg)}</b> (with room for busy months)</li>
            <li>New hires start after ${t.hireMonths} month${t.hireMonths > 1 ? 's' : ''}; letting someone go costs a month's salary</li>
          </ul>${ctl}</article>`;
      };
      // IT systems
      const itRows = cfg.it.map((x, i) => {
        const live = i < o.it.level, building = o.it.building && o.it.building.level === i + 1, isNext = !live && !building && i === o.it.level && !o.it.building;
        const status = live ? '<span class="chip good">Live</span>' : building ? `<span class="chip warn">Ready ${F.month(o.it.building.ready)}</span>`
          : isNext ? (st.cash >= x.cost ? `<button class="btn small" data-action="ops-it">Buy for ${F.rm(x.cost)}</button>` : `<span class="chip">Needs ${F.rm(x.cost)} cash</span>`) : '<span class="chip">Later</span>';
        return `<tr><td>${F.esc(x.name)}</td><td class="num">${F.rm(x.cost)}</td><td class="num">${x.months} months</td><td>${status}</td></tr>`;
      }).join('');
      // the chain: queue -> slower payments -> satisfaction -> renewals
      const S = IT.CONFIG.satisfaction, backlog = last ? last.backlog : 0, cap = last ? last.capacity : 1;
      const chain = `<section class="card"><h2>Why the claims team matters</h2>
        <ol class="chain">
          <li><b>Claims arrive.</b> Last month: ${F.num(last ? last.work || 0 : 0)} standard claims for a team that handles ${F.num(cap)}.</li>
          <li><b>${backlog ? 'A queue builds' : 'No queue'}.</b> ${backlog ? F.num(backlog) + (backlog === 1 ? ' claim' : ' claims') + '\' worth of work had to wait, so those customers are paid later.' : 'Every claim was picked up on time.'}</li>
          <li><b>Customers notice.</b> Satisfaction is <b>${Math.round(st.satisfaction)}/100</b>. A queue as big as the team's whole month costs up to ${S.backlogPenalty} points.</li>
          <li><b>They decide whether to stay.</b> Between satisfaction 0 and 100, renewals swing by ±${F.pct(S.retentionEffect, 0)} and new customers by ±${F.pct(S.newBusinessEffect, 0)}.</li>
        </ol>
        ${IT.charts.lineChart({ width: 620, height: 170, labels: H.map(r => F.month(r.t).slice(0, 3)), yFormat: v => F.num(v),
          series: [{ name: 'Claims work', values: H.map(r => r.work || r.reported), color: 'var(--c2)' }, { name: 'What the team can handle', values: H.map(r => r.capacity), color: 'var(--c1)', dash: true }] })}</section>`;
      const staffCost = H.slice(-12).reduce((a, r) => a + r.staff, 0), prem = H.slice(-12).reduce((a, r) => a + r.premium, 0);
      return `<section class="card ops-head"><div><h2>Auto-staff is ${o.auto ? 'on' : 'off'}</h2>
          <p>${o.auto ? 'Auto-staff hires and lets people go for you, keeping both teams big enough for busy months. Turn it off to run the teams yourself: a lean team saves salaries but makes customers wait; a generous one costs more.'
            : 'You run the teams yourself. Watch the workload bars: above 100% customers wait (claims) or go elsewhere (sales).'}</p>
          <p class="muted small">All staff costs: ${F.rm(staffCost)} over the last 12 months (${F.pct(prem > 0 ? staffCost / prem : 0, 1)} of premium), including the core team and customer service.</p></div>
          <button class="btn ${o.auto ? '' : 'primary'}" data-action="ops-auto" aria-pressed="${o.auto}">${o.auto ? 'Turn auto-staff off' : 'Turn auto-staff back on'}</button></section>
        <div class="grid-2">${team('claims')}${team('sales')}</div>
        ${chain}
        <section class="card"><h2>IT systems</h2>
          <p class="small">${F.esc(IT.learn.GLOSSARY.economiesOfScale.detail)} Each system makes both teams ${F.pct(cfg.itGain, 0)} more productive and cuts admin cost per customer by ${F.pct(cfg.itAdminSaving, 0)}. Upkeep is ${F.pct(cfg.itUpkeep, 0)} of the cost a year.</p>
          <div class="table-scroll"><table class="table compact"><thead><tr><th>System</th><th class="num">Cost</th><th class="num">Set-up time</th><th>Status</th></tr></thead><tbody>${itRows}</tbody></table></div></section>`;
    },
    actions: {
      'ops-auto'(app) { const on = !app.state.ops.auto; if (IT.game.setAutoStaff(app.state, on)) app.toast('Auto-staff ' + (on ? 'on' : 'off')); app.render(); },
      'ops-team'(app, el) {
        const st = app.state, k = el.dataset.k, tm = st.ops.teams[k];
        const size = el.dataset.to != null ? Number(el.dataset.to) : tm.n + IT.ops.pending(st, k) + Number(el.dataset.d);
        if (IT.game.setTeam(st, k, size)) app.toast(IT.CONFIG.operations.teams[k].name + ': ' + IT.fmt.num(size) + (size > tm.n ? ' (new people start soon)' : ''));
        app.render();
      },
      'ops-it'(app) {
        const x = IT.ops.nextIT(app.state);
        if (!x) return;
        IT.ui.spendCheck(app, { cost: x.cost, title: 'Order the ' + (x.name || 'next IT system') + '?', yes: 'Yes, order it', permanent: 'An order cannot be cancelled.' }, () => {
          if (IT.game.buyIT(app.state)) app.toast('IT system ordered'); app.render();
        });
      }
    }
  };
})(globalThis.IT = globalThis.IT || {});
