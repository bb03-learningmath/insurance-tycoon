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
      text: m.length ? 'Combined ratio ' + F.cr(cr) + (cr < 1 ? ': making money on insurance.' : ': paying out more than you take in.') : 'No results yet.' });
    const last = st.history.months[st.history.months.length - 1];
    const backlog = last ? last.backlog : 0;
    out.push({ name: 'Claims desk', level: backlog === 0 ? 'ok' : backlog < (last.capacity || 1) * 0.5 ? 'amber' : 'red',
      text: backlog ? F.num(backlog) + (backlog === 1 ? ' claim' : ' claims') + '\' worth of work over what the team can handle: payments will be slower.' + (st.ops && !st.ops.auto ? ' See Operations.' : '') : 'Keeping up with new claims.' });
    out.push({ name: 'Customer satisfaction', level: st.satisfaction >= 70 ? 'ok' : st.satisfaction >= 55 ? 'amber' : 'red',
      text: Math.floor(st.satisfaction) + '/100. ' + (st.satisfaction >= 70 ? 'Customers are happy with claims service.' : 'Slow claim payments push customers away.') });
    return out;
  }

  // an ordinary month's claims, to tell a one-off from a trend
  const H12 = st => { const l = st.history.months.slice(-15, -3).map(r => r.incurred).sort((a, b) => a - b); return l.length >= 6 ? l[l.length >> 1] : Infinity; };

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
    const fix = worst && worst.lr > 0.75 ? ` The worst group is <b>${F.esc(worst.prod)}: ${F.esc(worst.name)}</b> (loss ratio ${F.pct(worst.lr)} over 12 months).` : '';
    if (st.flags.gameOver) return { level: 'danger', title: 'Game over', text: F.esc(st.flags.gameOverReason), btn: ['saves', 'Load a save'] };
    if (cap < 0) return { level: 'danger', title: 'Capital is below zero', text: 'You owe claimants more than you hold. If capital is still negative at a quarter-end ' + (st.flags.negCapitalQuarters ? 'again, your licence is revoked.' : 'twice in a row, your licence is revoked.') + ' Raise prices and stop chasing growth.' + fix, btn: ['pricing', 'Open Pricing desk'] };
    if (lvl === 'breach' || lvl === 'red') return { level: 'danger', title: 'Solvency ' + F.pct(sol) + ': the regulator is watching', text: 'Your capital cushion is too thin. Rebuild it with profitable prices; avoid new licences until it recovers.' + fix, btn: ['pricing', 'Open Pricing desk'] };
    const ow = st.oversight && st.oversight.warnings.length ? st.oversight.warnings.slice().sort((a, b) => a.deadline - b.deadline)[0] : null;
    if (ow) return { level: 'watch', title: 'Regulator warning: ' + F.esc(IT.oversight.KIND[ow.kind]), text: 'Fix it by <b>' + F.esc(IT.reports.monthLabel(ow.deadline)) + '</b> or pay a fine of about ' + F.rm(IT.oversight.fine(st)) + '.' + (st.oversight.warnings.length > 1 ? ' You have ' + st.oversight.warnings.length + ' open warnings.' : ''), btn: ['oversight', 'Open Audit & regulator'] };
    const lm = st.history.months[st.history.months.length - 1];
    if (lm && lm.salesFactor != null && lm.salesFactor < 0.95) return { level: 'watch', title: 'Customers turned away', text: 'Your underwriters and sales team could serve only ' + F.pct(lm.salesFactor) + ' of the customers who wanted to buy last month. The rest went to other insurers.' + (st.ops && st.ops.auto ? ' Auto-staff is hiring; new people start next month.' : ' Hire more on the Operations screen.'), btn: ['ops', 'Open Operations'] };
    if (m.length && cr > 1.05) return { level: 'watch', title: 'Losing money on insurance', text: 'Over the last 3 months you paid out ' + F.cr(cr) + ' of premium in claims and costs.' + (st.events.active.length || m.some(r => r.incurred > 1.6 * H12(st)) ? ' A few big claims did much of this: do not raise prices for one bad month.' : '') + fix, btn: ['pricing', 'Review prices'] };
    if (lvl === 'amber') return { level: 'watch', title: 'Solvency ' + F.pct(sol) + ': below the comfort level', text: 'Above 150% the regulator leaves you alone. Keep prices profitable and consider reinsurance.', btn: ['reports', 'See the trend'] };
    // stuck: allowed a new product by level, but capital has shrunk over 3 years so the licence stays out of reach
    const H = st.history.months, past = H.length >= 36 ? H[H.length - 36] : null;
    const nextP = P.list().find(p => !P.isUnlocked(st, p.key));
    if (past && nextP && st.level >= nextP.level && cap - IT.progression.licenceFee(st, nextP) < nextP.minCapital && cap <= past.capital * 0.9)
      return { level: 'watch', title: 'Capital has shrunk over 3 years', text: 'Capital was ' + F.rm(past.capital) + ' three years ago and is ' + F.rm(cap) + ' now, so the ' + F.esc(nextP.short) +
        ' licence (needs ' + F.rm(nextP.minCapital) + ' after the fee) stays out of reach. Pricing at the market rate only breaks even for a small company, because it carries the same basic rent and staff on less premium. Aim for a combined ratio of about 90% for a few years: profit is what builds capital.' + fix, btn: ['reports', 'See the trend'] };
    const avail = P.list().find(p => !P.isUnlocked(st, p.key) && IT.progression.canUnlock(st, p.key).ok);
    if (avail) return { level: 'info', title: 'Licence available: ' + F.esc(avail.name), text: 'You meet the level and capital rules. Fee ' + F.rm(IT.progression.licenceFee(st, avail)) + '.', btn: ['licences', 'Open Licences'] };
    if (!st.history.months.length) return { level: 'info', title: 'Your first month', text: 'You start with 3,000 private car customers and ' + F.rm(st.cash) + '. Check your prices, then press <b>Next month</b>.', btn: ['pricing', 'Open Pricing desk'] };
    if (m.length < 3) return { level: 'info', title: 'Too early to judge', text: 'After ' + m.length + ' month' + (m.length > 1 ? 's' : '') + ' the numbers swing a lot: one big claim can move them by 10 points. Judge your prices on the first quarterly report at the end of March.', btn: ['claims', 'See your claims'] };
    if (cr > 0.97) return { level: 'info', title: 'Roughly breaking even', text: 'Combined ratio ' + F.cr(cr) + ' over the last 3 months: claims and costs use up almost all the premium. A small price rise on the worst groups would put you in profit.' + fix, btn: ['pricing', 'Review prices'] };
    return { level: 'good', title: 'Healthy', text: 'Combined ratio ' + F.cr(cr) + ' over the last 3 months, solvency ' + F.pct(sol) + '. Keep claims paid on time and grow steadily.' };
  }

  IT.ui.dashAdvice = advice;

  // "To do now" (iteration 43): everything that waits for you, most urgent first, in one strip
  const ICON = {
    alarm: '<path d="M16 3 L30 28 H2 Z" fill="#ff7a66"/><path d="M16 11 V19 M16 23.5 V24" stroke-width="3.4"/>',
    watch: '<path d="M16 3 L30 28 H2 Z" fill="#ffd23f"/><path d="M16 11 V19 M16 23.5 V24" stroke-width="3.4"/>',
    info: '<circle cx="16" cy="16" r="13" fill="#9be1ff"/><path d="M16 14 V23 M16 9 V9.5" stroke-width="3.4"/>',
    good: '<circle cx="16" cy="16" r="13" fill="#5fd08a"/><path d="M9.5 16.5 L14.5 21.5 L23 11.5" stroke-width="3.2"/>',
    sign: '<rect x="5" y="3" width="20" height="26" rx="2" fill="#fff"/><path d="M9 9 H21 M9 14 H21 M9 23 Q12 18 14 23 T19 22"/><path d="M29 12 L22 23 L20.5 26" stroke="#e2231a" stroke-width="3"/>',
    gift: '<rect x="4" y="13" width="24" height="16" fill="#e2231a"/><rect x="2.5" y="8" width="27" height="6" fill="#ff7a66"/><path d="M16 8 V29" stroke="#ffd23f" stroke-width="4"/><path d="M16 8 C8 -1 4 7 16 8 C28 7 24 -1 16 8"/>',
    goals: '<circle cx="16" cy="16" r="13" fill="#fff"/><circle cx="16" cy="16" r="8.5" fill="#e2231a"/><circle cx="16" cy="16" r="3.8" fill="#fff"/>',
    map: '<path d="M3 7 L12 4 L20 7 L29 4 V25 L20 28 L12 25 L3 28 Z" fill="#7fdba2"/><path d="M12 4 V25 M20 7 V28"/>',
    licence: '<rect x="3" y="5" width="26" height="19" rx="2" fill="#ffe9a8"/><path d="M8 11 H20 M8 16 H16"/><circle cx="23" cy="20" r="5" fill="#e2231a"/>',
    letter: '<rect x="3" y="7" width="26" height="18" rx="2" fill="#fff"/><path d="M3 9 L16 18 L29 9"/>'
  };
  const icon = k => `<svg class="td-icon" viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="#161616" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  function todo(st, a) {
    const L = [], go = (screen, label) => `<button class="btn small" data-action="go" data-screen="${screen}">${label}</button>`;
    if (a.level !== 'danger') L.push({ k: a.level === 'watch' ? 'watch' : a.level === 'good' ? 'good' : /^Licence/.test(a.title) ? 'licence' : 'info', cls: 'status-banner ' + a.level, title: a.title, text: a.text, btn: a.btn ? go(a.btn[0], a.btn[1]) : '' });
    if (!st.flags.gameOver) {
      const sig = IT.signoff.view(st), W = IT.ladder.waiting(st).length, pm = IT.districts.permits(st).free, letters = st.inbox.filter(m => !m.read && m.kind === 'letter').length;
      if (sig) L.push({ k: 'sign', title: 'A claim to sign', text: F.rm(sig.ask) + ' is waiting on your desk.', btn: '<button class="btn small" data-action="open-signoff">Decide</button>' });
      if (IT.board.canChoose(st)) L.push({ k: 'goals', title: 'Goals for the year', text: 'Swap or harden them before you play January.', btn: '<button class="btn small" data-action="open-goals">Choose goals</button>' });
      if (W) L.push({ k: 'gift', title: W === 1 ? 'A reward to pick' : W + ' rewards to pick', text: 'Pick one of three.', btn: '<button class="btn small" data-action="next-pick">Choose</button>' });
      if (pm > 0) L.push({ k: 'map', title: pm === 1 ? 'A district permit' : pm + ' district permits', text: 'Open an office in a new part of Johor.', btn: go('map', 'Choose on the map') });
      if (letters) L.push({ k: 'letter', title: letters === 1 ? 'A letter from the regulator' : letters + ' letters from the regulator', text: 'Not read yet.', btn: go('inbox', 'Open Inbox') });
    }
    if (!L.length) return '';
    if (a.level === 'good') L.push(L.shift());   // "all is well" comes after what waits for you
    const wide = L.length === 1 || a.level === 'watch';
    return `<section class="todo" aria-label="To do now"><h2>${L.length === 1 && a.level === 'good' ? 'How things stand' : 'To do now'}</h2><ul>${L.map((x, i) => `<li class="td ${x.cls || ''} ${!i && wide ? 'first' : ''}">${icon(x.k)}<div><b>${x.title}</b><p>${x.text}</p></div>${x.btn}</li>`).join('')}</ul></section>`;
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

  // a ratio moves in points: from 41% to 57% is "up 16 points", not "up 38%"
  function deltaPts(now, prev) {
    if (prev == null || now == null) return '';
    const d = Math.round(now * 100) - Math.round(prev * 100);
    if (!d) return '<span class="delta flat">no change</span>';
    return `<span class="delta ${d < 0 ? 'good' : 'bad'}">${d > 0 ? '&#9650;' : '&#9660;'} ${Math.abs(d)} point${Math.abs(d) > 1 ? 's' : ''}</span>`;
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
      <p>Style: <b>${F.esc(s.name)}</b> &middot; ${st.t % 12 || !st.history.months.length ? 'this year so far' : 'last year'}: <b class="${y.income >= 0 ? 'good' : 'bad'}">${F.rm(y.income)}</b> (${F.pct(y.ret, 1)})</p>
      <p class="muted small">${charge > 0 ? `Needs ${F.rm(charge)} more capital than Safe would.` : 'Safe: no extra capital needed.'} Investment income is not part of the combined ratio.</p></section>`;
  }

  // Takaful: the fund in one line (iteration 26)
  function takafulCard(st) {
    if (!IT.takaful || !IT.takaful.active(st)) return '';
    const t = IT.takaful.ensure(st), cfg = IT.CONFIG.takaful;
    const spare = t.fund - t.reserves - cfg.cushion * IT.takaful.contrib12(st);
    return `<section class="card takaful-card" aria-label="Takaful fund"><div class="card-head"><h2>Takaful fund</h2><button class="btn small" data-action="go" data-screen="takaful">Open</button></div>
      <p>In the fund: <b>${F.rm(t.fund)}</b>, owes claimants ${F.rm(t.reserves)}.</p>
      <p class="small">${t.qard > 0 ? `<span class="chip bad">Qard</span> The fund owes you ${F.rm(t.qard)}.` : spare > 0 ? `<span class="chip good">Surplus</span> About ${F.rm(spare)} to share in December.` : (t.log.length && t.log[t.log.length - 1].refund > 0 && Math.floor(st.t / 12) - t.log[t.log.length - 1].year === 1) ? '<span class="chip good">Shared in December</span> The fund keeps its cushion and builds this year\'s surplus.' : '<span class="chip">No surplus yet</span> The fund is building its cushion.'}</p>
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

  // ---- iteration 24: the board's goals and the league table (the office is now js/ui/street.js) ----
  const STATUS = { on: ['good', 'On track'], close: ['warn', 'Close'], behind: ['bad', 'Behind'], todo: ['info', 'To do'] };
  function boardCard(st) {
    const goals = IT.board.view(st);
    const left = 12 - (st.t % 12);
    const year = IT.reports.yearLabel(st.t);
    if (!goals.length) return `<section class="card board-card" aria-label="Board goals"><div class="card-head"><h2>Board goals</h2></div>
      <p class="muted">The board sets its goals for the year in January. Each goal met earns Company Points; meet them all and the year grade goes up one step.</p></section>`;
    return `<section class="card board-card" aria-label="Board goals for ${year}"><div class="card-head"><h2>Board goals for ${year}</h2><span class="muted small">${left} month${left > 1 ? 's' : ''} left</span></div>
      <ul class="plain bg-list">${goals.map(g => `<li><div class="bg-row"><span class="chip ${STATUS[g.status][0]}">${STATUS[g.status][1]}</span> <b>${F.esc(g.text)}</b></div>
        <div class="bg-bar" aria-hidden="true"><span class="${STATUS[g.status][0]}" style="width:${Math.round(g.frac * 100)}%"></span></div>
        <div class="muted small">${F.esc(g.now)}${g.k === 'cr' && g.now.startsWith('So far') ? ' this year' : ''} &middot; ${g.hard ? '<b>Harder:</b> ' : ''}+${g.cp} points if met</div>${IT.ui.reach.fix(g)}</li>`).join('')}</ul>
      <p class="muted small">Meet all ${goals.length} and the year grade goes up one step. The board gives its verdict in December.</p>${IT.board.canChoose(st) ? '<button class="btn small" data-action="open-goals">Change this year\'s goals</button>' : ''}</section>`;
  }

  function leagueCard(st) {
    if (!st.rivals) return '';
    const rows = IT.rivals.league(st), start = st.rivals.yourRankStart;
    const struggling = IT.rivals.struggling(st);
    const stanceWord = { cheap: 'cutting prices', dear: 'raising prices' };
    const shortName = n => n.replace(/\s+(Insurance|Insurans|General|Assurance|Takaful)?\s*(Berhad|Bhd\.?)$/i, '').split(' ').slice(0, 2).join(' ');
    const top = Math.max(...rows.map(r => r.share), 0.01), CAR = ['#e2231a', '#2e9b6a', '#d9822b', '#7a4fb0', '#00796b'];
    const body = rows.map((r, i) => {
      const mv = r.you && start ? start - r.rank : 0;
      const note = r.you ? (mv > 0 ? `<span class="good">&#9650; up ${mv} this year</span>` : mv < 0 ? `<span class="bad">&#9660; down ${-mv} this year</span>` : '')
        : r.stance && stanceWord[r.stance] ? `<span class="muted">${stanceWord[r.stance]}</span>` : '';
      const car = `<svg viewBox="-38 -38 78 42" width="58" height="31" aria-hidden="true">${IT.ui.art.car(r.you ? '#ffd23f' : CAR[i % CAR.length])}</svg>`;
      return `<li class="lane ${r.you ? 'lt-you' : ''}"><span class="ln-rank">${r.rank}</span><div class="ln-name">${r.you ? `<b>${F.esc(shortName(r.name))} (you)</b>` : F.esc(r.short)}${note ? `<br><span class="small">${note}</span>` : ''}</div>
        <div class="ln-road"><span style="left:${(Math.max(0, r.share) / top * 100).toFixed(1)}%">${car}</span></div><b class="ln-share">${F.pct(r.share)}<small>of the market</small></b>
        <span class="ln-cr ${r.cr == null ? '' : r.cr >= 1 ? 'bad' : 'good'}">${r.cr == null ? '-' : F.cr(r.cr)}<small>combined ratio</small></span></li>`;
    }).join('');
    return `<section class="card league-card" aria-label="Johor league table"><div class="card-head"><h2>Johor league table</h2><span class="muted small">by premium, last 12 months</span></div>
      <ol class="lanes">${body}</ol>${IT.ui.goals.raceLine(st)}
      <p class="muted small">Rivals change their prices too: when they cut prices you win a few fewer new customers.${struggling ? ` ${F.esc(struggling)} is losing money and may sell its customers.` : ''}</p></section>`;
  }

  // Four tabs under the numbers; each says how things stand before you open it
  const TABS = [['goals', 'Goals'], ['rivals', 'Rivals'], ['money', 'Money'], ['products', 'Products and news']];
  const TAB_ICON = { goals: ICON.goals, rivals: '<path d="M6 4 V29" stroke-width="3"/><path d="M6 5 H27 L22 11 L27 17 H6 Z" fill="#ffd23f"/>', money: '<circle cx="16" cy="16" r="13" fill="#ffd23f"/><path d="M11 21 V11 H15 Q18 11 18 14 T15 17 H11 M15 17 L19 21"/>', products: '<path d="M16 3 L28 8 V16 C28 23 22 28 16 30 C10 28 4 23 4 16 V8 Z" fill="#9be1ff"/><path d="M10 16 L14.5 20.5 L22 12"/>' };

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
          <div class="kpi-label">${opts.light ? `<span class="light ${opts.light}" aria-hidden="true"></span>` : ''}${label}${opts.help ? ` ${IT.ui.help(opts.help, label.toLowerCase())}` : ''}</div>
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
        hero('Loss ratio', q ? F.pct(q.lr) : 'After March', q ? 'last quarter' : 'first quarterly report', pq ? deltaPts(q.lr, pq.lr) : '', Q.slice(-8).map(x => x.lr), { cls: lrCls, help: IT.learn.GLOSSARY.lossRatio.analogy, placeholder: !q })
      ].join('');

      const calm = lt.every(l => l.level === 'ok');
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
          <div><dt>Capital ${IT.ui.help(IT.learn.GLOSSARY.capital.analogy, 'capital')}</dt><dd class="${cap < 0 ? 'bad' : ''}">${F.rm(cap)}</dd></div>
          <div><dt>Combined ratio (last quarter)</dt><dd class="${q ? (q.cr < 1 ? 'good' : 'bad') : ''}">${q ? F.cr(q.cr) : '-'}</dd></div>
          <div><dt>Customers</dt><dd>${F.num(P.totalPolicies(st))} <small class="muted">${last ? F.signed(last.joined - last.left) + ' last month' : ''}</small></dd></div>
          <div><dt>Satisfaction</dt><dd>${Math.floor(st.satisfaction)}<small class="muted">/100</small></dd></div>
        </dl>
        <div class="kpi-label">Solvency ratio <b>${F.pct(sol)}</b> ${IT.ui.help(IT.learn.GLOSSARY.solvency.analogy, 'solvency')}</div>${gauge(sol)}`;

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
            <li class="${cap - IT.progression.licenceFee(st, nextProd) >= nextProd.minCapital ? 'done' : ''}">Capital ${F.rm(nextProd.minCapital)} after the ${F.rm(IT.progression.licenceFee(st, nextProd))} fee</li>
          </ul>` : '<p>All products licensed. Keep the company healthy.</p>';
      const pm = IT.districts.permits(st), nxp = IT.districts.nextPermitLevel(st), openN = IT.districts.openKeys(st).length;
      const distGoal = pm.free > 0 ? `<p class="dist-goal"><b>${pm.free} district permit${pm.free > 1 ? 's' : ''} to use.</b> You trade in ${openN} of 10 districts. <button class="btn small" data-action="go" data-screen="map">Choose on the map</button></p>`
        : openN < 10 && nxp ? `<p class="muted small">Districts: you trade in ${openN} of 10. Next district permit at level ${nxp}.</p>` : '';

      const danger = a.level === 'danger' ? `<section class="status-banner danger" role="status"><div><b>${a.title}</b><p>${a.text}</p></div>${a.btn ? `<button class="btn primary" data-action="go" data-screen="${a.btn[0]}">${a.btn[1]}</button>` : ''}</section>` : '';
      const tab = TABS.some(x => x[0] === dv.tab) ? dv.tab : 'goals';
      const gs = IT.board.view(st), good = gs.filter(g => g.status === 'on').length, me = st.rivals ? IT.rivals.league(st).find(r => r.you) : null;
      const says = { goals: gs.length ? `${good} of ${gs.length} on track` : 'set in January', rivals: me ? `you are number ${me.rank}` : '', money: q ? `combined ratio ${F.cr(q.cr)} last quarter` : 'no report yet', products: `${F.n(keys.length, 'product')}${st.events.active.length ? ', ' + F.n(st.events.active.length, 'shock') : ''}` };
      const panel = (id, html) => `<div class="dash-panel" id="dash-${id}" role="tabpanel" aria-labelledby="dtab-${id}" ${id === tab ? '' : 'hidden'}>${html}</div>`;
      const productCard = `<section class="card"><div class="card-head"><h2>Products</h2>${prodToggle}</div><table class="table compact"><thead><tr><th>${byFamily ? 'Product family' : 'Product'}</th><th class="num">Customers</th><th class="num">Premium/mo</th><th class="num">Claims/mo</th><th class="num">Loss ratio, 12 months ${IT.ui.help(IT.learn.GLOSSARY.lossRatio.analogy, 'the loss ratio')}</th></tr></thead><tbody>${prodRows}</tbody></table></section>`;
      const newsCard = `<section class="card"><h2>Events and news</h2>${active ? '<ul class="plain">' + active + '</ul>' : '<p class="muted">No active shocks.</p>'}
            ${effects.length ? `<h3 class="small-h">Decisions in effect</h3><ul class="plain effects">${effects.map(e => `<li><span class="chip ${e.good ? 'good' : 'warn'}">${F.esc(e.text)}</span> <span class="muted small">${e.until < 0 ? 'permanent' : 'until ' + F.month(e.until - 1)}</span></li>`).join('')}</ul>` : ''}
            ${(() => { const hs = IT.ui.stories.highlights(st, 2, 1); return hs.length ? `<h3 class="small-h">From the claims desk</h3><ul class="plain small stories-mini">${hs.map(h => `<li>${F.esc(h.text)}. <span class="muted">${F.esc(h.outcome)}</span></li>`).join('')}</ul><button class="btn small" data-action="go" data-screen="map">Open the map</button>` : ''; })()}
            <ul class="plain small news-list">${st.news.slice(-4).reverse().map(n => `<li><span class="muted">${F.month(n.t)}</span> ${F.esc(n.text)}</li>`).join('')}</ul></section>`;
      // the street comes first, unless the company is in danger; what changed, what waits for you, what is within reach, and four tabs
      return `${danger}${IT.ui.street.card(app)}${IT.ui.reach.changed(app)}${todo(st, a)}
        ${firstSteps(app)}${IT.ui.reach.card(st)}
        ${calm ? `<details class="card light-strip-card calm"><summary><span class="light ok" aria-hidden="true"></span> <b>All five warning lights are green</b> <span class="more-link">show</span></summary><ul class="light-strip">${strip}</ul></details>`
          : `<section class="card light-strip-card" aria-label="Warning lights"><ul class="light-strip">${strip}</ul></section>`}
        <div class="dash-tabs" role="tablist" aria-label="More about your company">${TABS.map(([id, name]) => `<button class="dash-tab ${id === tab ? 'active' : ''}" id="dtab-${id}" role="tab" aria-selected="${id === tab}" aria-controls="dash-${id}" data-action="dash-tab" data-tab="${id}"><svg viewBox="0 0 32 32" width="34" height="34" fill="none" stroke="#161616" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TAB_ICON[id]}</svg><span><b>${name}</b><small>${says[id]}</small></span></button>`).join('')}</div>
        ${panel('goals', `<div class="grid-2">${boardCard(st)}<div class="stack"><section class="card"><h2>Next goal</h2>${goal}${distGoal}</section>${nextRewards(st)}</div></div>`)}
        ${panel('rivals', leagueCard(st))}
        ${panel('money', `<section class="hero-grid" aria-label="The five numbers that matter most">${heroes}</section><div class="grid-2 wide-left"><section class="card"><h2>Premium vs claims</h2>${chart}</section><div class="stack"><section class="card"><h2>Company health</h2>${health}</section>${investCard(st)}${takafulCard(st)}</div></div>`)}
        ${panel('products', `<div class="grid-2 wide-left">${productCard}${newsCard}</div>`)}`;
    },
    actions: {
      'dash-tab'(app, el) { const dv = app.view.dashboard || (app.view.dashboard = {}); dv.tab = el.dataset.tab;
        document.querySelectorAll('.dash-tab').forEach(b => { const on = b === el; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
        document.querySelectorAll('.dash-panel').forEach(p => { p.hidden = p.id !== 'dash-' + dv.tab; }); },
      'dash-products'(app) { const dv = app.view.dashboard || (app.view.dashboard = {}); dv.allProducts = !dv.allProducts; app.render(); }
    }
  };
})(globalThis.IT = globalThis.IT || {});
