/* =====================================================================
   DASHBOARD - the five numbers that matter, warning lights, trends
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products;

  // Warning lights: green / amber / red with a plain-language reason
  function lights(st) {
    const out = [];
    const sol = IT.reserves.solvencyRatio(st), sl = IT.reserves.solvencyLevel(sol);
    out.push({ name: 'Solvency', level: sl === 'ok' ? 'ok' : sl === 'amber' ? 'amber' : 'red',
      text: sl === 'ok' ? 'Comfortable cushion above the regulator\'s minimum.' : 'Capital is thin compared with what the regulator requires.' });
    const cover = st.finance.reserves > 0 ? st.cash / st.finance.reserves : 99;
    out.push({ name: 'Reserves covered by cash', level: cover >= 1.5 ? 'ok' : cover >= 1.1 ? 'amber' : 'red',
      text: cover >= 99 ? 'No unpaid claims.' : 'Cash is ' + cover.toFixed(1) + 'x the money promised to claimants.' });
    const m = st.history.months.slice(-3);
    const prem = m.reduce((a, r) => a + r.premium, 0), inc = m.reduce((a, r) => a + r.incurred + r.expenses, 0);
    const cr = prem > 0 ? inc / prem : 0;
    out.push({ name: 'Profitability (last 3 months)', level: !m.length ? 'ok' : cr < 1 ? 'ok' : cr < 1.1 ? 'amber' : 'red',
      text: m.length ? 'Combined ratio ' + F.pct(cr) + (cr < 1 ? ': making money on insurance.' : ': paying out more than you take in.') : 'No results yet.' });
    const last = st.history.months[st.history.months.length - 1];
    const backlog = last ? last.backlog : 0;
    out.push({ name: 'Claims desk', level: backlog === 0 ? 'ok' : backlog < (last.capacity || 1) * 0.5 ? 'amber' : 'red',
      text: backlog ? F.num(backlog) + (backlog === 1 ? ' claim' : ' claims') + '\' worth of work over what the team can handle: payments will be slower.' + (st.ops && !st.ops.auto ? ' See Operations.' : '') : 'Keeping up with new claims.' });
    out.push({ name: 'Customer satisfaction', level: st.satisfaction >= 70 ? 'ok' : st.satisfaction >= 55 ? 'amber' : 'red',
      text: Math.round(st.satisfaction) + '/100. ' + (st.satisfaction >= 70 ? 'Customers are happy with claims service.' : 'Slow claim payments push customers away.') });
    return out;
  }

  // The single most urgent thing to say, with a button to fix it
  function advice(st) {
    const cap = IT.reserves.capital(st), sol = IT.reserves.solvencyRatio(st), lvl = IT.reserves.solvencyLevel(sol);
    const m = st.history.months.slice(-3);
    const prem = m.reduce((a, r) => a + r.premium, 0), cost = m.reduce((a, r) => a + r.incurred + r.expenses, 0);
    const cr = prem > 0 ? cost / prem : 0;
    // worst-priced customer group (highest actual loss ratio with enough premium)
    let worst = null;
    P.activeKeys(st).forEach(k => st.products[k].segments.forEach((seg, si) => {
      const p = seg.hist.prem.reduce((a, b) => a + b, 0), c = seg.hist.claims.reduce((a, b) => a + b, 0);
      // only groups with enough claims to be meaningful (one big claim is luck, not pricing)
      const expectedClaims = P.policiesIn(seg) * P.get(k).freq * P.get(k).segments[si].risk;
      if (p > 50000 && expectedClaims >= 15 && (!worst || c / p > worst.lr)) worst = { lr: c / p, name: P.get(k).segments[si].name, prod: P.get(k).short };
    }));
    const fix = worst && worst.lr > 0.75 ? ` The worst group is <b>${F.esc(worst.prod)}: ${F.esc(worst.name)}</b> (loss ratio ${F.pct(worst.lr)}).` : '';
    if (st.flags.gameOver) return { level: 'danger', title: 'Game over', text: F.esc(st.flags.gameOverReason), btn: ['saves', 'Load a save'] };
    if (cap < 0) return { level: 'danger', title: 'Capital is below zero', text: 'You owe claimants more than you hold. If capital is still negative at a quarter-end ' + (st.flags.negCapitalQuarters ? 'again, your licence is revoked.' : 'twice in a row, your licence is revoked.') + ' Raise prices and stop chasing growth.' + fix, btn: ['pricing', 'Open Pricing desk'] };
    if (lvl === 'breach' || lvl === 'red') return { level: 'danger', title: 'Solvency ' + F.pct(sol) + ': the regulator is watching', text: 'Your capital cushion is too thin. Rebuild it with profitable prices; avoid new licences until it recovers.' + fix, btn: ['pricing', 'Open Pricing desk'] };
    const ow = st.oversight && st.oversight.warnings.length ? st.oversight.warnings.slice().sort((a, b) => a.deadline - b.deadline)[0] : null;
    if (ow) return { level: 'watch', title: 'Regulator warning: ' + F.esc(IT.oversight.KIND[ow.kind]), text: 'Fix it by <b>' + F.esc(IT.reports.monthLabel(ow.deadline)) + '</b> or pay a fine of about ' + F.rm(IT.oversight.fine(st)) + '.' + (st.oversight.warnings.length > 1 ? ' You have ' + st.oversight.warnings.length + ' open warnings.' : ''), btn: ['oversight', 'Open Audit & regulator'] };
    const lm = st.history.months[st.history.months.length - 1];
    if (lm && lm.salesFactor != null && lm.salesFactor < 0.95) return { level: 'watch', title: 'Customers turned away', text: 'Your underwriters and sales team could serve only ' + F.pct(lm.salesFactor) + ' of the customers who wanted to buy last month. The rest went to other insurers.' + (st.ops && st.ops.auto ? ' Auto-staff is hiring; new people start next month.' : ' Hire more on the Operations screen.'), btn: ['ops', 'Open Operations'] };
    if (m.length && cr > 1.05) return { level: 'watch', title: 'Losing money on insurance', text: 'Over the last 3 months you paid out ' + F.pct(cr) + ' of premium in claims and costs.' + fix, btn: ['pricing', 'Review prices'] };
    if (lvl === 'amber') return { level: 'watch', title: 'Solvency ' + F.pct(sol) + ': below the comfort level', text: 'Above 150% the regulator leaves you alone. Keep prices profitable and consider reinsurance.', btn: ['reports', 'See the trend'] };
    // stuck: allowed a new product by level, but capital has shrunk over 3 years so the licence stays out of reach
    const H = st.history.months, past = H.length >= 36 ? H[H.length - 36] : null;
    const nextP = P.list().find(p => !P.isUnlocked(st, p.key));
    if (past && nextP && st.level >= nextP.level && cap - nextP.licenceFee < nextP.minCapital && cap <= past.capital * 0.9)
      return { level: 'watch', title: 'Capital has shrunk over 3 years', text: 'Capital was ' + F.rm(past.capital) + ' three years ago and is ' + F.rm(cap) + ' now, so the ' + F.esc(nextP.short) +
        ' licence (needs ' + F.rm(nextP.minCapital) + ' after the fee) stays out of reach. Pricing at the market rate only breaks even for a small company, because it carries the same basic rent and staff on less premium. Aim for a combined ratio of about 90% for a few years: profit is what builds capital.' + fix, btn: ['reports', 'See the trend'] };
    const avail = P.list().find(p => !P.isUnlocked(st, p.key) && IT.progression.canUnlock(st, p.key).ok);
    if (avail) return { level: 'info', title: 'Licence available: ' + F.esc(avail.name), text: 'You meet the level and capital rules. Fee ' + F.rm(avail.licenceFee) + '.', btn: ['licences', 'Open Licences'] };
    if (!st.history.months.length) return { level: 'info', title: 'Your first month', text: 'You start with 3,000 private car customers and ' + F.rm(st.cash) + '. Check your prices, then press <b>Next month</b>.', btn: ['pricing', 'Open Pricing desk'] };
    if (m.length < 3) return { level: 'info', title: 'Too early to judge', text: 'After ' + m.length + ' month' + (m.length > 1 ? 's' : '') + ' the numbers swing a lot: one big claim can move them by 10 points. Judge your prices on the first quarterly report at the end of March.', btn: ['claims', 'See your claims'] };
    if (cr > 0.97) return { level: 'info', title: 'Roughly breaking even', text: 'Combined ratio ' + F.pct(cr) + ' over the last 3 months: claims and costs use up almost all the premium. A small price rise on the worst groups would put you in profit.' + fix, btn: ['pricing', 'Review prices'] };
    return { level: 'good', title: 'Healthy', text: 'Combined ratio ' + F.pct(cr) + ' over the last 3 months, solvency ' + F.pct(sol) + '. Keep claims paid on time and grow steadily.' };
  }

  function firstSteps(app) {
    const st = app.state;
    if (st.t >= 24 || st.tipsSeen['firstSteps:hidden'] || st.tipsSeen['firstSteps:done']) return '';
    const steps = app.firstSteps(st), done = steps.filter(x => x.done).length;
    const next = steps.findIndex(x => !x.done);
    return `<section class="card first-steps" aria-label="First steps">
      <div class="fs-head"><h2>First steps <span class="muted small">${done} of ${steps.length} done</span></h2>
        <button class="btn small ghost" data-action="hide-first-steps">Hide</button></div>
      <div class="fs-bar"><span style="width:${done / steps.length * 100}%"></span></div>
      <ol class="fs-list">${steps.map((x, i) => `<li class="${x.done ? 'done' : ''} ${i === next ? 'next' : ''}"><span>${x.text}</span>${i === next && x.go ? ` <button class="btn small" data-action="go" data-screen="${x.go}">Go</button>` : ''}</li>`).join('')}</ol>
    </section>`;
  }

  function delta(now, prev, invert) {
    if (prev == null || !isFinite(prev) || prev === 0 || now == null) return '';
    const d = now / prev - 1;
    if (Math.abs(d) < 0.005) return '<span class="delta flat">no change</span>';
    const good = invert ? d < 0 : d > 0;
    return `<span class="delta ${good ? 'good' : 'bad'}">${d > 0 ? '&#9650;' : '&#9660;'} ${F.pct(Math.abs(d))}</span>`;
  }

  function gauge(sol) {
    const max = 3, pos = v => Math.max(0, Math.min(100, v / max * 100));
    const lvl = IT.reserves.solvencyLevel(sol);
    return `<div class="gauge" role="img" aria-label="Solvency ${F.pct(sol)}">
      <div class="gauge-track"><div class="gauge-fill ${lvl}" style="width:${pos(sol)}%"></div>
        <span class="mark" style="left:${pos(1)}%"><i>100%</i></span><span class="mark" style="left:${pos(1.5)}%"><i>150%</i></span></div></div>`;
  }

  // Investments: style, return this year, and the extra capital it needs
  function investCard(st) {
    const I = IT.investments, s = I.style(st), months = st.t % 12 || 12;
    const y = IT.ui.investLastMonths(st, Math.min(months, st.history.months.length));
    const charge = I.capitalCharge(st);
    return `<section class="card invest-card" aria-label="Investments"><div class="card-head"><h2>Investments</h2><button class="btn small" data-action="go" data-screen="invest">Open</button></div>
      <p>Style: <b>${F.esc(s.name)}</b> &middot; this year so far: <b class="${y.income >= 0 ? 'good' : 'bad'}">${F.rm(y.income)}</b> (${F.pct(y.ret, 1)})</p>
      <p class="muted small">${charge > 0 ? `Needs ${F.rm(charge)} more capital than Safe would.` : 'Safe: no extra capital needed.'} Investment income is not part of the combined ratio.</p></section>`;
  }

  // Takaful: the fund in one line (iteration 26)
  function takafulCard(st) {
    if (!IT.takaful || !IT.takaful.active(st)) return '';
    const t = IT.takaful.ensure(st), cfg = IT.CONFIG.takaful;
    const spare = t.fund - t.reserves - cfg.cushion * IT.takaful.contrib12(st);
    return `<section class="card takaful-card" aria-label="Takaful fund"><div class="card-head"><h2>Takaful fund</h2><button class="btn small" data-action="go" data-screen="takaful">Open</button></div>
      <p>In the fund: <b>${F.rm(t.fund)}</b>, owes claimants ${F.rm(t.reserves)}.</p>
      <p class="small">${t.qard > 0 ? `<span class="chip bad">Qard</span> The fund owes you ${F.rm(t.qard)}.` : spare > 0 ? `<span class="chip good">Surplus</span> About ${F.rm(spare)} to share in December.` : '<span class="chip">No surplus yet</span> The fund is building its cushion.'}</p>
      <p class="muted small">Your fee: ${F.pct(t.fee, 0)} &middot; ${F.pct(t.share, 0)} of a surplus goes to customers.</p></section>`;
  }

  // "Next rewards": what the next 3 levels bring
  function nextRewards(st) {
    const up = IT.ladder.upcoming(st, 3);
    if (!up.length) return '';
    const ch = IT.ladder.chapterOf(st.level);
    return `<section class="card next-rewards" aria-label="Next rewards"><h2>Next rewards</h2>
      <p class="muted small">Chapter ${ch.n} of 12: ${F.esc(ch.name)} (levels ${ch.start}-${ch.end}).</p>
      <ol class="plain">${up.map(u => `<li><span class="lvl-chip">L${u.level}</span> ${u.rewards.map(x => `<b>${F.esc(x.title)}</b> <span class="small muted">${F.esc(x.text)}</span>`).join('; ')}
        <span class="small muted">&middot; ${F.num(Math.max(0, u.cp - st.cp))} points to go</span></li>`).join('')}</ol></section>`;
  }

  // ---- iteration 24: the office building, the board's goals, the league table ----
  const SHAPES = [{ w: 46, h: 34, floors: 2 }, { w: 40, h: 52, floors: 4 }, { w: 44, h: 74, floors: 6 }, { w: 34, h: 104, floors: 10 }, { w: 30, h: 132, floors: 14 }];
  let officeLevels = null;
  function officeUpgradeLevels() {
    if (officeLevels) return officeLevels;
    officeLevels = [];
    for (let l = 2; l <= IT.CONFIG.ladder.maxLevel; l++) IT.ladder.rewardsAt(l).forEach(r => { if (r.kind === 'office') officeLevels.push(l); });
    return officeLevels;
  }
  function officeCard(st) {
    const os = IT.ladder.officeStage(st);
    let x = 8, svg = '';
    os.stages.forEach((s, i) => {
      const sh = SHAPES[Math.min(i, SHAPES.length - 1)], y = 140 - sh.h, done = i <= os.i, here = i === os.i;
      svg += `<rect x="${x}" y="${y}" width="${sh.w}" height="${sh.h}" rx="2" fill="${here ? '#1f5fa8' : done ? '#9bb7d6' : 'none'}" stroke="${done ? '#1f5fa8' : '#8a96a3'}" stroke-dasharray="${done ? '' : '4 3'}" stroke-width="1.5"/>`;
      for (let f = 1; f < sh.floors; f++) svg += `<line x1="${x + 4}" x2="${x + sh.w - 4}" y1="${y + f * sh.h / sh.floors}" y2="${y + f * sh.h / sh.floors}" stroke="${here ? '#ffffff66' : done ? '#ffffff99' : '#d5dbe1'}"/>`;
      svg += `<text x="${x + sh.w / 2}" y="156" text-anchor="middle" font-size="9.5" fill="${here ? '#1f5fa8' : '#4f5a64'}" font-weight="${here ? 700 : 400}">${F.esc(s.short || s.name)}</text>`;
      if (here) svg += `<text x="${x + sh.w / 2}" y="${y - 5}" text-anchor="middle" font-size="9" fill="#1f5fa8" font-weight="700">You</text>`;
      x += sh.w + 30;
    });
    const staff = st.ops ? st.ops.teams.claims.n + st.ops.teams.sales.n : 0;
    const boost = Math.round(os.i * (IT.CONFIG.ladder.officeStageNewBiz || 0) * 100);
    const nextLvl = os.next ? officeUpgradeLevels()[os.next.at - 1] : null;
    return `<section class="card office-card" aria-label="Your office"><div class="card-head"><h2>Your office</h2><span class="chip info">${F.esc(os.name)}</span></div>
      <svg viewBox="0 0 350 164" width="100%" role="img" aria-label="Office stages: ${os.stages.map((s, i) => s.name + (i === os.i ? ' (you are here)' : i < os.i ? ' (done)' : '')).join(', ')}">${svg}</svg>
      <p class="small">${st.office ? `Latest upgrade: <b>${F.esc(IT.ladder.officeName(st).charAt(0).toLowerCase() + IT.ladder.officeName(st).slice(1))}</b>.` : `<b>${F.esc(IT.ladder.officeName(st))}.</b>`} ${F.num(staff)} claims handlers and underwriters.</p>
      <p class="muted small">${boost ? `A bigger name wins a little trust: +${boost}% new customers. ` : ''}${os.next ? `Next: ${F.esc(os.next.name.toLowerCase())}${nextLvl ? ' at level ' + nextLvl : ''}.` : 'The tallest building in Johor Bahru.'}</p></section>`;
  }

  const STATUS = { on: ['good', 'On track'], close: ['warn', 'Close'], behind: ['bad', 'Behind'] };
  function boardCard(st) {
    const goals = IT.board.view(st);
    const left = 12 - (st.t % 12);
    const year = IT.reports.yearLabel(st.t);
    if (!goals.length) return `<section class="card board-card" aria-label="Board goals"><div class="card-head"><h2>Board goals</h2></div>
      <p class="muted">The board sets its goals for the year in January. Each goal met earns Company Points; meet them all and the year grade goes up one step.</p></section>`;
    return `<section class="card board-card" aria-label="Board goals for ${year}"><div class="card-head"><h2>Board goals for ${year}</h2><span class="muted small">${left} month${left > 1 ? 's' : ''} left</span></div>
      <ul class="plain bg-list">${goals.map(g => `<li><div class="bg-row"><span class="chip ${STATUS[g.status][0]}">${STATUS[g.status][1]}</span> <b>${F.esc(g.text)}</b></div>
        <div class="bg-bar" aria-hidden="true"><span class="${STATUS[g.status][0]}" style="width:${Math.round(g.frac * 100)}%"></span></div>
        <div class="muted small">${F.esc(g.now)} &middot; +${g.cp} points if met</div></li>`).join('')}</ul>
      <p class="muted small">Meet all ${goals.length} and the year grade goes up one step. The board gives its verdict in December.</p></section>`;
  }

  function leagueCard(st) {
    if (!st.rivals) return '';
    const rows = IT.rivals.league(st), start = st.rivals.yourRankStart;
    const struggling = IT.rivals.struggling(st);
    const stanceWord = { cheap: 'cutting prices', dear: 'raising prices' };
    const shortName = n => n.replace(/\s+(Insurance|Insurans|General|Assurance|Takaful)?\s*(Berhad|Bhd\.?)$/i, '').split(' ').slice(0, 2).join(' ');
    const body = rows.map(r => {
      const mv = r.you && start ? start - r.rank : 0;
      const note = r.you ? (mv > 0 ? `<span class="good">&#9650; up ${mv} this year</span>` : mv < 0 ? `<span class="bad">&#9660; down ${-mv} this year</span>` : '')
        : r.stance && stanceWord[r.stance] ? `<span class="muted">${stanceWord[r.stance]}</span>` : '';
      return `<tr class="${r.you ? 'lt-you' : ''}"><td class="num">${r.rank}</td><td>${r.you ? `<b>${F.esc(shortName(r.name))} (you)</b>` : F.esc(r.short)}${note ? `<br><span class="small">${note}</span>` : ''}</td><td class="num">${F.pct(r.share)}</td>
        <td class="num ${r.cr != null && r.cr >= 1 ? 'bad' : ''}">${r.cr == null ? '-' : F.pct(r.cr)}</td></tr>`;
    }).join('');
    return `<section class="card league-card" aria-label="Johor league table"><div class="card-head"><h2>Johor league table</h2><span class="muted small">by premium, last 12 months</span></div>
      <div class="table-scroll"><table class="table compact"><thead><tr><th class="num">#</th><th>Insurer</th><th class="num">Share</th><th class="num"><abbr title="Combined ratio, last full year">CR</abbr></th></tr></thead><tbody>${body}</tbody></table></div>
      <p class="muted small">Rivals change their prices too: when they cut prices you win a few fewer new customers.${struggling ? ` ${F.esc(struggling)} is losing money and may sell its customers.` : ''}</p></section>`;
  }

  IT.ui.screens.dashboard = {
    title: 'Dashboard',
    subtitle: app => F.esc(app.state.meta.companyName) + ' at the start of ' + F.month(app.state.t),
    render(app) {
      const st = app.state, H = st.history.months, last = H[H.length - 1], prev = H[H.length - 2];
      const Q = st.history.quarters, q = Q[Q.length - 1], pq = Q[Q.length - 2];
      const cap = IT.reserves.capital(st), sol = IT.reserves.solvencyRatio(st);
      const recent = H.slice(-12);
      const lt = lights(st);
      const lightOf = name => lt.find(l => l.name === name);
      const a = advice(st);

      const hero = (label, value, sub, d, sparkVals, opts) => {
        opts = opts || {};
        return `<div class="card hero-card ${opts.cls || ''}">
          <div class="kpi-label">${opts.light ? `<span class="light ${opts.light}" aria-hidden="true"></span>` : ''}${label}${opts.help ? ` <span class="help" title="${F.esc(opts.help)}">?</span>` : ''}</div>
          <div class="kpi-value ${opts.placeholder ? 'placeholder' : ''}">${value}</div>
          <div class="kpi-sub">${d || ''} <span class="muted">${sub || ''}</span></div>
          ${sparkVals ? IT.charts.spark(sparkVals) : ''}</div>`;
      };
      const coverLight = lightOf('Reserves covered by cash').level;
      const lrCls = q ? (q.lr > 0.8 ? 'bad' : q.lr < 0.68 ? 'good' : '') : '';
      const heroes = [
        hero('Cash', F.rm(st.cash), prev ? 'vs last month' : 'money in the bank', prev ? delta(st.cash, prev.cash) : '', recent.map(r => r.cash)),
        hero('Reserves', F.rm(st.finance.reserves), 'promised to claimants', '', recent.map(r => r.reserves), { light: coverLight, help: IT.learn.GLOSSARY.reserves.analogy }),
        hero('Premiums in', last ? F.rm(last.premium) : 'After month 1', last ? 'last month' : '', prev ? delta(last.premium, prev.premium) : '', recent.map(r => r.premium), { placeholder: !last }),
        hero('Claims out', last ? F.rm(last.paidNet) : 'After month 1', last ? 'paid last month' : '', prev ? delta(last.paidNet, prev.paidNet, true) : '', recent.map(r => r.paidNet), { placeholder: !last }),
        hero('Loss ratio', q ? F.pct(q.lr) : 'After March', q ? 'last quarter' : 'first quarterly report', pq ? delta(q.lr, pq.lr, true) : '', Q.slice(-8).map(x => x.lr), { cls: lrCls, help: IT.learn.GLOSSARY.lossRatio.analogy, placeholder: !q })
      ].join('');

      const strip = lt.map(l => `<li class="pill-light ${l.level}" title="${F.esc(l.text)}"><span class="light ${l.level}" aria-hidden="true"></span><span><b>${l.name}</b><span class="small muted">${F.esc(l.text)}</span></span></li>`).join('');

      const chart = IT.charts.lineChart({
        title: 'Premium and claims, last 24 months', width: 680, height: 230,
        labels: H.slice(-24).map(r => F.month(r.t).slice(0, 3)),
        series: [
          { name: 'Premium in', values: H.slice(-24).map(r => r.premium), color: 'var(--c1)' },
          { name: 'Claims cost', values: H.slice(-24).map(r => r.incurred), color: 'var(--c2)' },
          { name: 'Running costs', values: H.slice(-24).map(r => r.expenses), color: 'var(--c3)', dash: '4 3' }
        ],
        yFormat: v => F.rmAxis(v)
      });

      const health = `<dl class="health">
          <div><dt>Capital <span class="help" title="${F.esc(IT.learn.GLOSSARY.capital.analogy)}">?</span></dt><dd class="${cap < 0 ? 'bad' : ''}">${F.rm(cap)}</dd></div>
          <div><dt>Combined ratio (last quarter)</dt><dd class="${q ? (q.cr < 1 ? 'good' : 'bad') : ''}">${q ? F.pct(q.cr) : '-'}</dd></div>
          <div><dt>Customers</dt><dd>${F.num(P.totalPolicies(st))} <small class="muted">${last ? F.signed(last.joined - last.left) + ' last month' : ''}</small></dd></div>
          <div><dt>Satisfaction</dt><dd>${Math.round(st.satisfaction)}<small class="muted">/100</small></dd></div>
        </dl>
        <div class="kpi-label">Solvency ratio <b>${F.pct(sol)}</b> <span class="help" title="${F.esc(IT.learn.GLOSSARY.solvency.analogy)}">?</span></div>${gauge(sol)}`;

      // products: actual loss ratio over the last 12 months; grouped by family once there are many
      const lr12 = k => { let pr = 0, cl = 0; st.products[k].segments.forEach(sg => { pr += sg.hist.prem.reduce((a, b) => a + b, 0); cl += sg.hist.claims.reduce((a, b) => a + b, 0); }); return pr > 0 ? cl / pr : null; };
      const totPrem = last && last.byProduct ? Object.values(last.byProduct).reduce((a, b) => a + b.premium, 0) : 0;
      const prodRow = k => {
        const p = P.get(k), b = last && last.byProduct && last.byProduct[k], lr = lr12(k);
        const small = b && totPrem > 0 && b.premium / totPrem < 0.03;   // too few claims for the ratio to mean much
        const cls = lr == null ? '' : small ? 'muted' : lr > 0.8 ? 'bad' : lr <= 0.72 ? 'good' : 'warn';
        const word = lr == null ? '' : small ? 'small, jumpy' : lr > 0.8 ? 'losing money' : lr <= 0.72 ? 'healthy' : 'thin';
        return `<tr><td>${F.esc(p.short)}</td><td class="num">${F.num(P.productPolicies(st, k))}</td><td class="num">${b ? F.rm(b.premium) : '-'}</td><td class="num">${b ? F.num(b.count) : '-'}</td>
          <td class="num"><span class="lr-pill ${cls}">${lr == null ? '-' : F.pct(lr)}</span> <span class="muted small">${word}</span></td></tr>`;
      };
      const keys = P.activeKeys(st), FAM = IT.ui.FAMILY || {}, FAMN = IT.ui.FAMILY_NAME || {};
      // Over 12 products: one line per family (totals), with a button to show every product
      const dv = app.view.dashboard || (app.view.dashboard = {});
      const byFamily = keys.length > 12 && !dv.allProducts;
      const famRow = (f, ks) => {
        let pr = 0, cl = 0, prem = 0, cnt = 0, pol = 0;
        ks.forEach(k => { st.products[k].segments.forEach(sg => { pr += sg.hist.prem.reduce((a, b) => a + b, 0); cl += sg.hist.claims.reduce((a, b) => a + b, 0); });
          const b = last && last.byProduct && last.byProduct[k]; if (b) { prem += b.premium; cnt += b.count; } pol += P.productPolicies(st, k); });
        const lr = pr > 0 ? cl / pr : null;
        const cls = lr == null ? '' : lr > 0.8 ? 'bad' : lr <= 0.72 ? 'good' : 'warn';
        const word = lr == null ? '' : lr > 0.8 ? 'losing money' : lr <= 0.72 ? 'healthy' : 'thin';
        return `<tr><td>${F.esc(FAMN[f])} <span class="muted small">(${ks.length} product${ks.length > 1 ? 's' : ''})</span></td><td class="num">${F.num(pol)}</td><td class="num">${F.rm(prem)}</td><td class="num">${F.num(cnt)}</td>
          <td class="num"><span class="lr-pill ${cls}">${lr == null ? '-' : F.pct(lr)}</span> <span class="muted small">${word}</span></td></tr>`;
      };
      const prodRows = keys.length < 6 ? keys.map(prodRow).join('')
        : Object.keys(FAMN).map(f => { const ks = keys.filter(k => FAM[k] === f); if (!ks.length) return '';
            return byFamily ? famRow(f, ks) : `<tr class="group-row"><th colspan="5">${F.esc(FAMN[f])}</th></tr>` + ks.map(prodRow).join(''); }).join('');
      const prodToggle = keys.length > 12 ? `<button class="btn small" data-action="dash-products" aria-pressed="${!byFamily}">${byFamily ? `Show all ${keys.length} products` : 'Show families only'}</button>` : '';
      const active = st.events.active.map(e => `<li><span class="chip warn">active</span> <b>${F.esc(IT.events.def(e.id).name)}</b> <span class="muted small">until ${F.month(e.end)}</span></li>`).join('');
      const effects = IT.dilemmas.activeEffects(st);
      const nextProd = P.list().slice().sort((a, b) => a.level - b.level).find(p => !P.isUnlocked(st, p.key));
      const goal = nextProd ? `<p>Next product: <b>${F.esc(nextProd.name)}</b></p>
          <ul class="checklist">
            <li class="${st.level >= nextProd.level ? 'done' : ''}">Reach level ${nextProd.level} <span class="muted small">(${F.num(st.cp)} / ${F.num(IT.CONFIG.levelThresholds[nextProd.level - 1])} CP)</span></li>
            <li class="${cap - nextProd.licenceFee >= nextProd.minCapital ? 'done' : ''}">Capital ${F.rm(nextProd.minCapital)} after the ${F.rm(nextProd.licenceFee)} fee</li>
          </ul>` : '<p>All products licensed. Keep the company healthy.</p>';
      const pm = IT.districts.permits(st), nxp = IT.districts.nextPermitLevel(st), openN = IT.districts.openKeys(st).length;
      const distGoal = pm.free > 0 ? `<p class="dist-goal"><b>${pm.free} district permit${pm.free > 1 ? 's' : ''} to use.</b> You trade in ${openN} of 10 districts. <button class="btn small" data-action="go" data-screen="map">Choose on the map</button></p>`
        : openN < 10 && nxp ? `<p class="muted small">Districts: you trade in ${openN} of 10. Next district permit at level ${nxp}.</p>` : '';

      return `<section class="status-banner ${a.level}" role="status"><div><b>${a.title}</b><p>${a.text}</p></div>${a.btn ? `<button class="btn ${a.level === 'danger' ? 'primary' : ''}" data-action="go" data-screen="${a.btn[0]}">${a.btn[1]}</button>` : ''}</section>
        ${firstSteps(app)}
        <section class="hero-grid" aria-label="The five numbers that matter most">${heroes}</section>
        <section class="card light-strip-card" aria-label="Warning lights"><ul class="light-strip">${strip}</ul></section>
        <div class="grid-3 lively">${officeCard(st)}${boardCard(st)}${leagueCard(st)}</div>
        <div class="grid-2 wide-left">
          <section class="card"><h2>Premium vs claims</h2>${chart}</section>
          <section class="card"><h2>Company health</h2>${health}</section>
        </div>
        <div class="grid-2 wide-left">
          <section class="card"><div class="card-head"><h2>Products</h2>${prodToggle}</div><table class="table compact"><thead><tr><th>${byFamily ? 'Product family' : 'Product'}</th><th class="num">Customers</th><th class="num">Premium/mo</th><th class="num">Claims/mo</th><th class="num">Loss ratio, 12 months <span class="help" title="${F.esc(IT.learn.GLOSSARY.lossRatio ? IT.learn.GLOSSARY.lossRatio.analogy : 'Claims as a share of premium')}">?</span></th></tr></thead><tbody>${prodRows}</tbody></table></section>
          <div class="stack">
          <section class="card"><h2>Next goal</h2>${goal}${distGoal}</section>
          ${nextRewards(st)}
          ${investCard(st)}
          ${takafulCard(st)}
          <section class="card"><h2>Events and news</h2>${active ? '<ul class="plain">' + active + '</ul>' : '<p class="muted">No active shocks.</p>'}
            ${effects.length ? `<h3 class="small-h">Decisions in effect</h3><ul class="plain effects">${effects.map(e => `<li><span class="chip ${e.good ? 'good' : 'warn'}">${F.esc(e.text)}</span> <span class="muted small">${e.until < 0 ? 'permanent' : 'until ' + F.month(e.until - 1)}</span></li>`).join('')}</ul>` : ''}
            ${(() => { const hs = IT.ui.stories.highlights(st, 2, 1); return hs.length ? `<h3 class="small-h">From the claims desk</h3><ul class="plain small stories-mini">${hs.map(h => `<li>${F.esc(h.text)}. <span class="muted">${F.esc(h.outcome)}</span></li>`).join('')}</ul><button class="btn small" data-action="go" data-screen="map">Open the map</button>` : ''; })()}
            <ul class="plain small news-list">${st.news.slice(-4).reverse().map(n => `<li><span class="muted">${F.month(n.t)}</span> ${F.esc(n.text)}</li>`).join('')}</ul></section>
          </div>
        </div>`;
    },
    actions: {
      'dash-products'(app) { const dv = app.view.dashboard || (app.view.dashboard = {}); dv.allProducts = !dv.allProducts; app.render(); }
    }
  };
})(globalThis.IT = globalThis.IT || {});
