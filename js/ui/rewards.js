/* =====================================================================
   REWARDS AND "BECAUSE YOU..." (iteration 37)
   - The choice at a level without a bigger reward: three pictures, pick one.
   - The notes that link a result to a decision (words from engine/because.js).
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, { R, C, T, G, L, E, N, person, car } = IT.ui.art;
  const rays = c => { let d = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; d += `M60 42 L${(60 + 90 * Math.cos(a)).toFixed(0)} ${(42 + 90 * Math.sin(a)).toFixed(0)} L${(60 + 90 * Math.cos(a + 0.26)).toFixed(0)} ${(42 + 90 * Math.sin(a + 0.26)).toFixed(0)} Z `; } return N('path', `d="${d}" opacity=".5"`, c); };
  // one small picture per reward, 120 x 84
  const PICS = {
    news: () => rays('#ffe14d') + G(60, 44, 1, R(-30, -28, 60, 58, '#fffdf5', 'rx="3"', 2.5) + T(0, -14, 'NEWS', 13) + R(-24, -8, 24, 20, '#9be1ff', '', 1.6) + L('M6 -6 h18 M6 1 h18 M6 8 h18 M-24 18 h48 M-24 24 h36', 2, '#8a96a3'), 'bobble'),
    award: () => rays('#ffb3a7') + G(60, 46, 1, E('path', 'd="M-18 -28 H18 Q18 2 0 6 Q-18 2 -18 -28 Z"', '#ffd23f', 2.5) + L('M-18 -22 Q-34 -20 -26 -6 Q-22 0 -14 -2 M18 -22 Q34 -20 26 -6 Q22 0 14 -2', 3) + R(-4, 6, 8, 12, '#ffd23f') + R(-16, 18, 32, 9, '#7a4a1f', 'rx="2"') + T(0, -8, '★', 18, '#fff'), 'bobble'),
    conference: () => R(20, 8, 80, 26, '#1f5fa8', 'rx="3"') + T(60, 26, 'SALES!', 14, '#fff') + [28, 60, 92].map((x, i) => G(x, 82, 0.85, person({ seed: 11 + i * 6, happy: 1, arms: 'up' }), i % 2 ? 'hop' : 'bobble')).join(''),
    letter: () => rays('#ffc2dc') + G(60, 44, 1, R(-34, -22, 68, 46, '#fff', 'rx="3"', 2.5) + L('M-34 -20 L0 6 L34 -20', 2.5) + E('path', 'd="M0 20 C-20 6 -10 -8 0 2 C10 -8 20 6 0 20 Z"', '#e2231a'), 'bobble'),
    voucher: () => rays('#a7f0c7') + G(60, 44, 1, E('path', 'd="M-40 -20 H40 V-6 A7 7 0 0 0 40 8 V22 H-40 V8 A7 7 0 0 0 -40 -6 Z"', '#2e9b6a', 2.5) + T(0, 9, '-10%', 22, '#fff'), 'bobble'),
    training: () => R(14, 10, 58, 36, '#2f6b4f', 'rx="3"', 2.5) + T(43, 33, '1+1=2', 13, '#fff') + G(88, 80, 0.95, person({ seed: 5, look: IT.people.find('aishah').look, happy: 1, arms: 'up' }), 'bobble') + G(30, 84, 0.65, person({ seed: 9, happy: 1 })) + G(54, 84, 0.65, person({ seed: 16, happy: 1 })),
    safety: () => R(-4, 66, 128, 24, '#6c7681') + L('M6 74 h16 M36 74 h16 M66 74 h16 M96 74 h16', 2.5, '#fff') + G(42, 70, 0.8, car('#e2231a'), 'bobble') + G(94, 66, 1, R(-2, -36, 4, 36, '#8a96a3') + E('path', 'd="M0 -62 L18 -34 H-18 Z"', '#ffd23f', 2.5) + T(0, -39, '!', 17)),
    grant: () => rays('#fff0a8') + G(60, 50, 1, [0, 1, 2].map(i => R(-32 + i * 3, 8 - i * 11, 58, 20, '#7fd08a', 'rx="3"') + T(-3 + i * 3, 23 - i * 11, 'RM', 12)).join(''), 'bobble'),
    agents: () => G(36, 80, 1.05, person({ seed: 5, look: IT.people.find('tan').look, happy: 1 })) + G(88, 80, 1.05, person({ seed: 21, shirt: '#1f5fa8', noTudung: true, happy: 1 })) + L('M47 58 L77 58', 6) + L('M47 58 L77 58', 3.2, '#e0ac69') + G(62, 30, 1, C(0, 0, 14, '#ffd23f', 2.5) + T(0, 5, '%', 15), 'hop')
  };
  const BG = { news: '#fff6cc', award: '#ffe3dc', conference: '#d9ecff', letter: '#ffe6f1', voucher: '#dcf7e8', training: '#fdf0d3', safety: '#c9ecff', grant: '#fffbe0', agents: '#ffe9b8' };
  const pic = id => `<svg class="reward-pic" viewBox="0 0 120 84" aria-hidden="true" focusable="false">${N('rect', 'width="120" height="84"', BG[id])}${PICS[id]()}</svg>`;
  const words = (st, b) => { if (!b.grant) return b.text; const m = st.history.months, p = m.length ? m[m.length - 1].premium : 0; return F.rm(Math.max(b.grant.min, p * b.grant.prem)) + ' in cash, once'; };

  // the oldest choice that is waiting; the level pop-up and the Dashboard both use it
  function choices(st) {
    const W = IT.ladder.waiting(st); if (!W.length) return '';
    const w = W[0];
    return `<div class="pick"><h3>Pick your reward <span class="muted small">level ${w.level}${W.length > 1 ? ' &middot; ' + F.n(W.length - 1, 'more choice') + ' after this' : ''}</span></h3>
      <div class="picks" role="group" aria-label="Your options">${w.options.map(b => `<button class="pick-card" data-action="pick-reward" data-level="${w.level}" data-id="${b.id}">${pic(b.id)}<b>${F.esc(b.name)}</b><span>${F.esc(words(st, b))}</span></button>`).join('')}</div></div>`;
  }
  const modal = app => { const c = choices(app.state); return c ? `<h2>A reward is waiting</h2>${c}<div class="btn-row end"><button class="btn ghost" data-action="close">Decide later</button></div>` : ''; };
  function done(app, r) {
    const more = IT.ladder.waiting(app.state).length;
    return `<div class="kicker">Reward for level ${r.level}</div><h2>${F.esc(r.name)}</h2><div class="picked">${pic(r.id)}</div>
      <p class="lead">${r.cash ? F.rm(r.cash) + ' is in your cash box.' : F.esc(r.text) + '.'}</p>
      <div class="btn-row end"><button class="btn primary" data-action="${more ? 'next-pick' : 'close'}" data-first="1">${more ? 'Next reward' : 'Continue'}</button></div>`;
  }
  // the reminder on the Dashboard
  function card(st) {
    const n = IT.ladder.waiting(st).length;
    return n ? `<section class="card pick-wait" aria-label="Reward waiting"><div class="gift" aria-hidden="true">&#127873;</div><div><b>${n === 1 ? 'A level reward is' : n + ' level rewards are'} waiting for you</b><br><span class="muted small">Pick one of three.</span></div><button class="btn primary" data-action="next-pick">Choose</button></section>` : '';
  }

  // "Because you...": n = months to look back over, most = how many notes
  const MARK = { good: ['&#9650;', 'Good for you'], bad: ['&#9660;', 'Bad for you'], mixed: ['&#9878;', 'Something gained, something lost'] };
  function because(st, n, most) {
    const list = IT.because.notes(st, n, most || 3); if (!list.length) return '';
    return `<section class="because" aria-label="Because you">${most === 1 ? '' : '<h3>Because you&hellip;</h3>'}<ul>${list.map(x => `<li class="${x.tone}"><span class="bmark" title="${MARK[x.tone][1]}" aria-hidden="true">${MARK[x.tone][0]}</span><span><b>${F.esc(x.lead)}</b>, ${F.esc(x.text)}</span></li>`).join('')}</ul>${most === 1 ? '' : '<p class="muted small">Customer numbers are estimates: what happened, compared with what your old choice would have brought.</p>'}</section>`;
  }

  IT.ui.rewards = { choices, modal, done, card, because, pic };
})(globalThis.IT = globalThis.IT || {});
