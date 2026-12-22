/* =====================================================================
   THIS MONTH IN PICTURES (iteration 35)
   Analogy: the comic strip in the morning paper. After each turn, four
   panels pop in: customers at your door, the claims worth telling, and
   the money going in and out. Nothing here changes a game number; every
   figure comes from the month's own record. Any key skips it, and the
   player chooses how often it shows (every month, once a quarter, never).
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, A = IT.ui.art, { R, C, T, G, L, E, N, person, hash } = A;
  const MODES = [['all', 'Every month'], ['quarter', 'Once a quarter'], ['off', 'Never']];
  const mode = () => IT.save.getPref('monthPics', 'all');
  const svg = inner => `<svg class="scene" viewBox="0 0 240 140" aria-hidden="true" focusable="false">${inner}</svg>`;

  // the last n months added together
  function sum(st, n) {
    const all = st.history.months, ms = all.slice(-n), prev = all[all.length - ms.length - 1], add = k => ms.reduce((a, m) => a + (m[k] || 0), 0), last = ms[ms.length - 1];
    // the change in cash is the real one, so licence fees, fines and takaful loans are all counted
    const premium = add('premium'), paid = add('paidNet'), invest = add('invest'), costs = add('expenses'), net = prev ? last.cash - prev.cash : premium + invest - paid - costs - add('oneOff');
    return { net, n: ms.length, from: ms[0].t, to: last.t, joined: add('joined'), left: add('left'), reported: add('reported'), settled: add('settled'), rejected: add('rejected'),
      premium, paid, invest, backlog: last.backlog, policies: last.policies };
  }

  function door(st, s) {
    const f = IT.ui.street.facts(st), inn = s.joined ? Math.max(1, Math.min(6, Math.round(Math.log2(s.joined / s.n / 12 + 1) + 1))) : 0, out = s.left ? Math.max(1, Math.min(4, Math.round(inn * Math.min(1, s.left / Math.max(1, s.joined))))) : 0;
    let x = N('rect', 'width="240" height="140"', f.rain ? '#b7c6d6' : '#c9ecff') + R(-4, 112, 248, 40, '#cfd4da') + R(20, 20, 92, 92, '#ffd98a') + R(14, 12, 104, 18, '#1f5fa8') + T(66, 25, 'INSURANCE', 11, '#fff') + R(28, 42, 34, 30, '#bfe6ff') + G(45, 72, 0.6, person({ seed: 21 + f.seed })) + R(72, 48, 32, 64, '#4a3a2e') + R(66, 48, 9, 64, '#9bd3f5');
    for (let k = 0; k < inn; k++) x += `<g class="walk-in" style="--from:${40 + k * 6}px;animation-delay:${(0.15 + k * 0.12).toFixed(2)}s">${G(126 + k * 18, 122 + (k % 2) * 6, 0.9, person({ seed: s.to * 3 + k * 5, happy: 1, walk: true, umbrella: f.rain && k === 1, arms: k === 0 ? 'up' : '' }))}</g>`;
    for (let k = 0; k < out; k++) x += `<g class="walk-out" style="animation-delay:${(0.4 + k * 0.2).toFixed(2)}s">${G(12 + k * 15, 132, 0.8, person({ seed: s.to * 7 + k * 11 + 3, sad: 1 }))}</g>`;
    if (f.rain) x += `<g opacity=".7">${A.drops(240, 112, 12)}</g>`;
    const t = s.joined || s.left ? `<b class="good">+${F.num(s.joined)}</b> joined, <b class="bad">${F.num(s.left)}</b> left` : 'Nobody came or left';
    return { art: svg(x), text: `${t}. You now have ${F.n(s.policies, 'customer')}.` };
  }

  function claim(st, h) {
    const c = h.claim;
    return { id: c.id, art: A.scene(c), text: `${F.esc(h.text)}. <b>${F.esc(h.outcome)}</b>` };
  }
  function calm(st, s, second) {
    const x = second ? N('rect', 'width="240" height="140"', '#fff0c9') + R(-4, 112, 248, 40, '#b07b45') + R(60, 30, 50, 60, '#fff') + L('M68 42 h34 M68 52 h34 M68 62 h24', 2, '#9aa5b1') + G(150, 120, 1.3, person({ seed: 21, happy: 1, arms: 'up' })) + G(60, 124, 1, R(-14, -20, 24, 18, '#fff') + L('M10 -16 q9 4 0 10', 2) + `<g class="puff">${L('M-6 -26 q4 -6 0 -12 M3 -26 q4 -6 0 -12', 2, '#9aa5b1')}</g>`)
      : N('rect', 'width="240" height="140"', '#d5efb0') + C(200, 28, 14, '#ffe14d') + R(-4, 112, 248, 40, '#6b8f3a') + G(60, 116, 1, A.tree(66)) + L('M100 90 h70 M106 90 v24 M164 90 v24', 4, '#7a4a1f') + G(136, 108, 1.1, person({ seed: 33, happy: 1 })) + T(178, 60, 'z z z', 15, '#4f5a64');
    return { art: svg(x), text: second ? 'The claims team catches up on its paperwork, with tea.' : s.reported ? 'Nothing dramatic: only small claims.' : 'A quiet time: <b>no new claims</b>.' };
  }

  // money in from the left, money out to the right; the piles are to scale
  function money(st, s) {
    const net = s.net, inn = Math.max(s.premium + Math.max(0, s.invest), s.paid + net), out = inn - net, top = Math.max(inn, out, 1);
    const pile = (x, v, col, txt) => { const n = Math.max(v > 0 ? 1 : 0, Math.round(v / top * 9)); let q = ''; for (let i = 0; i < n; i++) q += `<g class="stack-up" style="animation-delay:${(0.2 + i * 0.07).toFixed(2)}s">${E('ellipse', `cx="${x}" cy="${112 - i * 8}" rx="17" ry="6"`, col, 1.8)}</g>`; return q + T(x, 132, txt, 11, '#161616'); };
    const bill = (dir, k) => `<g class="${dir}" style="animation-delay:${(k * 0.35).toFixed(2)}s">${R(-13, -8, 26, 15, dir === 'fly-in' ? '#7fd08a' : '#ff9f8a', 'rx="2"', 1.6)}${T(0, 4, 'RM', 9)}</g>`;
    const x = N('rect', 'width="240" height="140"', '#e4f3e6') + R(-4, 116, 248, 40, '#f7f4ea') + pile(36, inn, '#ffd23f', 'In') + pile(150, s.paid, '#ff8f7a', 'Claims') + pile(204, out - s.paid, '#c3b5e8', 'Costs')
      + G(92, 112, 1, R(-22, -40, 44, 40, '#5b6f86', 'rx="4"', 2.5) + C(0, -20, 10, '#d9dde2') + L('M0 -27 v14 M-7 -20 h14', 2)) + T(92, 60, net >= 0 ? ':-)' : ':-(', 15, net >= 0 ? '#1d7a43' : '#b3261e')
      + `<g transform="translate(62 34)">${bill('fly-in', 0)}${bill('fly-in', 1)}</g><g transform="translate(126 34)">${bill('fly-out', 0.5)}${bill('fly-out', 1.6)}</g>`;
    return { art: svg(x), text: `In: <b>${F.rm(inn)}</b>. Out: <b>${F.rm(s.paid)}</b> to customers with claims, <b>${F.rm(out - s.paid)}</b> for running costs and everything else. ${net >= 0 ? `<b class="good">${F.rm(net)} more</b> in the cash box.` : `<b class="bad">${F.rm(-net)} less</b> in the cash box.`}` };
  }

  function panels(st, n) {
    const s = sum(st, n), hs = IT.ui.stories.highlights(st, 6, n), picks = [], seen = {};
    hs.forEach(h => { const k = A.kindOf(h.claim); if (picks.length < 2 && !seen[k]) { seen[k] = 1; picks.push(h); } });   // two different pictures
    const mid = picks.map(h => claim(st, h)); while (mid.length < 2) mid.push(calm(st, s, mid.length === 1));
    return { s, list: [door(st, s), mid[0], mid[1], money(st, s)] };
  }

  // the pop-up
  function strip(app, item) {
    const st = app.state; if (!st || !st.history.months.length) return '';
    const p = panels(st, item.n || 1), s = p.s, when = s.n > 1 ? F.month(s.from).split(' ')[0] + ' to ' + F.month(s.to) : F.month(s.to);
    return `<div class="month-strip"><h2>${when} in pictures</h2>
      <div class="strip">${p.list.map((x, i) => `<${x.id ? `button data-action="claim-story" data-id="${x.id}" title="Open the story of this claim"` : 'div'} class="panel p${i}" style="animation-delay:${(i * 0.4).toFixed(1)}s">${x.art}<span class="cap">${x.text}</span></${x.id ? 'button' : 'div'}>`).join('')}</div>${IT.ui.rewards.because(st, s.n, 1)}
      <div class="modal-actions"><label class="small strip-mode">Show this <select data-monthpics="1">${MODES.map(([v, l]) => `<option value="${v}" ${mode() === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <button class="btn primary" data-action="close" data-first="1">Continue</button></div></div>`;
  }

  // should this turn show its pictures? Not when a big headline or the end of the game takes the stage
  function wanted(kind, reports, plan) {
    const m = mode();
    if (m === 'off' || plan.pops.length || reports.some(r => r.gameOver || r.career)) return false;
    return m === 'all' || kind === 'quarter' || reports.some(r => r.quarter);
  }

  IT.ui.month = { sum, strip, wanted, panels, mode, MODES };
})(globalThis.IT = globalThis.IT || {});
