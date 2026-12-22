/* =====================================================================
   SINCE YOU LAST PLAYED (iteration 39)
   Analogy: "Previously on..." before a new episode. When you continue a
   saved game after a break of some hours, one page shows where you were,
   what you did last and what is waiting. It only reads the game.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, HOURS = 4;
  const hoursSince = iso => { const h = (Date.now() - Date.parse(iso)) / 36e5; return isFinite(h) ? h : 0; };
  // st may be null: "would this break be long enough?"
  const wanted = (st, since) => !!since && hoursSince(since) >= HOURS && (!st || (st.t > 0 && !st.flags.gameOver));
  function ago(iso) {
    const h = hoursSince(iso), d = Math.round(h / 24);
    return h < 20 ? F.n(Math.round(h), 'hour') + ' ago' : d <= 1 ? 'yesterday' : d < 14 ? F.n(d, 'day') + ' ago' : d < 60 ? F.n(Math.round(d / 7), 'week') + ' ago' : F.n(Math.round(d / 30), 'month') + ' ago';
  }

  // what is waiting, the most urgent first
  function todo(st) {
    const out = [], add = (icon, text, action, extra) => out.push({ icon, text, action, extra: extra || '' });
    const sol = IT.reserves.solvencyRatio(st), P = IT.products, pm = IT.districts.permits(st), rw = IT.ladder.waiting(st).length;
    if (IT.reserves.solvencyLevel(sol) !== 'ok') add('&#9888;', 'Solvency is only ' + F.pct(sol) + ': look after your capital', 'go', 'data-screen="reports"');
    if (st.oversight.warnings.length) add('&#9888;', F.n(st.oversight.warnings.length, 'warning') + ' from the regulator to answer', 'go', 'data-screen="oversight"');
    if (st.dilemma) add('&#10067;', 'A decision: ' + IT.dilemmas.view(st).title, 'close');
    if (IT.signoff.view(st)) add('&#9997;', 'A big claim needs your signature', 'close');
    if (rw) add('&#127873;', F.n(rw, 'level reward') + ' to pick', 'next-pick');
    const lic = P.list().find(p => !P.isUnlocked(st, p.key) && IT.progression.canUnlock(st, p.key).ok);
    if (lic) add('&#128196;', 'You can buy a licence: ' + lic.name, 'go', 'data-screen="licences"');
    if (pm.free > 0) add('&#128205;', F.n(pm.free, 'district permit') + ' to use', 'go', 'data-screen="map"');
    return out.slice(0, 4);
  }

  function modal(app, item) {
    const st = app.state, H = st.history.months, last = H[H.length - 1], year = H[H.length - 13]; if (!last) return '';
    const next = IT.progression.nextThreshold(st.level), story = IT.people.view(st).flatMap(x => x.steps.map(s => ({ s, p: x.person }))).sort((a, b) => b.s.t - a.s.t)[0];
    const note = IT.because.notes(st, 3, 1)[0], more = year ? last.policies - year.policies : null, jobs = todo(st);
    const lines = [
      `<b>${F.n(last.policies, 'customer')}</b>${more == null ? '' : more >= 0 ? `, ${F.num(more)} more than a year before` : `, ${F.num(-more)} fewer than a year before`}. <b>${F.rm(st.cash)}</b> in the cash box.`,
      next ? `Level <b>${st.level}</b>. ${F.num(Math.max(0, next - st.cp))} points to the next one.` : `Level <b>${st.level}</b>, the top.`,
      note ? `<b>${F.esc(note.lead)}</b>, ${F.esc(note.text)}` : ''
    ].filter(Boolean);
    return `<div class="welcome"><div class="kicker">You last played ${ago(item.since)}</div><h2>Welcome back! It is ${F.month(st.t)}</h2>
      ${IT.ui.art.meet('aishah', 'office')}
      <p class="lead">"We kept your desk just as you left it," says Aishah. "Here is where we were."</p>
      <ul class="wb-list">${lines.map(l => `<li>${l}</li>`).join('')}</ul>
      ${story ? `<div class="after-face">${IT.ui.people.portrait(story.p.id, 48)}<div><b>${F.esc(story.s.title)}</b> <span class="muted small">${F.month(story.s.t)}</span><br>You chose: ${F.esc(story.s.label)}.</div></div>` : ''}
      <h3>${jobs.length ? 'Waiting for you' : 'Nothing urgent'}</h3>
      ${jobs.length ? `<ul class="plain wb-jobs">${jobs.map(j => `<li><button class="btn" data-action="${j.action}" ${j.extra}><span aria-hidden="true">${j.icon}</span> ${F.esc(j.text)}</button></li>`).join('')}</ul>` : '<p>Your game saves by itself after every month.</p>'}
      <div class="btn-row end"><button class="btn primary" data-action="close" data-first="1">Carry on</button></div></div>`;
  }

  IT.ui.welcome = { wanted, modal, ago };
})(globalThis.IT = globalThis.IT || {});
