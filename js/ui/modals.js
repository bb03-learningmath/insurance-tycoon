/* =====================================================================
   MODALS - pop-up reports: shock news, regulator letters, quarterly and
   year-end reports, level-ups, licence tips and game over.
   Each returns HTML; App.flush() shows them one after another.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt;
  const closeBtn = (label) => `<div class="btn-row end"><button class="btn primary" data-action="close">${label || 'Continue'}</button></div>`;

  function ratioRows(r) {
    return ['lr', 'er', 'cr'].map(k => {
      const v = r[k], cls = k === 'cr' ? (v < 1 ? 'good' : 'bad') : '';
      return `<tr><th>${{ lr: 'Loss ratio', er: 'Expense ratio', cr: 'Combined ratio' }[k]}</th><td class="num ${cls}"><b>${F.pct(v, 1)}</b></td><td class="muted">${F.esc(IT.reports.explain(k, v))}</td></tr>`;
    }).join('');
  }

  function awardsList(awards) {
    return '<ul class="awards">' + awards.map(a => `<li class="${a.cp < 0 ? 'bad' : 'good'}"><b>${a.cp > 0 ? '+' : ''}${a.cp} CP</b> ${F.esc(a.reason)}</li>`).join('') + '</ul>';
  }

  function pnl(r) {
    return `<table class="table compact pnl">
      <tr><th>Premium earned</th><td class="num">${F.rm(r.premium)}</td></tr>
      <tr><th>Claims cost (paid + change in reserves)</th><td class="num">-${F.rm(r.incurred).replace('RM ', 'RM ')}</td></tr>
      <tr><th>Running costs (staff, rent, commission, handling, reinsurance)</th><td class="num">-${F.rm(r.expenses)}</td></tr>
      <tr class="total"><th>Underwriting result</th><td class="num ${r.uw >= 0 ? 'good' : 'bad'}">${F.rm(r.uw)}</td></tr>
      ${r.oneOff ? `<tr><th>One-off licence fees</th><td class="num">-${F.rm(r.oneOff)}</td></tr>` : ''}
    </table>`;
  }

  IT.ui.modals = {
    event(app, item) {
      const d = item.def, st = app.state;
      if (d.id === 'flood') app.tip('flood');
      const hit = Object.keys(d.effects).filter(k => IT.products.isUnlocked(st, k)).map(k => IT.products.get(k).short);
      return `<div class="event-banner ${d.id}"><div class="kicker">Breaking news &middot; ${F.month(item.ev.start)}</div><h2>${F.esc(d.name)}</h2></div>
        <p class="lead">${F.esc(d.headline)}</p>
        <p>${hit.length ? 'Expect more and bigger claims in: <b>' + hit.map(F.esc).join(', ') + '</b>' : 'None of your products are directly exposed.'}
        ${d.duration > 1 ? ' for about ' + d.duration + ' months.' : ' this month.'}</p>
        ${st.reinsurance !== 'none' ? '<p class="muted">Your reinsurance disaster cover will share large event losses.</p>' : ''}
        ${closeBtn('Brace for claims')}`;
    },

    letter(app, item) {
      const l = item.letter;
      return `<div class="letter ${l.level}"><div class="letterhead"><b>${F.esc(l.from)}</b><span>${F.month(l.t)}</span></div>
        <p>To: ${F.esc(l.to)}</p><h3>${F.esc(l.title)}</h3><p>${F.esc(l.body)}</p>
        <p class="sig">Yours faithfully,<br>Director, Insurance Supervision<br><span class="muted small">(A fictional regulator)</span></p></div>
        ${closeBtn('Acknowledge')}`;
    },

    quarter(app, item) {
      const q = item.q;
      if (!app.state.tipsSeen.lossRatio) app.tip('lossRatio');
      const sol = IT.reserves.solvencyLevel(q.solvency);
      return `<h2>Quarterly report &middot; ${F.esc(q.label)}</h2>
        <div class="kpi-row">
          <div class="kpi"><span>Combined ratio</span><b class="${q.cr < 1 ? 'good' : 'bad'}">${F.pct(q.cr, 1)}</b></div>
          <div class="kpi"><span>Underwriting result</span><b class="${q.uw >= 0 ? 'good' : 'bad'}">${F.rm(q.uw)}</b></div>
          <div class="kpi"><span>Customers</span><b>${F.num(q.policies)}</b><small>${F.signed(q.policies - q.policiesStart)}</small></div>
          <div class="kpi"><span>Solvency</span><b><span class="light ${sol}"></span>${F.pct(q.solvency)}</b></div>
        </div>
        <table class="table compact">${ratioRows(q)}</table>
        <h3>Company Points this quarter: ${q.cpGained >= 0 ? '+' : ''}${q.cpGained}</h3>${awardsList(q.awards)}
        ${closeBtn()}`;
    },

    year(app, item) {
      const y = item.y, q = item.q, g = y.grade, st = app.state;
      const prods = Object.keys(y.byProduct).map(k => {
        const b = y.byProduct[k], p = IT.products.get(k);
        return `<tr><td>${F.esc(p.short)}</td><td class="num">${F.num(b.policies)}</td><td class="num">${F.rm(b.premium)}</td><td class="num">${F.num(b.count)}</td><td class="num ${b.lr > 0.8 ? 'bad' : ''}">${F.pct(b.lr)}</td></tr>`;
      }).join('');
      const avail = IT.products.list().filter(p => p.level <= st.level && !IT.products.isUnlocked(st, p.key));
      return `<div class="year-head"><div><div class="kicker">Year-end report</div><h2>Annual report ${F.esc(y.label)}</h2></div>
          <div class="grade g${g.letter}" aria-label="Grade ${g.letter}"><b>${g.letter}</b><span>${g.words}</span></div></div>
        ${pnl(y)}
        <table class="table compact">${ratioRows(y)}</table>
        <h3>By product</h3>
        <table class="table compact"><thead><tr><th>Product</th><th class="num">Customers</th><th class="num">Premium</th><th class="num">Claims reported</th><th class="num">Loss ratio*</th></tr></thead><tbody>${prods}</tbody></table>
        <p class="muted small">*Loss ratio by product uses claims as first reported (estimates), before later changes.</p>
        <h3>Company Points: ${y.cpGained >= 0 ? '+' : ''}${y.cpGained} (now ${F.num(st.cp)}, level ${st.level})</h3>
        ${awardsList((q ? q.awards : []).concat(y.awards))}
        ${avail.length ? `<p class="callout">Licences you can apply for: <b>${avail.map(p => F.esc(p.short)).join(', ')}</b></p>` : ''}
        ${closeBtn()}`;
    },

    level(app, item) {
      const r = item.res, st = app.state;
      const prods = r.newlyAvailable.map(k => IT.products.get(k));
      if (prods.length) app.tip('licence');
      return `<div class="celebrate" aria-hidden="true">${'<i></i>'.repeat(14)}</div>
        <div class="level-up"><div class="kicker">Level up</div><h2>Level ${r.to}</h2>
        <p>Your company is growing up. ${prods.length ? 'New licence available:' : ''}</p>
        ${prods.map(p => `<div class="unlock-card"><b>${F.esc(p.name)}</b><p>${F.esc(IT.learn.PRODUCT_TIPS[p.key])}</p>
          <p class="muted small">Licence fee ${F.rm(p.licenceFee)}, minimum capital ${F.rm(p.minCapital)}</p></div>`).join('')}
        ${r.reinsuranceAvailable ? '<div class="unlock-card"><b>Reinsurance</b><p>' + F.esc(IT.learn.GLOSSARY.reinsurance.analogy) + '</p></div>' : ''}
        </div>
        <div class="btn-row end">${prods.length ? '<button class="btn" data-action="goto-licences">Open Licences</button>' : ''}<button class="btn primary" data-action="close">Continue</button></div>`;
    },

    unlock(app, item) {
      const p = IT.products.get(item.key);
      return `<div class="kicker">Licence granted</div><h2>${F.esc(p.name)}</h2>
        <p>${F.esc(IT.learn.PRODUCT_TIPS[p.key])}</p>
        <p class="muted">Prices start at the market rate. Review them on the Pricing desk.</p>${closeBtn('Start selling')}`;
    },

    gameover(app) {
      const st = app.state, y = st.history.years.length;
      return `<div class="gameover"><div class="kicker">Game over &middot; ${F.month(st.flags.gameOverAt)}</div><h2>${F.esc(st.meta.companyName)} has closed</h2>
        <p class="lead">${F.esc(st.flags.gameOverReason)}</p>
        <p>You lasted ${Math.floor(st.t / 12)} years and ${st.t % 12} months and reached level ${st.level} (${y} annual reports).</p>
        <p class="muted">What usually goes wrong: prices below the cost of claims, growing fast at a loss, or no buffer for a flood season.</p></div>
        <div class="btn-row end"><button class="btn" data-action="go" data-screen="saves">Load a save</button><button class="btn primary" data-action="close">Look around</button></div>`;
    },

    fastforward(app, item) {
      const log = item.log, st = app.state;
      const reason = { event: 'a shock event happened', level: 'the company levelled up', gameover: 'the game ended' }[log.stopReason] || 'all quarters were played';
      const q = log.quarters;
      const rows = q.map(x => `<tr><td>${F.esc(x.label)}</td><td class="num ${x.cr < 1 ? 'good' : 'bad'}">${F.pct(x.cr, 1)}</td><td class="num">${F.rm(x.uw)}</td><td class="num">${F.num(x.policies)}</td><td class="num">${F.pct(x.solvency)}</td><td class="num">${x.cpGained >= 0 ? '+' : ''}${x.cpGained || 0}</td></tr>`).join('');
      return `<h2>Autopilot report</h2>
        <p>Played from ${F.month(log.startT)} to ${F.month(st.t - 1)}. Stopped because ${reason}.</p>
        <table class="table compact"><thead><tr><th>Quarter</th><th class="num">Combined</th><th class="num">Result</th><th class="num">Customers</th><th class="num">Solvency</th><th class="num">CP</th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="muted">No full quarter played</td></tr>'}</tbody></table>
        ${log.events.length ? '<p>Events: ' + log.events.map(e => F.esc(IT.events.def(e.id).name) + ' (' + F.month(e.t) + ')').join(', ') + '</p>' : ''}
        ${log.letters.length ? '<p class="bad">Regulator letters received: ' + log.letters.length + '</p>' : ''}
        ${closeBtn()}`;
    }
  };
})(globalThis.IT = globalThis.IT || {});
