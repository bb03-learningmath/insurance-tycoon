/* =====================================================================
   STREET - your office on its street, alive (iteration 35)
   Analogy: a doll's house you can look into. Nothing here changes a
   game number; everything you see is read from the game:
     the building      = your office stage (levels 10, 70, 110, 176)
     people at desks   = your staff
     people at the door= new customers last month
     cross people      = claims waiting too long (backlog)
     cars, lorries     = busier as you grow; your own lorry with fleet cover
     weather, floods   = the month and the shocks going on now
     lanterns, flags   = the festival of the month
   Buttons in the picture open the matching screen.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, A = IT.ui.art, { E, N, L, R, C, T, G, person, hash } = A;
  const W = 800, GY = 262;     // pavement line

  // ---- what is going on? (also used for the caption, so the picture is also told in words) ----
  function facts(st) {
    const m = st.t % 12, last = st.history.months[st.history.months.length - 1], os = IT.ladder.officeStage(st);
    const on = id => st.events.active.some(e => e.id === id);
    const raya = IT.products.rayaMonth(Math.floor(st.t / 12));
    const fest = m === IT.CONFIG.seasons.cnyMonth ? 'cny' : m === raya ? 'raya' : m === 7 || m === 8 ? 'merdeka' : m === 9 ? 'deepavali' : m === 11 ? 'yearend' : null;
    const flood = on('flood'), storm = on('storm') || on('port_storm');
    const rain = flood || storm || ((m >= 10 || m === 0) && hash(st.t + 7) % 5 < 3) || hash(st.t + 7) % 9 === 0;
    const pol = IT.products.totalPolicies(st), staff = st.ops ? st.ops.teams.claims.n + st.ops.teams.sales.n : 5;
    return { m, last, os, fest, flood, storm, rain: rain && !on('haze') && !on('drought'), haze: on('haze'), hot: on('drought'), pandemic: on('pandemic'), recession: on('recession'), dengue: on('dengue'),
      pol, staff, joined: last ? last.joined : 0, left: last ? last.left : 0, backlog: last ? last.backlog : 0, seed: st.meta.seed % 1000 };
  }
  const FEST = { cny: 'Chinese New Year', raya: 'Hari Raya', merdeka: 'Merdeka season', deepavali: 'Deepavali', yearend: 'Year-end holidays' };

  // keeps a loop running smoothly when the screen is redrawn: start it where it would be by now
  // (with motion off, everyone simply stands where --s says)
  const go = (cls, sec, seed, from, to, inner, y, s, flip) => {
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0, d = -((now + (hash(seed) % 1000) / 1000 * sec) % sec);
    const a = flip ? to : from, b = flip ? from : to, still = Math.round(40 + (hash(seed + 77) % 1000) / 1000 * (W - 80));
    return `<g transform="translate(0 ${y})"><g class="${cls}" style="--a:${a}px;--b:${b}px;--s:${still}px;animation-duration:${sec}s;animation-delay:${d.toFixed(2)}s"><g transform="scale(${flip ? -s : s} ${s})">${inner}</g></g></g>`;
  };

  function sky(f) {
    const top = f.haze ? '#d9b98a' : f.rain ? '#7f93ad' : f.hot ? '#ffd35a' : '#8fdcff', low = f.haze ? '#e9d9b8' : f.rain ? '#b7c6d6' : '#e4f7ff';
    let s = `<defs><linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs><rect width="${W}" height="${GY}" fill="url(#st-sky)"/>`;
    if (!f.rain) s += `<g class="sun">${C(706, 46, 22, f.haze ? '#ff9f43' : '#ffe14d')}</g>`;
    [[90, 40, 1, 70], [330, 30, 0.8, 95], [560, 56, 1.1, 80]].forEach(([x, y, k, d], i) => { s += go('drift', d, i + 3, -80, W + 80, A.cloud(f.rain ? '#8a9ab0' : '#ffffff'), y, k); });
    return s;
  }
  // the city behind: more towers as the years pass
  function skyline(st, f) {
    const n = Math.min(16, 5 + Math.floor(st.t / 24)); let s = '';
    for (let i = 0; i < n; i++) { const h = 40 + hash(i * 7 + 3) % 80 + Math.min(40, st.t / 12), x = (hash(i * 13 + 1) % 80) * 10, w = 26 + hash(i * 5) % 26;
      s += `<rect x="${x}" y="${GY - 20 - h}" width="${w}" height="${h + 20}" fill="${f.rain || f.haze ? '#93a5b8' : '#a9cbe4'}"/>`; for (let k = 0; k < h / 16 - 1; k++) s += `<rect x="${x + 5}" y="${GY - 12 - h + k * 16}" width="${w - 10}" height="4" fill="#fff" opacity=".35"/>`; }
    return `<g opacity=".8">${s}</g>`;
  }
  // a neighbour's shophouse
  function shop(x, w, wall, sign, signCol, shut, inside) {
    const h = 112; let s = R(x, GY - h, w, h, wall) + E('path', `d="M${x - 5} ${GY - h} L${x + 6} ${GY - h - 16} L${x + w - 6} ${GY - h - 16} L${x + w + 5} ${GY - h} Z"`, '#b8573a');
    const n = Math.floor(w / 34); for (let i = 0; i < n; i++) s += R(x + (w / n) * i + (w / n - 20) / 2, GY - h + 12, 20, 24, '#bfe6ff', 'rx="9"', 1.6);
    s += R(x + 6, GY - 66, w - 12, 18, signCol, '', 1.8) + T(x + w / 2, GY - 53, sign, Math.min(12, (w - 18) / sign.length * 1.6), '#fff');
    if (shut) s += R(x + 9, GY - 46, w - 18, 46, '#8a8f96') + [1, 2, 3].map(i => L(`M${x + 9} ${GY - 46 + i * 11} h${w - 18}`, 1.4, '#5d6670')).join('');
    else s += R(x + 9, GY - 46, w - 18, 46, '#4a3a2e') + (inside || '');
    return s;
  }

  // ---- your building ----
  function office(st, f) {
    const i = f.os.i, up = st.office || 0, B = [{ w: 128, fl: 2, h: 122 }, { w: 142, fl: 3, h: 156 }, { w: 164, fl: 4, h: 186 }, { w: 142, fl: 6, h: 226 }, { w: 156, fl: 7, h: 236 }][Math.min(i, 4)];
    const x = 400 - B.w / 2, y = GY - B.h, wall = ['#ffd98a', '#f2f4f7', '#cfe3f7', '#5b8fc7', '#28477a'][Math.min(i, 4)], gf = 58, col = '#1f5fa8';
    let s = i === 4 ? E('path', `d="M${400 - 10} ${y} L400 ${y - 22} L410 ${y} Z"`, '#ffd23f') : '';
    s += R(x, y, B.w, B.h, wall, '', 3);
    if (i === 0) s += E('path', `d="M${x - 7} ${y} L${x + 8} ${y - 18} L${x + B.w - 8} ${y - 18} L${x + B.w + 7} ${y} Z"`, '#d9542b', 2.5);
    else if (i < 4) s += R(x - 4, y - 7, B.w + 8, 8, '#8a96a3', '', 2);
    // upper floors: a window per desk, people at work in as many as you have staff
    const floors = B.fl - 1, cols = i >= 3 ? 4 : i >= 1 ? 4 : 3, fh = (B.h - gf - 10) / floors, cw = (B.w - 14) / cols, cells = floors * cols;
    const busy = Math.min(cells, Math.max(1, i === 0 ? Math.ceil(f.staff / 3) : Math.ceil(cells * Math.min(1, 0.35 + Math.log10(Math.max(1, f.staff / 8)) * 0.35))));
    for (let k = 0; k < cells; k++) {
      const cx = x + 7 + (k % cols) * cw, cy = y + 8 + Math.floor(k / cols) * fh, w = cw - 6, h = fh - 9, lit = (hash(k + f.seed) % cells) < busy || k < busy / 2;
      s += R(cx + 3, cy, w, h, lit ? '#fff6cf' : '#9fc3df', 'rx="2"', 1.8);
      if (lit) { const c = hash(k * 3 + f.seed); s += `<g class="nod" style="animation-delay:${-(c % 40) / 10}s">` + E('path', `d="M${cx + w / 2 - 6} ${cy + h - 2} q9 -12 18 0 Z"`, A.at(A.SHIRT, c), 1.4) + C(cx + w / 2 + 3, cy + h - 12, Math.min(5.5, h * 0.24), A.at(['#f1c27d', '#c68642', '#8d5524', '#e0ac69'], c >>> 4), 1.4) + '</g>' + N('rect', `x="${cx + 4}" y="${cy + h - 4}" width="${w - 2}" height="3.4"`, '#8a5a2b'); }
    }
    // the ground floor: a sign, the counter, the door
    const name = st.meta.companyName.replace(/\s+(Berhad|Bhd\.?)$/i, ''), short = name.length > 24 ? name.slice(0, 23) + '…' : name;
    s += R(x, GY - gf, B.w, 15, col, '', 2) + `<text x="400" y="${GY - gf + 11}" text-anchor="middle" font-size="${Math.min(10.5, (B.w - 12) / short.length * 1.5).toFixed(1)}" font-weight="800" fill="#fff">${F.esc(short.toUpperCase())}</text>`;
    s += R(x + 6, GY - gf + 18, B.w - 50, gf - 18, '#fff6cf', '', 1.8) + G(x + 24, GY - 4, 0.62, person({ seed: 21 + f.seed, happy: 1 })) + (f.staff > 4 ? G(x + 46, GY - 4, 0.62, person({ seed: 35 + f.seed })) : '') + (i > 0 ? G(x + 68, GY - 4, 0.62, person({ seed: 48 + f.seed })) : '') + R(x + 8, GY - 15, B.w - 54, 15, '#b07b45', '', 1.8);
    s += R(x + B.w - 40, GY - gf + 20, 32, gf - 20, '#9bd3f5', '', 2) + L(`M${x + B.w - 24} ${GY - gf + 20} V${GY}`, 1.6) + N('circle', `cx="${x + B.w - 28}" cy="${GY - 18}" r="1.8"`, A.INK);
    // each office upgrade adds something you can see
    if (up >= 1) s += G(x - 8, GY, 0.8, E('path', 'd="M-8 0 L-6 -14 L6 -14 L8 0 Z"', '#c2563a', 1.8) + E('path', 'd="M0 -14 Q-16 -22 -12 -34 Q-2 -30 0 -14 Q2 -34 12 -34 Q14 -22 0 -14 Z"', '#3aa655', 1.8));
    if (up >= 2) s += G(x + B.w + 9, GY, 0.8, E('path', 'd="M-8 0 L-6 -14 L6 -14 L8 0 Z"', '#c2563a', 1.8) + E('path', 'd="M0 -14 Q-16 -22 -12 -34 Q-2 -30 0 -14 Q2 -34 12 -34 Q14 -22 0 -14 Z"', '#3aa655', 1.8));
    if (up >= 3) s += L(`M${x + 14} ${y - (i === 0 ? 18 : 7)} v-26`, 2.5) + `<g class="flag">${E('path', `d="M${x + 14} ${y - (i === 0 ? 44 : 33)} h26 l-5 7 l5 7 h-26 Z"`, '#1f6fb5', 1.8)}</g>`;
    if (up >= 5) s += `<g class="flash-bolt">${R(x + B.w - 6, y + 20, 16, 46, '#e2231a', 'rx="4"', 2)}${T(x + B.w + 2, y + 38, 'IN', 9, '#fff')}${T(x + B.w + 2, y + 50, 'SU', 9, '#fff')}${T(x + B.w + 2, y + 62, 'RE', 9, '#fff')}</g>`;
    if (up >= 18) s += R(364, y - 12, 34, 5, '#8a96a3') + T(381, y - 14, 'H', 12, '#1f5fa8');
    return { svg: s, x, w: B.w, y };
  }

  function festival(f) {
    if (!f.fest) return '';
    const xs = Array.from({ length: 15 }, (_, i) => 26 + i * 53.5), sag = x => 122 + 9 * Math.sin((x / 100) * Math.PI);
    const rope = L('M0 122 ' + Array.from({ length: 9 }, (_, i) => `Q${i * 100 + 50} ${i % 2 ? 104 : 140} ${(i + 1) * 100} 122`).join(' '), 1.6, '#444');
    const D = { cny: x => E('ellipse', 'cx="0" cy="12" rx="9" ry="8"', '#e2231a', 1.6) + L('M0 0 v4 M0 20 v7 M-4 6 v12 M4 6 v12', 1.4, '#ffd23f'), raya: () => E('path', 'd="M0 2 L9 11 L0 20 L-9 11 Z"', '#5fbf3f', 1.6) + L('M-5 7 L5 16 M5 7 L-5 16 M0 20 v8', 1.4, '#fff39a'),
      merdeka: () => R(-10, 2, 21, 14, '#fff', '', 1.4) + [3, 7, 11].map(y => N('rect', `x="-9.4" y="${y}" width="19.6" height="2.2"`, '#d8232a')).join('') + N('rect', 'x="-9.4" y="2.6" width="10" height="7"', '#23318f') + N('circle', 'cx="-5" cy="6" r="2.2"', '#ffd23f'),
      deepavali: () => E('path', 'd="M-9 10 Q0 22 9 10 Z"', '#b8573a', 1.6) + N('path', 'd="M0 10 Q-5 4 0 -1 Q5 4 0 10 Z"', '#ff9f1a'), yearend: () => C(0, 8, 5, '#ffe14d', 1.4) };
    return `<g class="fest">${rope}${xs.map((x, i) => `<g transform="translate(${x} ${sag(x).toFixed(0)})"><g class="sway" style="animation-delay:${-(i % 5) * 0.5}s">${D[f.fest](x).replace('#ffe14d', ['#ffe14d', '#e2231a', '#3aa655', '#1f7fd1'][i % 4])}</g></g>`).join('')}</g>`;
  }

  function scene(st) {
    const f = facts(st), o = office(st, f);
    const inKopi = [96, 128, 158].map((x, k) => G(x, GY, 0.55, person({ seed: 60 + k + (st.t % 7), mask: f.pandemic, happy: 1 }))).join('') + R(84, GY - 13, 92, 4, '#e8d3b0', '', 1.4);
    let s = sky(f) + skyline(st, f) + G(30, GY, 1.15, A.tree(74)) + G(772, GY, 1.15, A.tree(64));
    s += shop(64, 126, '#ffe9b8', 'KOPITIAM', '#a33a1f', f.recession && st.t % 2, inKopi) + shop(196, 118, '#c7e6d0', 'BENGKEL KERETA', '#2b5f3f', false, G(255, GY - 2, 0.85, A.car(['#ef3e36', '#f2c200', '#2e9b6a'][st.t % 3], { dent: 1 })) + G(296, GY, 0.55, person({ seed: 77, shirt: '#1f6fb5' })))
      + shop(494, 108, '#ffd3dc', 'KLINIK', '#00796b', false, G(530, GY, 0.55, person({ seed: 81, shirt: '#ffffff' })) + T(570, GY - 18, '+', 22, '#fff')) + shop(608, 134, '#d8d3f2', 'KEDAI RUNCIT', '#4b3a8f', f.recession, [634, 660, 688, 714].map((x, k) => R(x - 9, GY - 30, 18, 30, ['#e2231a', '#f2c200', '#2e9b6a', '#ff7a1f'][k], '', 1.4)).join(''));
    s += o.svg;
    // pavement and road
    s += `<rect x="-2" y="${GY}" width="${W + 4}" height="24" fill="#cfd4da" stroke="${A.INK}" stroke-width="2"/>` + Array.from({ length: 20 }, (_, i) => `<path d="M${i * 42 + 6} ${GY} l-8 24" stroke="#aeb5bd" stroke-width="1.5"/>`).join('') + `<rect x="-2" y="${GY + 24}" width="${W + 4}" height="60" fill="#5d6670"/>` + (f.flood ? '' : L(`M0 ${GY + 54} H${W}`, 3, '#ffffff').replace('fill="none"', 'fill="none" stroke-dasharray="26 20"'));
    s += festival(f);
    // the queue at your door: more new customers, a longer queue
    const qn = f.joined > 0 ? Math.max(1, Math.min(7, Math.round(Math.log2(f.joined / 12 + 1) + 1))) : 0;
    for (let k = 0; k < qn; k++) s += G(o.x + o.w - 6 + k * 21, GY + 17, 0.86, `<g class="${k % 2 ? 'bobble' : 'bobble b2'}">${person({ seed: st.t * 3 + k * 5, happy: 1, umbrella: f.rain && k % 2 === 0, mask: f.pandemic })}</g>`);
    // people whose claims wait too long
    const bn = f.backlog > 0 ? Math.max(1, Math.min(4, Math.round(Math.log2(f.backlog + 1) / 1.6))) : 0;
    for (let k = 0; k < bn; k++) s += G(o.x + 16 - k * 22, GY + 18, 0.86, person({ seed: st.t * 5 + k * 7 + 90, sad: 1, arms: k === 1 ? 'up' : '', umbrella: f.rain && k === 0 }));
    if (bn) s += R(o.x - 66, GY - 46, 88, 17, '#fff', 'rx="8"', 1.8) + T(o.x - 22, GY - 34, 'When do I get paid?', 8.6);
    // passers-by
    const walkers = f.pandemic || f.flood ? 1 : Math.min(6, 2 + Math.floor(Math.log10(Math.max(10, f.pol / 100))) + (f.fest ? 1 : 0));
    for (let k = 0; k < walkers; k++) s += go('go-x', 24 + (hash(k + 9) % 14), k * 31 + 5, -40, W + 40, person({ seed: k * 9 + 2 + (st.t % 4), walk: true, umbrella: f.rain && k % 3 !== 1, mask: f.pandemic || f.haze }), GY + 20, 0.82, k % 2 === 1);
    // people you know walk by, with their names
    const known = IT.people.view(st).filter(x => x.met && x.person.id !== 'aishah'), pal = known.length ? known[st.t % known.length].person : null;
    if (pal && !f.flood) s += go('go-x', 30, 71, -40, W + 40, G(0, 0, 1, person({ seed: 5, look: pal.look, walk: true, happy: 1 })) + `<g>${R(-pal.name.length * 3.4 - 5, -80, pal.name.length * 6.8 + 10, 16, '#fff', 'rx="8"', 1.8)}${T(0, -68.5, F.esc(pal.name), 10.5)}</g>`, GY + 21, 0.95);
    // traffic, or a rescue boat when the road is under water
    if (f.flood) {
      s += `<g class="bob"><path d="M-20 ${GY + 14} ${Array.from({ length: 15 }, () => 'q15 -8 30 0 t30 0').join(' ')} V350 H-20 Z" fill="#2f8fe0" fill-opacity=".88" stroke="${A.INK}" stroke-width="2"/></g>` + go('go-x', 26, 4, -80, W + 80, A.boat('#ff7a1f') + G(-14, -8, 0.8, person({ seed: 9, shirt: '#ff7a1f' })) + G(10, -8, 0.8, person({ seed: 14, sad: 1 })), GY + 52, 1.05);
    } else {
      const cars = f.pandemic ? 1 : Math.min(5, 2 + Math.floor(Math.log10(Math.max(10, f.pol / 1000)))), own = st.products.fleet && st.products.fleet.active;
      const pool = [k => A.car(A.at(A.SHIRT, hash(k + st.t))), k => A.moto('#e2231a', k + 5), () => A.bus(), k => A.car('#f2f4f7'), () => A.lorry('#1f5fa8', own ? 'INSURED' : '')];
      for (let k = 0; k < cars; k++) { const flip = k % 2 === 1; if (flip && k === 2) continue; s += go('go-x', 11 + (hash(k + 2) % 7), k * 17 + 1, -90, W + 90, (flip ? [pool[0], pool[1], pool[3]][k % 3] : pool[k])(k), flip ? GY + 45 : GY + 78, flip ? 0.84 : 1, flip); }
    }
    if (f.rain) s += `<g opacity=".75">${A.drops(W, 346, 54)}</g>`;
    if (f.haze) s += `<rect width="${W}" height="346" fill="#cdb48a" opacity=".38"/>`;
    return { svg: s, f, o };
  }

  // in words, for the caption and for screen readers
  function words(st, f) {
    const w = f.flood ? 'The street is flooded.' : f.haze ? 'Haze hangs over the city.' : f.hot ? 'Weeks without rain.' : f.rain ? 'It is raining.' : 'A sunny day.';
    const p = [w]; if (f.fest) p.push(FEST[f.fest] + '.'); if (f.pandemic) p.push('Few people go out during the pandemic.'); if (f.recession) p.push('Some shops have closed.');
    p.push(f.last ? (f.joined ? F.n(f.joined, 'new customer') + ' last month.' : 'No new customers last month.') : 'The door opens for the first time.'); if (f.backlog) p.push('Some people are cross: their claims are waiting.');
    return p.join(' ');
  }

  // the levels at which the office gets an upgrade
  let officeLevels = null;
  function officeUpgradeLevels() {
    if (officeLevels) return officeLevels;
    officeLevels = [];
    for (let l = 2; l <= IT.CONFIG.ladder.maxLevel; l++) IT.ladder.rewardsAt(l).forEach(r => { if (r.kind === 'office') officeLevels.push(l); });
    return officeLevels;
  }

  // the big picture at the top of the Dashboard
  function card(app) {
    const st = app.state, x = scene(st), f = x.f, os = f.os, nl = os.next ? officeUpgradeLevels()[os.next.at - 1] : null, boost = Math.round(os.i * (IT.CONFIG.ladder.officeStageNewBiz || 0) * 100);
    const spot = (scr, label, X, Y, w, h) => `<g class="spot" role="button" tabindex="0" data-action="go" data-screen="${scr}" aria-label="${label}"><title>${label}</title><rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="8" fill="transparent"/></g>`;
    return `<section class="card street-card office-card" aria-label="Your office">
      <div class="street-wrap"><svg class="street${os.i >= 2 ? ' tall' : os.i ? ' mid' : ''}" viewBox="0 0 ${W} 346" preserveAspectRatio="xMidYMax slice" role="group" aria-label="Your street: ${F.esc(words(st, f))}">${x.svg}
        ${spot('office', 'Your office: step inside', x.o.x, x.o.y, x.o.w, GY - x.o.y)}${spot('claims', 'The workshop: open the Claims desk', 196, 134, 118, 126)}${spot('policies', 'Customers at the door: open the Policy register', x.o.x + x.o.w + 2, GY - 24, 120, 48)}</svg></div>
      <div class="street-cap"><div><b>${F.esc(os.name)}</b> <span class="muted">&middot; ${F.num(f.staff)} staff &middot; ${F.n(f.pol, 'customer')}</span><br><span class="small">${F.esc(words(st, f))}</span></div>
        <div class="street-next small muted">${os.next ? `Next office: ${F.esc(os.next.name.toLowerCase())}${nl ? ' at level ' + nl : ''}` : 'The tallest building in Johor Bahru'}${boost ? `<br>A bigger name: +${boost}% new customers` : ''}</div>
        <button class="btn small primary" data-action="go" data-screen="office">Step inside</button>${st.history.months.length ? '<button class="btn small" data-action="watch-month">&#9654; Watch last month</button>' : ''}</div></section>`;
  }

  const picture = st => `<svg class="street" viewBox="0 0 ${W} 346" role="img" aria-label="${F.esc(words(st, facts(st)))}">${scene(st).svg}</svg>`;
  IT.ui.street = { picture, officeLevels: officeUpgradeLevels, card, scene, facts, words, FEST };
})(globalThis.IT = globalThis.IT || {});
