/* =====================================================================
   GOALS YOU PICK, AND THE RACE WITH MADAM HELENA (iteration 38)
   - January: the board's goals as cards; swap them, or make one harder
     for double points. Leaving it alone keeps the board's own choice.
   - December: the race, as a small picture in the annual report.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, { R, C, T, G, L, E, N, person } = IT.ui.art;
  const ICON = { cr: '&#9878;', growth: '&#128101;', sat: '&#9786;', solv: '&#128737;', district: '&#128205;', licence: '&#128196;', rank: '&#127942;' };
  let draft = null;   // what is ticked while the pop-up is open

  function modal(app, item) {
    const st = app.state; if (!IT.board.canChoose(st)) return '';
    const O = IT.board.offers(st);
    if (!item.keep || !draft) draft = O.filter(o => o.on).map(o => ({ k: o.k, hard: o.isHard }));
    const need = O.filter(o => o.on).length, left = need - draft.length;
    const card = o => { const d = draft.find(x => x.k === o.k), v = d && d.hard ? o.hard : o.normal;
      return `<li class="goal ${d ? 'on' : ''}"><button class="goal-main" data-action="goal-pick" data-k="${o.k}" aria-pressed="${!!d}" ${o.fixed ? 'aria-disabled="true"' : ''}>
          <span class="goal-ico" aria-hidden="true">${ICON[o.k]}</span><span><b>${F.esc(v.text)}</b><br><span class="muted small">${o.fixed ? 'Always on the list' : d ? 'On your list' : 'Tap to add'}</span></span><span class="goal-cp">+${v.cp}</span></button>
        ${d && o.hard ? `<button class="goal-hard ${d.hard ? 'on' : ''}" data-action="goal-pick" data-hard="${o.k}" aria-pressed="${d.hard}">${d.hard ? '&#10003; Harder, double points' : 'Make it harder: ' + F.esc(short(o)) + ', double points'}</button>` : ''}</li>`; };
    return `<h2>Your goals for ${F.esc(IT.reports.yearLabel(st.t))}</h2>
      <p>The board suggests ${need}. Swap them if you like: the combined ratio stays, the other ${need - 1} are yours to choose. Meet all ${need} and the year grade goes up one step.</p>
      <ul class="plain goal-list">${O.map(card).join('')}</ul>
      <p class="goal-count" role="status">${left > 0 ? 'Choose ' + left + ' more.' : left < 0 ? 'Too many: take ' + -left + ' off.' : 'Worth ' + draft.reduce((a, d) => { const o = O.find(x => x.k === d.k); return a + (d.hard ? o.hard : o.normal).cp; }, 0) + ' points if you meet them all.'}</p>
      <div class="btn-row end"><button class="btn ghost" data-action="close">Keep the board's goals</button><button class="btn primary" data-action="goals-save" ${left ? 'disabled' : ''}>These are my goals</button></div>`;
  }
  const short = o => (o.hard.text.match(/[\d.]+%?/) || [''])[0];

  function pick(app, el) {
    const h = el.dataset.hard, k = h || el.dataset.k, i = draft.findIndex(d => d.k === k);
    if (h) draft[i].hard = !draft[i].hard;
    else if (k === 'cr') return;
    else if (i >= 0) draft.splice(i, 1);
    else draft.push({ k, hard: false });
    app.replaceModal({ type: 'goals', keep: true });
    const back = document.querySelector(h ? `.modal [data-hard="${k}"]` : `.modal [data-k="${k}"]`); if (back) back.focus({ preventScroll: true });
  }
  function save(app) {
    if (IT.game.setGoals(app.state, draft)) { app.saveNow(); app.toast('Your goals for the year are set.'); }
    draft = null; app.closeModal();
  }

  // the race: who kept more of each RM 100
  const keeps = cr => { const v = Math.round((1 - cr) * 1000) / 10; return v >= 0 ? 'kept RM ' + v : 'lost RM ' + -v; };
  function duel(st, d) {
    const H = IT.people.find('helena'), me = { x: 78 }, her = { x: 162 }, hi = 44, lo = 24;
    const box = (x, h, n, col) => R(x - 30, 126 - h, 60, h + 20, col) + T(x, 126 - h + 20, n, 16);
    const art = `<svg class="scene wide" viewBox="0 0 240 140" aria-hidden="true" focusable="false">${N('rect', 'width="240" height="140"', d.won ? '#fff0a8' : '#dfe3ee')}
      ${box(me.x, d.won ? hi : lo, d.won ? '1' : '2', '#9be1ff')}${box(her.x, d.won ? lo : hi, d.won ? '2' : '1', '#e9d5ff')}
      ${G(me.x, 126 - (d.won ? hi : lo), 1.25, person({ seed: 21, shirt: '#1f5fa8', noTudung: true, happy: d.won, sad: !d.won, arms: d.won ? 'up' : '' }), d.won ? 'hop' : '')}
      ${G(her.x, 126 - (d.won ? lo : hi), 1.25, person({ seed: 5, look: H.look, happy: !d.won, sad: d.won, arms: d.won ? '' : 'up' }), d.won ? '' : 'hop')}
      ${d.won ? [30, 60, 110, 130, 196, 216].map((x, i) => N('rect', `x="${x}" y="${16 + (i * 17) % 40}" width="6" height="9" class="confetti"`, ['#e2231a', '#1f6fb5', '#2e9b6a'][i % 3])).join('') : ''}</svg>`;
    return `<section class="duel" aria-label="The race with Madam Helena">${art}<div><h3>${d.won ? 'You beat Madam Helena!' : 'Madam Helena wins this year'}</h3>
      <p>Of every RM 100 of premium you <b>${keeps(d.you)}</b> and she <b>${keeps(d.her)}</b>. ${d.won ? '"Enjoy it," she says. "I have won thirty of these."' : d.losses === 1 ? '"The first one always hurts," she says.' : '"Same time next year?" she says.'}</p>
      <p class="muted small">So far: you ${d.wins}, she ${d.losses}. The headlines bring you about ${Math.round(Math.abs(d.newBiz - 1) * 100)}% ${d.won ? 'more' : 'fewer'} new customers for ${d.months} months.</p></div></section>`;
  }
  // one line for the league table and the People screen
  function raceLine(st) {
    const v = IT.nemesis.view(st); if (!v) return '';
    return `<div class="race-line"><img class="face" src="${IT.ui.face('helena')}" alt="" width="40" height="40"><div><b>Your race with Madam Helena</b><br><b class="race-score">You ${v.wins} : ${v.losses} Helena</b><br>
      <span class="muted small">Each December, the lower combined ratio wins. Hers was ${F.pct(v.lastCr, 1)} last year.</span></div></div>`;
  }

  IT.ui.goals = { modal, pick, save, duel, raceLine };
})(globalThis.IT = globalThis.IT || {});
