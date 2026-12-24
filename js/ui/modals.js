/* =====================================================================
   MODALS - pop-up reports: shock news, regulator letters, quarterly and
   year-end reports, level-ups, licence tips and game over.
   Each returns HTML; App.flush() shows them one after another.
   ===================================================================== */
(function (IT) {
  'use strict';

  // Luck (iteration 27): the market's mood, which products had a good or bad year, any claim cost jump
  function luckYearHTML(y) {
    const L = y.luck;
    if (!L) return '';
    const P = IT.products, name = k => F.esc(P.get(k).short);
    const bits = [`<b>${F.esc(IT.luck.MOODS[L.mood] || L.mood)}</b> at year end.`];
    // the biggest swings first, at most four of each, so the note stays short
    const list = (arr, sign) => {
      const top = arr.slice().sort((a, b) => Math.abs(b.f - 1) - Math.abs(a.f - 1));
      const shown = top.slice(0, 4).map(x => `${name(x.k)} ${sign}${Math.round(Math.abs(x.f - 1) * 100)}%`).join(', ');
      return shown + (top.length > 4 ? ` and ${top.length - 4} more` : '');
    };
    if (L.unlucky.length) bits.push(`Bad year (more claims than usual): ${list(L.unlucky, '+')}.`);
    if (L.lucky.length) bits.push(`Good year (fewer claims): ${list(L.lucky, '−')}.`);
    (L.jumps || []).forEach(j => { const g = IT.luck.groupOf(j.id); if (g) bits.push(`Claim costs jumped ${Math.round(j.pct * 100)}%: ${F.esc(g.why)}.`); });
    if (bits.length === 1 && L.mood === 'normal') return '';
    return `<div class="callout luck-year"><b>Luck this year:</b> ${bits.join(' ')} <span class="muted">Nobody can see this coming; next year's luck is new. Judge a price by several years, not one.</span></div>`;
  }
  const F = IT.fmt;
  // a newspaper front page: the ribbon, the comic and the headline
  function frontPage(s, when) {
    const good = s.tone === 'good';
    return `<div class="front ${good ? 'good' : 'bad'}"><div class="ribbon"><b>${good ? 'GOOD NEWS' : 'BREAKING NEWS'}</b><span>Johor &middot; ${F.esc(when)}</span></div>
      <img class="comic" src="${IT.ui.comics.url(s.art)}" alt="${F.esc(IT.ui.comics.alt(s.art))}" width="800" height="400">
      <div class="front-cap"><h2>${F.esc(s.title)}</h2>${s.sub ? `<p>${F.esc(s.sub)}</p>` : ''}</div></div>`;
  }
  // "While you were away": the front pages of the months the autopilot played
  function awayPage(st, from) {
    const clips = IT.ui.news.clippings(st, from).slice(0, 4);
    if (!clips.length) return '';
    return `<section class="away"><h3>While you were away</h3><div class="away-grid">${clips.map(n => { const a = IT.ui.news.artFor(n);
      return `<figure><img src="${IT.ui.comics.url(a)}" alt="${F.esc(IT.ui.comics.alt(a))}" width="200" height="100"><figcaption><span class="muted small">${F.month(n.t)}</span> ${F.esc(n.text)}</figcaption></figure>`; }).join('')}</div></section>`;
  }
  // one thing to do after a quarterly report: the same advice as the Dashboard's
  function nextStep(app, q) {
    if (q.to !== app.state.t - 1) return '';
    const a = IT.ui.dashAdvice(app.state);
    return `<div class="next-step ${a.level}"><div><b>What next? ${a.title}</b><p>${a.text}</p></div>${a.btn ? `<button class="btn" data-action="go" data-screen="${a.btn[0]}">${a.btn[1]}</button>` : ''}</div>`;
  }
  const closeBtn = (label, first) => `<div class="btn-row end"><button class="btn primary" data-action="close" ${first ? 'data-first="1"' : ''}>${label || 'Continue'}</button></div>`;

  // Ratio rows: value, a small bar with the 100% line, and one plain sentence
  function ratioRows(r, prev) {
    const names = { lr: 'Loss ratio', er: 'Expense ratio', cr: 'Combined ratio' };
    const sentence = (k, v) => k === 'lr' ? `RM ${Math.round(v * 100)} of every RM 100 of premium went to claims.`
      : k === 'er' ? `RM ${Math.round(v * 100)} of every RM 100 went on staff, rent, commission and reinsurance.`
      : v < 1 ? 'Under 100%: the insurance itself made a profit.' : 'Over 100%: claims and costs were more than the premium.';
    return '<table class="table compact ratios"><tbody>' + ['lr', 'er', 'cr'].map(k => {
      const v = r[k], cls = k === 'cr' ? (v < 1 ? 'good' : 'bad') : k === 'lr' && v > 0.8 ? 'bad' : '';
      const w = Math.min(100, v / 1.5 * 100), ref = 1 / 1.5 * 100;
      return `<tr><th>${names[k]}</th><td class="num ${cls}"><b>${F.pct(v, 1)}</b>${prev ? `<div class="small muted">was ${F.pct(prev[k], 1)}</div>` : ''}</td>
        <td class="ratio-bar-cell"><span class="ratio-bar"><i class="ratio-ref" style="left:${ref}%"></i><span class="${cls || 'neutral'}" style="width:${w}%"></span></span></td>
        <td class="muted small">${sentence(k, v)}</td></tr>`;
    }).join('') + '</tbody></table>';
  }

  function awardsList(awards, title) {
    if (!awards || !awards.length) return '';
    const total = awards.reduce((a, x) => a + x.cp, 0);
    return `<div class="awards-block"><div class="awards-title">${F.esc(title)} <b class="${total >= 0 ? 'good' : 'bad'}">${total >= 0 ? '+' : ''}${total} CP</b></div><ul class="awards">` +
      awards.map(a => `<li class="${a.cp < 0 ? 'bad' : 'good'}"><b>${a.cp > 0 ? '+' : ''}${a.cp}</b> ${F.esc(a.reason)}</li>`).join('') + '</ul></div>';
  }

  // Money between you and the takaful fund. A year keeps the fund's whole December record under the same name.
  const tkFlow = r => { const x = r && r.takaful; return !x ? 0 : typeof x === 'object' ? (x.opShare || 0) + (x.repaid || 0) - (x.lent || 0) : x; };
  // Profit and loss with an optional comparison column
  function pnl(r, prev, labels) {
    labels = labels || ['This period', 'Previous'];
    // Costs are shown as negative numbers. "Change" is the change in size of the amount;
    // green means it helped profit (more premium, smaller costs, bigger result).
    const row = (name, k, sign, cls) => {
      const v = r[k] * sign, pv = prev ? prev[k] * sign : null;
      const cost = sign < 0;
      const ch = prev && Math.abs(pv) > 0 ? (cost ? (Math.abs(v) - Math.abs(pv)) / Math.abs(pv) : (v - pv) / Math.abs(pv)) : null;
      const helped = prev ? v >= pv : null;
      return `<tr class="${cls || ''}"><th>${name}</th><td class="num ${k === 'uw' ? (v >= 0 ? 'good' : 'bad') : ''}">${F.rm(v)}</td>${prev ? `<td class="num muted">${F.rm(pv)}</td><td class="num small ${ch == null ? '' : helped ? 'good' : 'bad'}">${ch == null ? '' : (ch > 0 ? '+' : '') + F.pct(ch)}</td>` : ''}</tr>`;
    };
    return `<table class="table compact pnl"><thead><tr><th><span class="sr-only">Item</span></th><th class="num">${labels[0]}</th>${prev ? `<th class="num">${labels[1]}</th><th class="num">Change</th>` : ''}</tr></thead><tbody>
      ${row(r.tkFee ? 'Premium earned <span class="muted small">(incl. ' + F.rm(r.tkFee) + ' takaful fees)</span>' : 'Premium earned', 'premium', 1)}
      ${row('Claims cost <span class="muted small">(paid + change in reserves)</span>', 'incurred', -1)}
      ${row('Running costs <span class="muted small">(staff, rent, commission, handling, reinsurance)</span>', 'expenses', -1)}
      ${row('Underwriting result', 'uw', 1, 'total')}
      ${tkFlow(r) ? `<tr><th>Takaful fund <span class="muted small">(${tkFlow(r) > 0 ? 'your share of a surplus, qard repaid' : 'qard lent to the fund'})</span></th><td class="num ${tkFlow(r) >= 0 ? 'good' : 'bad'}">${F.rm(tkFlow(r))}</td>${prev ? '<td></td><td></td>' : ''}</tr>` : ''}
      ${r.oneOff ? `<tr><th>One-off costs <span class="muted small">(licences, decisions)</span></th><td class="num">-${F.rm(r.oneOff)}</td>${prev ? '<td></td><td></td>' : ''}</tr>` : ''}
    </tbody></table>`;
  }

  function tile(label, value, cls, sub) { return `<div class="kpi"><span>${label}</span><b class="${cls || ''}">${value}</b>${sub ? `<small>${sub}</small>` : ''}</div>`; }

  // Who brings each decision to the CEO (roles only; characters may come later)
  const ASKER = { flood_backlog: 'Claims manager', fleet_deal: 'Head of sales', workshop_fraud: 'Claims manager', viral_complaint: 'Customer service',
    agency_commission: 'Head of sales', radio_campaign: 'Marketing', regulator_review: 'Compliance officer', claims_system: 'IT manager', flood_relief: 'Office manager',
    pandemic_cover: 'Claims manager', coins_offer: 'Head of underwriting', partner_ask: 'Head of sales', buy_book: 'Finance director',
    shariah_shares: 'Shariah committee', shariah_late: 'Shariah committee', shariah_hibah: 'Shariah committee',
    insp_reserves: 'Compliance officer', insp_claims: 'Compliance officer', insp_pricing: 'Compliance officer' };

  // Which districts a flood reached, and how many of your customers live there
  function floodDistricts(st, hit) {
    const names = hit.map(k => IT.districts.get(k).name);
    let all = 0, wet = 0;
    IT.products.activeKeys(st).forEach(k => { const by = IT.districts.customersByDistrict(st, k); Object.keys(by).forEach(d => { all += by[d]; if (hit.includes(d)) wet += by[d]; }); });
    const share = all > 0 ? wet / all : 0;
    return `<p>The water reached <b>${F.esc(IT.events.listNames(names))}</b>. About <b>${F.pct(share)}</b> of your customers live there.${share < 0.5 && all > 0 ? ' Spreading across Johor is paying off: most of your customers are dry.' : ''}</p>`;
  }

  IT.ui.modals = {
    dilemma(app) {
      const v = IT.dilemmas.view(app.state);
      if (!v) return '';
      const p = v.who ? IT.people.find(v.who) : (IT.CONFIG.people || []).find(x => x.role === ASKER[v.id]);   // a person you know
      const who = p ? p.name + ', ' + p.role.toLowerCase() : ASKER[v.id] || 'Your team';
      return `<div class="dilemma-head"><img class="face" src="${p ? IT.ui.face(p.id, p.role, p.look) : IT.ui.face(who + v.id, who)}" alt="" width="64" height="64">
          <div><div class="kicker">Decision needed &middot; ${F.esc(who)}</div><h2>${F.esc(v.title)}</h2></div></div>
        ${/^(calm|office|class)$/.test(v.pic) ? IT.ui.art.meet(v.who, v.pic) : v.pic ? IT.ui.art.scene({ id: 7, p: 'car', cause: '', item: 0 }, 'wide', v.pic) : ''}
        <p class="lead">${F.esc(v.text)}</p>
        <div class="choices" role="group" aria-label="Your options">${v.choices.map(c => `<button class="choice" data-action="decide" data-i="${c.i}">
            <b>${F.esc(c.label)}</b><span>${F.esc(c.hint)}</span>
            <em class="${c.cost ? 'cost' : 'free'}">${c.cost ? 'Costs ' + F.rm(c.cost) : 'No cost'}${c.cost && app.state.cash > 0 ? ' &middot; ' + (c.cost / app.state.cash < 0.001 ? 'under 0.1%' : F.pct(c.cost / app.state.cash, 1)) + ' of cash' : ''}</em></button>`).join('')}</div>`;
    },

    // The month (or quarter) as a comic strip (iteration 35)
    month: (app, item) => IT.ui.month.strip(app, item),

    // A big claim that needs your signature (iteration 34)
    signoff(app) {
      const st = app.state, v = IT.signoff.view(st);
      if (!v) return '';
      const c = v.claim, tk = IT.takaful && IT.takaful.isTakaful(c.p), cash = st.cash;
      const who = IT.ui.stories.who(c), prod = IT.products.get(c.p);
      const ch = (id, label, hint, cost) => `<button class="choice" data-action="sign-claim" data-ch="${id}"><b>${label}</b><span>${hint}</span><em class="${cost ? 'cost' : 'free'}">${cost}</em></button>`;
      return `<div class="dilemma-head"><img class="face" src="${IT.ui.face(who, '')}" alt="" width="64" height="64">
          <div><div class="kicker">Needs your signature &middot; ${F.claimNo(c.id)} &middot; ${F.esc(prod.short)}</div><h2>${F.rm(v.ask)} claim on your desk</h2></div></div>
        ${IT.ui.art.scene(c, 'wide')}
        <p class="lead">${F.esc(IT.ui.stories.sentence(c))}.</p>
        ${c.rec ? `<p>Your reinsurer pays ${F.rm(c.rec)}; about <b>${F.rm(v.yours)}</b> is yours.</p>` : ''}${tk ? '<p>The takaful fund pays.</p>' : ''}<p><b>Aishah noticed:</b></p>
        <ul class="clues">${v.clues.map(k => `<li class="${k.good ? 'good' : 'bad'}"><span class="clue-mark" aria-hidden="true">${k.good ? '&#10003;' : '?'}</span><span><b>${k.good ? 'Looks fine' : 'Looks odd'}:</b> ${F.esc(k.text)}</span></li>`).join('')}</ul>
        <div class="choices" role="group" aria-label="Your options">
          ${ch('pay', 'Sign and pay now', 'Happy customer. If it is false, the money is gone.', 'Pays about ' + F.rm(v.yours))}
          ${ch('inv', 'Send an investigator', `Catches most false claims. Takes ${v.extra} months; honest people get annoyed.`, 'Fee ' + F.rm(v.fee) + (cash > 0 && v.fee / cash >= 0.001 ? ' &middot; ' + F.pct(v.fee / cash, 1) + ' of cash' : ''))}
          ${ch('offer', `Offer ${v.offerPct}% less`, `Half accept. The rest complain, and you pay in full.`, 'Offer about ' + F.rm(v.offer))}
        </div>
        <div class="btn-row end"><button class="btn ghost" data-action="close">Decide later</button></div>
        <p class="muted small">A clue is a hint, not proof. If you play on, Aishah decides.</p>`;
    },
    signed(app, item) {
      const r = item.row, c = IT.signoff.find(app.state, r.id);
      const T = { pay: ['Signed: pay it', 'The money goes out this month. The customer is relieved.'],
        inv: ['Investigator sent', 'You will hear what the investigator found when the claim closes.'],
        offer: r.ok ? ['Offer accepted', 'The customer takes the lower amount. You save about ' + F.rm(r.off || 0) + '.'] : ['Offer refused', 'The customer is angry and wants the full amount. The claim will take longer, and people hear about it.'] };
      return `<div class="kicker">${F.claimNo(r.id)}</div><h2>${T[r.ch][0]}</h2><p class="lead">${T[r.ch][1]}</p>
        <div class="btn-row end">${c ? `<button class="btn" data-action="claim-story" data-id="${r.id}">See the claim</button>` : ''}<button class="btn primary" data-action="close">Continue</button></div>`;
    },
    // One claim's story: who, what, where, and every step so far
    claim(app, item) {
      const st = app.state, c = IT.signoff.find(st, item.id);
      if (!c) return '';
      const prod = IT.products.get(c.p), S = IT.ui.stories, fam = IT.ui.famOf(c.p), who = S.who(c);
      const pend = st.signoff.pending && st.signoff.pending.id === c.id;
      return `<div class="dilemma-head"><img class="face" src="${IT.ui.face(who, '')}" alt="" width="64" height="64">
          <div><div class="kicker">${F.claimNo(c.id)} &middot; ${IT.ui.famIcon(fam, 18)} ${F.esc(prod.short)} &middot; ${F.esc(prod.items[c.item] || '')}</div><h2>${F.esc(who.charAt(0).toUpperCase() + who.slice(1))}</h2></div></div>
        ${IT.ui.art.scene(c, 'wide')}
        <p class="lead">${F.esc(S.sentence(c))}.</p>
        <ol class="claim-steps">${S.timeline(st, c).map(x => `<li class="k-${x.kind}"><span class="cs-when">${F.month(x.t)}</span><span>${F.esc(x.text)}</span></li>`).join('')}</ol>
        <div class="btn-row end">${pend ? '<button class="btn" data-action="open-signoff">Decide now</button>' : ''}<button class="btn primary" data-action="close">Close</button></div>`;
    },

    // Backup text: copied already, or shown to copy by hand
    backupText(app, item) {
      const kb = Math.max(1, Math.round(item.text.length / 1000));
      return `<div class="kicker">Backup</div><h2>${item.ok ? 'Copied!' : 'Copy this text'}</h2>
        <p>${item.ok ? 'Your whole game is on the clipboard. Paste it into a note or an email to yourself now, before you copy anything else.' : 'This page may not copy for you. Press "Select all", then copy it the usual way and paste it into a note or an email to yourself.'}</p>
        <label class="field">Backup text (${kb} thousand letters)<textarea class="backup-text" readonly rows="5" spellcheck="false">${F.esc(item.text)}</textarea></label>
        ${kb > 60 ? '<p class="muted small">This is long. Chat apps may cut it off, so use a note, an email or the backup file.</p>' : ''}
        <div class="btn-row end"><button class="btn" data-action="backup-select">Select all</button><button class="btn primary" data-action="close">Done</button></div>`;
    },
    backupPaste(app) {
      return `<div class="kicker">Backup</div><h2>Paste your backup text</h2>
        <p>Paste all of it. It starts with <b>${IT.ui.backup.TAG}</b></p>
        <label class="field">Backup text<textarea class="backup-text" id="backup-in" rows="5" spellcheck="false" autocomplete="off"></textarea></label>
        ${app.state ? '<p class="muted small">The game you are playing now is kept under Save &amp; load as "Before the last switch".</p>' : ''}
        <div class="btn-row end"><button class="btn" data-action="${app.state ? 'close' : 'new-game'}">Cancel</button><button class="btn primary" data-action="backup-load">Load this game</button></div>`;
    },

    career(app, item) {
      const c = item.c, st = app.state, name = st.meta.companyName;
      const endYear = c.startYear + c.years - 1;
      const head = c.customers > 30000 ? `${F.esc(name)} marks ${c.years} years as one of Johor's big insurers`
        : c.profit > 0 ? `${F.esc(name)} celebrates ${c.years} profitable years in Johor` : `${F.esc(name)} survives ${c.years} hard years`;
      const facts = [
        `Grew from 3,000 car policies to <b>${F.num(c.customers)}</b> customers across <b>${c.products}</b> product${c.products > 1 ? 's' : ''}.`,
        c.floods ? `Weathered <b>${c.floods}</b> flood${c.floods > 1 ? 's' : ''}${c.pandemic ? ' and a pandemic' : ''}.` : (c.pandemic ? 'Weathered a pandemic.' : `${c.years} years without a major flood: a lucky run.`),
        c.best ? `Best year: <b>${F.esc(c.best.label)}</b> (combined ratio ${F.pct(c.best.cr)}). Hardest: <b>${F.esc(c.worst.label)}</b> (${F.pct(c.worst.cr)}).` : '',
        `<b>${c.decisions}</b> big decisions taken along the way.`
      ];
      return `<div class="paper"><div class="paper-mast">The Johor Ledger<span>${F.esc(IT.fmt.month(st.t - 1))} &middot; fictional newspaper</span></div>
          <h2 class="paper-head">${head}</h2>
          <p class="paper-sub">${facts[0].replace(/<[^>]+>/g, '')} The company was founded in ${c.startYear}.</p></div>
        <div class="career-score"><div><div class="kicker">${c.years}-year career</div><div class="score">${F.num(c.score)}</div><div class="rank">${F.esc(c.rank)}</div></div>
          <table class="table compact"><tbody>
            <tr><th>Yearly grades <span class="muted small">${F.esc(c.grades)}</span></th><td class="num">${F.num(c.gradePts)}</td></tr>
            <tr><th>Level reached (${c.level})</th><td class="num">${F.num(c.levelPts)}</td></tr>
            <tr><th>Capital at the end (${F.rm(c.capital)})</th><td class="num">${F.num(c.capPts)}</td></tr>
            <tr class="total"><th>Career score</th><td class="num">${F.num(c.score)}</td></tr></tbody></table></div>
        <ul class="career-facts">${facts.filter(Boolean).map(f => `<li>${f}</li>`).join('')}</ul>
        <p class="muted small">Ranks: Legendary CEO 2,600+, Respected CEO 2,000+, Steady hand 1,400+. The scoring is a game design choice.</p>
        <div class="btn-row end"><button class="btn" data-action="new-game">Start a new company</button><button class="btn primary" data-action="close">Keep playing</button></div>`;
    },

    decision(app, item) {
      const r = item.res;
      return `<div class="kicker">Decision made</div><h2>${F.esc(r.label)}</h2>
        <p class="lead">${F.esc(r.result)}</p>
        ${r.who ? `<div class="after-face">${IT.ui.people.portrait(r.who, 56)}<div><b>${F.esc(IT.people.find(r.who).name)}</b><br>${IT.ui.people.hearts(r.trust)} <span class="muted">${IT.ui.people.mood(r.trust, r.who)}</span></div></div>` : ''}
        ${r.cost ? `<p class="muted">Paid ${F.rm(r.cost)}, shown as a one-off cost in this quarter's report.</p>` : ''}
        ${closeBtn()}`;
    },

    // Breaking news: a front page with a comic, then what it means for you
    event(app, item) {
      const d = item.def, st = app.state;
      const s = item.story || { tone: 'bad', art: IT.ui.comics.has(d.id) ? d.id : 'flood', title: d.name, sub: d.headline, map: true };
      const hit = Object.keys(d.effects).filter(k => IT.products.isUnlocked(st, k)).map(k => IT.products.get(k).short);
      return frontPage(s, F.month(item.ev.start)) + `<div class="means"><h3>What it means for you</h3>
        <p>${hit.length ? 'Expect more and bigger claims in: <b>' + hit.map(F.esc).join(', ') + '</b>' : 'None of your products are directly exposed.'}
        ${d.duration > 1 ? ' for about ' + d.duration + ' months.' : ' this month.'}</p>
        ${item.ev.hit ? floodDistricts(st, item.ev.hit) : ''}
        ${st.reinsurance !== 'none' ? '<p class="muted">Your reinsurance disaster cover will share large event losses.</p>' : ''}</div>
        <div class="btn-row end">${s.map ? '<button class="btn" data-action="news-map">See it on the map</button>' : ''}<button class="btn primary" data-action="close">Brace for claims</button></div>`;
    },

    // A double-check before a big, permanent spend (iteration 31). "Not now" has the focus, so Enter is safe.
    confirm(app, item) {
      const o = item.o;
      return `<div class="kicker">Please check</div><h2>${F.esc(o.title)}</h2>
        <ul class="confirm-list">${o.lines.map(l => `<li>${l}</li>`).join('')}</ul>
        ${o.warn ? `<p class="callout warn small">${o.warn}</p>` : ''}
        <div class="btn-row end"><button class="btn" data-action="close">Not now</button><button class="btn primary" data-action="confirm-yes">${F.esc(o.yes)}</button></div>`;
    },

    // Good news (and claim-cost jumps): the same front page, green for a win
    goodnews(app, item) {
      const s = item.story;
      return frontPage(s, F.month(s.t)) + `<div class="means"><h3>What it means for you</h3>${s.means || ''}</div>
        <div class="btn-row end"><button class="btn primary" data-action="close">${s.tone === 'good' ? 'Great!' : 'Noted'}</button></div>`;
    },

    letter(app, item) {
      const l = item.letter;
      return `<div class="letter ${l.level}"><div class="letterhead"><b>${F.esc(l.from)}</b><span>${F.month(l.t)}</span></div>
        <p>To: ${F.esc(l.to)}</p><h3>${F.esc(l.title)}</h3><p>${F.esc(l.body)}</p>
        <p class="sig">Yours faithfully,<br>Director, Insurance Supervision<br><span class="muted small">(A fictional regulator)</span></p></div>
        ${closeBtn('Acknowledge')}`;
    },

    quarter(app, item) {
      const q = item.q, Q = app.state.history.quarters;
      const prev = Q[Q.indexOf(q) - 1];
      if (!app.state.tipsSeen.lossRatio) app.tip('lossRatio');
      const sol = IT.reserves.solvencyLevel(q.solvency);
      return `<div class="report-head"><div><div class="kicker">Quarterly report</div><h2>${F.esc(q.label)}</h2></div></div>
        <div class="kpi-row">
          ${tile('Combined ratio', F.pct(q.cr, 1), q.cr < 1 ? 'good' : 'bad', prev ? 'was ' + F.pct(prev.cr, 1) : '')}
          ${tile('Underwriting result', F.rm(q.uw), q.uw >= 0 ? 'good' : 'bad', (prev ? 'was ' + F.rm(prev.uw) : '') + (q.invest ? ` · investments ${q.invest >= 0 ? '+' : ''}${F.rm(q.invest)}` : ''))}
          ${tile('Customers', F.num(q.policies), '', F.signed(q.policies - q.policiesStart) + ' this quarter')}
          ${tile('Solvency', `<span class="light ${sol}"></span>${F.pct(q.solvency)}`, '', prev ? 'was ' + F.pct(prev.solvency) : '')}
        </div>
        <section class="q-pic"><div class="q-mood">${IT.ui.hundred.mood(q.cr < 0.97 ? 'happy' : q.cr < 1.03 ? 'flat' : 'sad', q.cr < 0.97 ? 'good' : q.cr < 1.03 ? 'warn' : 'bad', 56)}</div>
          <div><div class="q-key"><b>Of every RM 100 customers paid:</b> ${IT.ui.hundred.key('running costs', 'yours')}</div>
          ${IT.ui.hundred.bar({ claims: q.lr, costs: q.er, costName: 'running costs', leftName: 'yours', last: prev ? prev.lr : null, lastName: 'Last quarter' })}</div></section>
        ${!prev ? IT.ui.how(`<p>The combined ratio is the one number to watch: below 100% the insurance itself made money. ${q.cr >= 1 ? 'Yours is above 100% this time. ' : ''}January to March is monsoon and Chinese New Year season, when car claims run about 20% above average. With only a few thousand customers, one big claim can move the ratio by 10 points, so judge prices over several quarters, not one.</p>`, 'Reading your first report') : ''}
        ${q === Q[Q.length - 1] && q.to === app.state.t - 1 ? IT.ui.rewards.because(app.state, 3, 2) : ''}
        ${nextStep(app, q)}
        <details class="all-figures"><summary>All the figures</summary>${ratioRows(q, prev)}
        ${pnl(q, prev, ['This quarter', 'Last quarter'])}${awardsList(q.awards, 'Company Points this quarter')}</details>
        ${closeBtn('Continue', true)}`;
    },

    year(app, item) {
      const y = item.y, q = item.q, g = y.grade, st = app.state, Y = st.history.years;
      const prev = Y[Y.indexOf(y) - 1];
      const yq = st.history.quarters.filter(x => x.from >= y.from && x.to <= y.to);
      const totP = Object.keys(y.byProduct).reduce((a, k) => a + y.byProduct[k].premium, 0) || 1;
      const prods = Object.keys(y.byProduct).map(k => ({ label: IT.products.get(k).short, value: y.byProduct[k].lr, note: F.rm(y.byProduct[k].premium) + (y.byProduct[k].premium / totP < 0.03 ? ' · small, jumpy' : ' premium') }))
        .sort((a, b) => b.value - a.value);
      const avail = IT.products.list().filter(p => p.level <= st.level && !IT.products.isUnlocked(st, p.key));
      const why = [];
      if (y.cr < 0.97) why.push('profitable underwriting'); else if (y.cr >= 1) why.push('an underwriting loss');
      if (y.solvency >= 2) why.push('a very strong capital cushion'); else if (y.solvency < 1.5) why.push('a thin capital cushion');
      if (y.growth > 0.05 && y.cr < 1) why.push('profitable growth');
      if (y.satisfaction >= 75) why.push('happy customers');
      const art = y.cr < 1 ? 'goodyear' : 'badyear';
      return `<div class="report-head sticky"><div><div class="kicker">Year-end report</div><h2>Annual report ${F.esc(y.label)}</h2>
          <p class="muted small">Grade ${g.letter} for ${why.length ? why.join(', ') : 'a mixed year'}.${g.lifted ? ` The board lifted it from ${g.lifted} because you met every goal.` : ''}</p></div>
          <div class="grade g${g.letter}" aria-label="Grade ${g.letter}"><b>${g.letter}</b><span>${g.words}</span></div></div>
        <figure class="paper-strip"><img src="${IT.ui.comics.url(art)}" alt="${F.esc(IT.ui.comics.alt(art))}" width="240" height="120">
          <figcaption><span class="masthead">The Tebrau Tribune &middot; ${F.esc(y.label)}</span>
          <b>${y.cr < 1 ? F.esc(st.meta.companyName) + ' makes money on its insurance: grade ' + g.letter : 'A tough year for ' + F.esc(st.meta.companyName) + ': claims beat premiums'}</b>
          <span class="small">Combined ratio ${F.pct(y.cr, 1)}${y.cr < 1 ? ', under the 100% line.' : ', over the 100% line.'}</span></figcaption></figure>
        ${y.duel ? IT.ui.goals.duel(st, y.duel) : ''}
        <div class="kpi-row">
          ${tile('Premium', F.rm(y.premium), '', prev ? 'was ' + F.rm(prev.premium) : '')}
          ${tile('Combined ratio', F.pct(y.cr, 1), y.cr < 1 ? 'good' : 'bad', prev ? 'was ' + F.pct(prev.cr, 1) : '')}
          ${tile('Customers', F.num(y.policies), '', F.signed(y.policies - y.policiesStart) + ' this year')}
          ${tile('Solvency', F.pct(y.solvency), y.solvency < 1.5 ? 'bad' : '', prev ? 'was ' + F.pct(prev.solvency) : '')}
        </div>
        <div class="grid-2 report-grid">
          <div><h3>Combined ratio by quarter</h3>${IT.charts.columns(yq.map(x => ({ label: x.label.slice(0, 2), value: x.cr })), { ref: 1, refLabel: '100%', format: v => F.pct(v), classify: v => v < 1 ? 'good' : 'bad' })}</div>
          <div><h3>Loss ratio by product*</h3>${IT.charts.hbars(prods, { ref: 0.7, refLabel: '70% target ceiling', format: v => F.pct(v), classify: v => v > 0.8 ? 'bad' : v <= 0.7 ? 'good' : 'warn' })}</div>
        </div>
        <details class="all-figures"><summary>All the figures</summary>${pnl(y, prev, ['This year', 'Last year'])}
        ${ratioRows(y, prev)}
        <p class="muted small">*Loss ratio by product uses claims as first reported (estimates), before later changes.</p>
        <div class="grid-2 report-grid">${q ? awardsList(q.awards, 'Fourth quarter points (' + q.label + ')') : '<div></div>'}${awardsList(y.awards, 'Year-end points')}</div>${luckYearHTML(y)}</details>
        ${y.board ? `<div class="callout board-verdict"><b>The board's verdict: ${y.board.met} of ${y.board.of} goals met${y.board.allMet ? ', the grade goes up one step' : ''}.</b>
          <ul class="plain">${y.board.goals.map(x => `<li><span class="chip ${x.met ? 'good' : 'bad'}">${x.met ? 'Met' : 'Missed'}</span> ${F.esc(x.text)} <span class="muted small">(${F.esc(x.now)}${x.met ? ', +' + x.cp + ' points' : ''})</span></li>`).join('')}</ul></div>` : ''}
        ${y.league ? `<p class="small">Johor league table: you finish the year <b>number ${y.league.rank} of ${y.league.of}</b> with ${F.pct(y.league.share)} of the market${y.league.from && y.league.from !== y.league.rank ? ` (number ${y.league.from} in January)` : ''}.${y.league.top ? ` ${F.esc(y.league.top)} is still the biggest.` : ' You are the biggest insurer in Johor.'}</p>` : ''}
        ${y.takaful ? `<div class="callout takaful-year"><b>Takaful fund:</b> contributions ${F.rm(y.takaful.contrib)}, claims ${F.rm(y.takaful.paid)}, your wakalah fees ${F.rm(y.takaful.fee)}.
          ${y.takaful.refund > 0 ? `A surplus was shared: <b>${F.rm(y.takaful.refund)}</b> back to the customers and ${F.rm(y.takaful.opShare)} to you.` : y.takaful.lent > 0 ? `The fund ran short: you lent it a qard of <b>${F.rm(y.takaful.lent)}</b>.` : 'No surplus to share this year.'}
          ${y.takaful.repaid > 0 ? ` The fund repaid ${F.rm(y.takaful.repaid)} of its qard.` : ''}${y.takaful.qard > 0 ? ` It still owes you ${F.rm(y.takaful.qard)}.` : ''}
          <button class="btn small" data-action="go" data-screen="takaful">Open Takaful</button></div>` : ''}
        ${y.audit ? `<p class="callout">${y.audit.clean ? '<span class="chip good">Clean audit</span> The external auditor signed off this year\'s accounts.' : '<span class="chip bad">Audit objection</span> The auditor found reserves about ' + F.rm(y.audit.topUp) + ' too thin. They are back to Normal and the top-up is in this year\'s results.'}</p>` : ''}
        <p>Now <b>${F.num(st.cp)} CP</b>, level <b>${st.level}</b>.</p>
        ${avail.length ? `<p class="callout">Licences you can apply for: <b>${avail.map(p => F.esc(p.short)).join(', ')}</b></p>` : ''}
        <div class="btn-row end"><button class="btn" data-action="print">Print or save as PDF</button><button class="btn primary" data-action="close">Continue</button></div>`;
    },

    level(app, item) {
      const r = item.res, st = app.state;
      const prods = r.newlyAvailable.map(k => IT.products.get(k));
      if (prods.length) app.tip('licence');
      // short: big unlocks get a card each, the small rewards one line each
      const small = (r.rewards || []).filter(x => !['product', 'reinsurance', 'permit', 'boost'].includes(x.kind));
      const ch = IT.ladder.chapterOf(r.to), newChapter = IT.ladder.chapterOf(r.from).n !== ch.n;
      return `<div class="celebrate" aria-hidden="true">${'<i></i>'.repeat(28)}</div>
        <div class="level-up"><div class="kicker">Level up${r.to - r.from > 1 ? ' &middot; ' + (r.to - r.from) + ' levels' : ''}</div><div class="level-badge"><b>${r.to}</b><span>level</span></div>
        ${newChapter ? `<p class="chapter-line"><b>Chapter ${ch.n}: ${F.esc(ch.name)}</b></p>` : ''}
        ${prods.map(p => `<div class="unlock-card pic">${IT.ui.pic(p.key)}<div><b>New licence: ${F.esc(p.name)}</b><p>${F.esc(IT.ui.hook(p.key))}</p>
          <p class="muted small">Fee ${F.rm(IT.progression.licenceFee(st, p))}</p></div></div>`).join('')}
        ${r.reinsuranceAvailable ? '<div class="unlock-card"><b>Reinsurance</b><p>' + F.esc(IT.learn.GLOSSARY.reinsurance.analogy) + '</p></div>' : ''}
        ${r.newPermits ? `<div class="unlock-card"><b>District permit${r.newPermits > 1 ? 's' : ''} (${r.newPermits})</b><p>Open a branch in ${r.newPermits > 1 ? r.newPermits + ' new districts' : 'one new district'}. Choose on the map.</p></div>` : ''}
        ${small.length ? `<ul class="reward-list">${small.map(x => `<li><span class="reward-kind ${x.kind}">${F.esc(x.title)}</span> ${F.esc(x.text)}${r.to - r.from > 1 ? ` <span class="muted small">(level ${x.level})</span>` : ''}</li>`).join('')}</ul>` : ''}
        ${r.newOffice != null ? `<div class="unlock-card pic moving">${IT.ui.reach.PIC.office}<div><b>Moving day!</b><p>Your new home: ${F.esc(IT.CONFIG.ladder.officeStages[r.newOffice].name.toLowerCase())}.</p></div></div>` : ''}${r.coins ? `<p class="lv-coins">+${IT.ui.coin(r.coins)} for your office</p>` : ''}
        </div>
        ${IT.ui.rewards.choices(st)}
        <div class="btn-row end">${r.newOffice != null ? '<button class="btn" data-action="see-office">See the new office</button>' : ''}${prods.length ? '<button class="btn" data-action="goto-licences">Open Licences</button>' : ''}${r.newPermits ? '<button class="btn" data-action="goto-map">Open the map</button>' : ''}${IT.ladder.waiting(st).length ? '<button class="btn ghost" data-action="close">Decide later</button>' : '<button class="btn primary" data-action="close">Continue</button>'}</div>`;
    },
    // back after a break: where you were, and what waits (iteration 39)
    welcome: (app, item) => IT.ui.welcome.modal(app, item),
    // January: swap goals or make them harder (iteration 38)
    goals: (app, item) => IT.ui.goals.modal(app, item),
    // a level reward: choose one, then see it (iteration 37)
    pick: app => IT.ui.rewards.modal(app),
    picked: (app, item) => IT.ui.rewards.done(app, item.res),

    district(app, item) {
      const d = IT.districts.get(item.key);
      app.tip('district');
      return `<div class="celebrate" aria-hidden="true">${'<i></i>'.repeat(28)}</div><div class="stamp" aria-hidden="true">OPEN</div><h2>Branch office opens in ${F.esc(d.name)}</h2>
        <p>${F.esc(d.character)}</p>
        <p class="lead">New customers arrive next month. Flood risk: <b>${F.esc(IT.ui.floodRiskText(d))}</b>. Rent: ${F.rm(d.rent)} a month.</p>
        ${closeBtn('Continue')}`;
    },

    unlock(app, item) {
      const p = IT.products.get(item.key);
      const first = IT.products.activeKeys(app.state).length;
      return `<div class="celebrate" aria-hidden="true">${'<i></i>'.repeat(28)}</div><div class="stamp" aria-hidden="true">Approved</div>
        <div class="won">${IT.ui.pic(item.key, 'huge')}<div class="kicker">Licence granted &middot; product number ${first}</div><h2>${F.esc(p.name)}</h2><p class="lead">${F.esc(IT.ui.hook(p.key))}</p></div>
        ${IT.ui.how(`<p>${F.esc(IT.learn.PRODUCT_TIPS[p.key])}</p>`, 'What to watch')}
        <div class="btn-row end"><button class="btn" data-action="won-price" data-key="${item.key}">Set the price</button><button class="btn primary" data-action="close" data-first="1">Start selling</button></div>`;
    },

    gameover(app) {
      const st = app.state, y = st.history.years.length;
      return `<div class="gameover"><div class="kicker">Game over &middot; ${F.month(st.flags.gameOverAt)}</div><h2>${F.esc(st.meta.companyName)} has closed</h2>
        <p class="lead">${F.esc(st.flags.gameOverReason)}</p>
        <p>You lasted ${F.n(Math.floor(st.t / 12), 'year')} and ${F.n(st.t % 12, 'month')} and reached level ${st.level} (${F.n(y, 'annual report')}).</p>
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
        ${awayPage(st, log.startT)}
        <table class="table compact"><thead><tr><th>Quarter</th><th class="num">Combined</th><th class="num">Result</th><th class="num">Customers</th><th class="num">Solvency</th><th class="num" title="Company Points earned">Points</th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="muted">No full quarter played</td></tr>'}</tbody></table>
        ${log.events.length ? '<p>Events: ' + log.events.map(e => F.esc(IT.events.def(e.id).name) + ' (' + F.month(e.t) + ')').join(', ') + '</p>' : ''}
        ${log.letters.length ? '<p class="bad">Regulator letters received: ' + log.letters.length + '</p>' : ''}
        ${closeBtn()}`;
    }
  };
})(globalThis.IT = globalThis.IT || {});
