/* =====================================================================
   ART - small cartoon figures and claim scenes, drawn in code
   (iteration 35). Same style as the news comics: thick dark outlines,
   flat bright colours. Used by the street on the Dashboard, by "watch
   the month" and by the claim stories.
   IT.ui.art.person / car / lorry / bus / moto ...  -> bits of SVG
   IT.ui.art.scene(claim)                           -> a claim as a small moving picture
   ===================================================================== */
(function (IT) {
  'use strict';
  const INK = '#161616';
  const SKIN = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
  const HAIR = ['#2b1d14', '#111111', '#3a2a1e', '#6b4a2b', '#8a8a8a'];
  const SHIRT = ['#e2231a', '#1f6fb5', '#2e9b6a', '#7a4fb0', '#d9822b', '#00796b', '#f2c200', '#d6417b'];
  const hash = n => { let h = (Math.floor(n) * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
  const at = (a, h) => a[h % a.length];
  const E = (tag, a, fill, w) => `<${tag} ${a} fill="${fill}" stroke="${INK}" stroke-width="${w || 2}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const N = (tag, a, fill) => `<${tag} ${a} fill="${fill}"/>`;
  const L = (d, w, c) => `<path d="${d}" fill="none" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const R = (x, y, w, h, f, extra, sw) => E('rect', `x="${x}" y="${y}" width="${w}" height="${h}" ${extra || ''}`, f, sw);
  const C = (x, y, r, f, sw) => E('circle', `cx="${x}" cy="${y}" r="${r}"`, f, sw);
  const T = (x, y, t, size, c, extra) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${c || INK}" ${extra || ''}>${t}</text>`;
  const G = (x, y, s, inner, cls, style) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><g ${cls ? `class="${cls}"` : ''} ${style ? `style="${style}"` : ''}>${inner}</g></g>`;

  // A small person, about 52 units tall, feet at (0, 0).
  // o: { seed, walk, sad, happy, umbrella, mask, prop, still }
  function person(o) {
    o = o || {};
    const h = hash((o.seed || 1) + 11), k = o.look, skin = k ? SKIN[k.skin] : at(SKIN, h), hair = (k && k.hair) || at(HAIR, h >>> 4), shirt = o.shirt || (k && k.shirt) || at(SHIRT, h >>> 8), tudung = k ? k.tudung : !o.noTudung && (h >>> 12) % 4 === 0, long = k ? !!k.long : !tudung && (h >>> 15) % 3 === 0;
    const legs = `<g class="${o.walk ? 'leg-a' : ''}">${R(-6, -16, 5, 16, '#3a4a5a')}</g><g class="${o.walk ? 'leg-b' : ''}">${R(1, -16, 5, 16, '#3a4a5a')}</g>`;
    const mouth = o.mask ? R(-5, -43, 10, 6, '#e8f4ff', 'rx="2"', 1.4) : o.sad ? L('M-3 -39 Q0 -42 3 -39', 1.6) : L('M-3 -41 Q0 -38 3 -41', 1.6);
    return (long ? E('path', 'd="M-9 -46 Q-11 -30 -7 -27 L7 -27 Q11 -30 9 -46 Z"', hair) : '')
      + legs + E('path', 'd="M-8 -14 L-9 -30 Q-8 -35 0 -35 Q8 -35 9 -30 L8 -14 Z"', shirt)
      + (o.arms === 'up' ? L('M-8 -31 L-14 -42 M8 -31 L14 -42', 4, INK) + L('M-8 -31 L-14 -42 M8 -31 L14 -42', 2, skin) : L('M-8 -31 L-11 -20 M8 -31 L11 -20', 4) + L('M-8 -31 L-11 -20 M8 -31 L11 -20', 2, skin))
      + (tudung ? E('path', 'd="M-11 -42 Q-11 -55 0 -55 Q11 -55 11 -42 Q12 -32 6 -29 L-6 -29 Q-12 -32 -11 -42 Z"', (k && k.tudung) || at(SHIRT, h >>> 18)) + C(0, -43, 6.5, skin, 1.4) : C(0, -44, 8.5, skin) + E('path', 'd="M-8.5 -45 Q-9 -55 0 -55 Q9 -55 8.5 -45 Q4 -50 -8.5 -45 Z"', hair))
      + `<circle cx="-3" cy="-44" r="1.2" fill="${INK}"/><circle cx="3" cy="-44" r="1.2" fill="${INK}"/>` + mouth
      + (o.umbrella ? L('M11 -22 L11 -62', 2) + E('path', 'd="M-9 -60 Q11 -84 31 -60 Q26 -64 21 -60 Q16 -64 11 -60 Q6 -64 1 -60 Q-4 -64 -9 -60 Z"', at(SHIRT, h >>> 20)) : '')
      + (o.prop || '');
  }

  // a thief: black clothes and a full mask, so it could be anyone
  const thief = prop => R(-6, -16, 5, 16, '#222') + R(1, -16, 5, 16, '#222') + E('path', 'd="M-8 -14 L-9 -30 Q-8 -35 0 -35 Q8 -35 9 -30 L8 -14 Z"', '#3b3b46') + L('M-8 -31 L-12 -20 M8 -31 L12 -20', 3.5)
    + C(0, -44, 8.5, '#2c2c34') + E('path', 'd="M-7 -47 Q0 -50 7 -47 Q7 -42 0 -42 Q-7 -42 -7 -47 Z"', '#fff', 1.4) + `<circle cx="-3" cy="-45" r="1.5" fill="${INK}"/><circle cx="3" cy="-45" r="1.5" fill="${INK}"/>` + (prop || '');

  const wheel = (x, y, r) => `<g class="wheel">${C(x, y, r, '#2b2b2b')}${N('circle', `cx="${x}" cy="${y}" r="${r * 0.42}"`, '#d9dde2')}</g>`;
  // vehicles face right, wheels on y = 0
  const car = (col, o) => { o = o || {}; return E('path', 'd="M-34 -6 L-34 -16 Q-33 -20 -26 -21 L-16 -33 Q-14 -35 -10 -35 L12 -35 Q16 -35 18 -33 L27 -21 L33 -19 Q36 -17 36 -12 L36 -6 Z"', col)
    + E('path', 'd="M-20 -21 L-12 -31 L-1 -31 L-1 -21 Z M3 -21 L3 -31 L12 -31 L20 -21 Z"', '#bfe6ff', 1.6) + (o.dent ? L('M28 -18 L22 -12 L29 -9 L24 -5', 2) : N('rect', 'x="32" y="-16" width="4" height="4"', '#ffe14d')) + wheel(-19, -5, 6.5) + wheel(20, -5, 6.5); };
  const moto = (col, seed) => G(-2, -8, 0.8, person({ seed, noTudung: true }).replace(/<g class="[^"]*"><rect[^>]*><\/g>/g, '')) + E('path', 'd="M-18 -10 Q-8 -20 6 -15 L14 -24 L18 -22 L14 -10 Z"', col) + C(-1, -45, 7, col) + wheel(-14, -5, 6) + wheel(17, -5, 6);
  const lorry = (col, text, flip) => R(-52, -48, 66, 40, '#fff') + (text ? (flip ? `<g transform="translate(-19 0) scale(-1 1)">${T(0, -24, text, 13, col)}</g>` : T(-19, -22, text, text.length < 3 ? 26 : 13, col)) : N('rect', 'x="-51" y="-34" width="64" height="9"', col)) + E('path', 'd="M16 -38 L34 -38 L42 -22 L42 -8 L16 -8 Z"', col) + E('path', 'd="M21 -34 L32 -34 L37 -23 L21 -23 Z"', '#bfe6ff', 1.6) + wheel(-38, -5, 7) + wheel(-20, -5, 7) + wheel(30, -5, 7);
  const bus = () => R(-58, -46, 112, 40, '#ffd23f', 'rx="5"') + [0, 1, 2, 3, 4].map(i => R(-52 + i * 20, -40, 16, 14, '#bfe6ff', '', 1.6)).join('') + N('rect', 'x="-57" y="-20" width="110" height="5"', '#e2231a') + wheel(-36, -5, 7) + wheel(34, -5, 7);
  const boat = (col) => E('path', 'd="M-36 -10 L40 -10 L28 4 L-26 4 Z"', col || '#e2231a') + L('M4 -10 L4 -30', 2.5);
  const tree = (h) => E('path', `d="M-4 0 Q-2 ${-h * 0.5} 2 ${-h} L7 ${-h} Q4 ${-h * 0.5} 5 0 Z"`, '#a5713d') + [[-26, 8], [-22, -10], [-4, -20], [18, -16], [30, 4]].map(([x, y]) => E('path', `d="M4 ${-h} Q${x * 0.6} ${-h + y - 12} ${x} ${-h + y} Q${x * 0.5} ${-h + y - 2} 4 ${-h} Z"`, '#3aa655', 1.6)).join('');
  const cloud = (c) => N('path', 'd="M-34 8 Q-38 -6 -22 -8 Q-16 -24 2 -18 Q18 -26 24 -10 Q40 -8 36 8 Z"', c || '#ffffff');
  const flame = (x, y, s) => G(x, y, s, E('path', 'd="M0 0 Q-16 -4 -13 -20 Q-10 -14 -7 -18 Q-8 -32 3 -40 Q2 -30 9 -24 Q16 -14 10 -4 Q6 0 0 0 Z"', '#ff7a1f') + N('path', 'd="M0 -1 Q-7 -4 -5 -13 Q-1 -11 1 -20 Q8 -12 5 -4 Q3 -1 0 -1 Z"', '#ffe14d'), 'flick');
  const smoke = (x, y) => [0, 1, 2].map(i => `<g class="puff" style="animation-delay:${-i * 0.9}s">${N('circle', `cx="${x + i * 5}" cy="${y}" r="${9 + i * 2}"`, '#4b4f5c')}</g>`).join('');
  const drops = (w, h, n) => `<g class="rainfall" style="--h:${h}px">${Array.from({ length: n }, (_, i) => L(`M${(i * 53) % w} ${(i * 37) % h} l-4 14`, 1.8, '#9fd8ff')).join('')}${Array.from({ length: n }, (_, i) => L(`M${(i * 53) % w} ${((i * 37) % h) - h} l-4 14`, 1.8, '#9fd8ff')).join('')}</g>`;
  const boom = (x, y, s) => { let d = ''; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, q = i % 2 ? 11 : 20; d += (i ? 'L' : 'M') + (q * Math.cos(a)).toFixed(1) + ' ' + (q * Math.sin(a)).toFixed(1); } return G(x, y, s || 1, E('path', `d="${d}Z"`, '#ffe14d') + E('path', `d="${d}Z" transform="scale(.5)"`, '#ff7a1f', 1.5), 'pop'); };

  // ---------------- claim scenes, 240 x 140 ----------------
  const house = (x, y, w, h, wall, roof) => R(x, y - h, w, h, wall) + E('path', `d="M${x - 8} ${y - h} L${x + w / 2} ${y - h - 30} L${x + w + 8} ${y - h} Z"`, roof) + R(x + w * 0.12, y - h * 0.7, w * 0.24, h * 0.32, '#bfe6ff', '', 1.6) + R(x + w * 0.58, y - h * 0.62, w * 0.26, h * 0.62, '#8a5a2b', '', 1.6);
  const factory = (x, y) => E('path', `d="M${x} ${y} L${x} ${y - 46} L${x + 30} ${y - 62} L${x + 30} ${y - 46} L${x + 60} ${y - 62} L${x + 60} ${y - 46} L${x + 96} ${y - 46} L${x + 96} ${y} Z"`, '#9fb6cd') + R(x + 76, y - 84, 14, 40, '#7d93ab') + [10, 38, 66].map(d => R(x + d, y - 34, 16, 12, '#bfe6ff', '', 1.5)).join('');
  const bg = (sky, ground) => N('rect', 'width="240" height="140"', sky) + E('rect', 'x="-4" y="112" width="248" height="40"', ground || '#7f8a94');
  const me = (c, x, y, s, o) => G(x, y, s || 1, person(Object.assign({ seed: c.id }, o)), o && o.cls);
  const water = (y, c) => `<g class="bob">${E('path', `d="M-20 ${y} q15 -9 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V160 H-20 Z"`, c || '#2f8fe0')}</g>`;
  const say = (x, y, t, w) => R(x - (w || 46) / 2, y - 13, w || 46, 20, '#fff', 'rx="9"') + T(x, y + 1.5, t, 11);
  const VCOL = ['#ef3e36', '#1f6fb5', '#f2c200', '#e8eaed', '#2e9b6a'];
  const own = c => at(VCOL, hash(c.id + 5));
  const isMoto = c => c.p === 'moto', isBig = c => c.p === 'fleet' || c.p === 'git';
  const veh = (c, o) => isMoto(c) ? moto(own(c), c.id) : isBig(c) ? lorry('#1f6fb5') : car(own(c), o);

  const words = c => IT.ui.stories && c.cause ? IT.ui.stories.sentence(c) : '';   // what the story says, so the picture matches

  const SCENES = {
    crash: c => bg('#9be1ff') + L('M0 126 H240', 3, '#fff') + G(78, 122, 1, veh(c, { dent: 1 }), 'ram-r') + G(172, 122, 1, `<g transform="scale(-1 1)">${/lorry|truck/.test(words(c)) && !isBig(c) ? lorry('#2e9b6a') : car('#c9ced4', { dent: 1 })}</g>`, 'ram-l') + boom(124, 92, 1.15) + T(124, 30, 'BANG!', 22, '#e2231a', 'stroke="#fff" stroke-width="4" paint-order="stroke"'),
    windscreen: c => bg('#9be1ff') + G(120, 124, 1.9, car(own(c))) + L('M126 72 l8 8 l-4 6 l10 6 M134 80 l12 -4 M130 86 l-9 4', 2.4) + G(152, 66, 1, C(0, 0, 5, '#8a8f96'), 'hop') + T(190, 44, 'CRACK!', 16, '#e2231a'),
    theft: c => bg('#4a4a78', '#3a3a52') + C(204, 28, 13, '#fff3b0') + G(96, 122, 1.15, veh(c), 'creep') + G(176, 122, 1, thief(), 'creep') + say(60, 46, 'My car!'.replace('car', isMoto(c) ? 'bike' : isBig(c) ? 'lorry' : 'car'), 58),
    carfire: c => bg('#ffb36b') + G(120, 122, 1.4, veh(c)) + flame(138, 82, 1) + flame(116, 80, 0.8) + smoke(130, 40) + me(c, 34, 124, 1, { sad: 1, arms: 'up' }),
    bump: c => bg('#cfe6d5') + G(80, 122, 1.1, car(own(c)), 'ram-r') + (/another car|parked/.test(words(c)) ? G(164, 122, 1.1, car('#c9ced4', { dent: 1 })) + boom(121, 98, 0.8) : R(160, 50, 56, 62, '#f7c65a') + R(152, 40, 72, 14, '#e0452b') + boom(140, 94, 0.9)) + say(188, 26, 'Hey!'),
    skid: c => bg('#a8c6dd') + drops(240, 112, 16) + L('M20 128 Q70 112 110 128', 3, '#444') + G(150, 124, 1.2, `<g transform="rotate(-14)">${isMoto(c) ? moto(own(c), c.id) : car(own(c))}</g>`, 'shake') + T(62, 40, 'SCREECH!', 15, '#e2231a'),
    hurt: c => bg('#ffe9c7') + R(40, 78, 126, 34, '#fff') + R(30, 60, 12, 52, '#8a5a2b') + G(92, 82, 0.95, `<g transform="rotate(-90)">${person({ seed: c.id, sad: 1 })}</g>`) + R(112, 60, 46, 15, '#fff', 'rx="7"') + L('M120 60 v15 M132 60 v15 M144 60 v15', 1.4, '#9aa5b1') + G(200, 112, 1, person({ seed: c.id + 9, shirt: '#ffffff', prop: T(0, -20, '+', 13, '#e2231a') })) + say(122, 34, 'Ouch!'),
    hospital: c => bg('#cdeffc', '#9fb6cd') + R(70, 30, 100, 82, '#fff') + R(106, 38, 28, 24, '#e2231a') + T(120, 57, '+', 24, '#fff') + [78, 148].map(x => R(x, 70, 16, 14, '#bfe6ff', '', 1.5)).join('') + R(108, 82, 24, 30, '#9be1ff', '', 1.6) + me(c, 40, 124, 1, { sad: 1 }) + G(200, 124, 0.9, lorry('#e2231a', '+'), 'creep'),
    mosquito: c => bg('#d5efb0', '#6b8f3a') + me(c, 70, 124, 1.35, { sad: 1 }) + G(160, 62, 1.3, E('ellipse', 'cx="0" cy="0" rx="17" ry="6"', '#333') + C(-19, 0, 5, '#333') + L('M-23 2 L-36 10 M-4 5 L-10 18 M4 5 L4 18 M10 4 L16 17', 1.8) + E('path', 'd="M0 -5 Q-12 -26 6 -24 Q12 -14 0 -5 Z"', '#d9f3ff', 1.5), 'hover') + T(176, 24, 'BZZZ', 15, '#7a1f1f'),
    fire: c => bg('#ffb36b') + house(60, 112, 100, 56, '#f7c65a', '#e0452b') + flame(84, 74, 1.1) + flame(130, 72, 0.9) + flame(108, 44, 1.1) + smoke(120, 24) + me(c, 200, 124, 1, { sad: 1, arms: 'up' }),
    factoryfire: c => bg('#ffb36b') + factory(46, 112) + flame(66, 66, 1.2) + flame(100, 62, 1.4) + flame(128, 68, 1) + smoke(130, 24) + G(200, 124, 0.85, `<g transform="scale(-1 1)">${lorry('#e2231a', 'BOMBA', true)}</g>`, 'ram-l'),
    explode: c => bg('#ff9f43') + factory(70, 112) + boom(114, 58, 2.6) + T(116, 26, 'BOOM!', 24, '#fff', 'stroke="#161616" stroke-width="5" paint-order="stroke"'),
    pipe: c => bg('#e6f0f7', '#c9b79c') + R(24, 20, 14, 60, '#9aa5b1') + G(38, 60, 1, L('M0 0 q22 -8 34 14 M0 5 q20 2 26 26 M0 -4 q26 -14 44 2', 4, '#2f8fe0'), 'shake') + water(118) + me(c, 150, 122, 1.2, { sad: 1, arms: 'up' }) + say(196, 40, 'Help!'),
    burglar: c => bg('#4a4a78', '#3a3a52') + house(40, 112, 104, 58, '#d9a86b', '#7a3a2a') + G(182, 124, 1.1, thief(C(16, -20, 11, '#a5713d') + T(16, -16, 'RM', 8, '#fff')), 'creep') + C(214, 24, 11, '#fff3b0'),
    storm: c => bg('#5b6782') + G(60, 26, 1.3, cloud('#8fa3b8')) + G(170, 22, 1.5, cloud('#8fa3b8')) + drops(240, 112, 18) + `<g class="flash-bolt">${E('path', 'd="M186 34 l-12 26 l10 0 l-8 26 l24 -36 l-11 0 l9 -16 Z"', '#ffe14d')}</g>` + house(44, 112, 96, 52, '#f7c65a', '#e0452b') + G(150, 40, 1, `<g transform="rotate(24)">${R(-20, -4, 40, 9, '#e0452b')}</g>`, 'hop'),
    flood: c => bg('#7f93ad') + drops(240, 112, 16) + house(60, 128, 104, 44, '#f7c65a', '#e0452b') + G(112, 58, 0.9, person({ seed: c.id, sad: 1, arms: 'up' })) + water(100) + G(206, 108, 0.7, boat('#ff7a1f') + G(-8, -8, 0.8, person({ seed: 9, shirt: '#ff7a1f' })), 'bob') + say(168, 30, 'Tolong!', 56),
    plane: c => bg('#9be1ff', '#c9ced4') + G(150, 48, 1, E('path', 'd="M-50 4 Q-40 -10 34 -9 Q54 -7 54 2 Q52 9 34 10 L-44 10 Z"', '#fff') + E('path', 'd="M-46 0 L-62 -24 L-48 -24 L-28 -6 Z"', '#e2231a') + E('path', 'd="M-2 6 L-24 28 L-8 28 L20 8 Z"', '#c9ced4') + [0, 1, 2, 3, 4].map(i => N('circle', `cx="${-16 + i * 11}" cy="-1" r="2.4"`, '#1f6fb5')).join(''), 'hover') + me(c, 56, 124, 1.1, { sad: 1 }) + R(72, 100, 26, 22, '#7a4fb0') + L('M80 100 v-8 h10 v8', 2) + say(66, 42, 'Oh no!', 54),
    ship: c => bg('#9be1ff', '#2f8fe0') + G(120, 104, 1.15, E('path', 'd="M-80 -20 L84 -20 L66 10 L-66 10 Z"', '#c2342b') + ['#1f6fb5', '#2e9b6a', '#f2c200'].map((k, i) => R(-56 + i * 32, -38, 30, 18, k)).join('') + R(46, -52, 24, 32, '#fff'), 'bob') + G(70, 52, 1, `<g transform="rotate(26)">${R(-15, -9, 30, 18, '#ff7a1f')}</g>`, 'hop') + water(112, '#1f7fd1'),
    site: c => bg('#ffd59a', '#b08a5a') + E('path', 'd="M50 112 L62 26 L70 26 L82 112 Z"', '#ffd23f') + R(40, 20, 122, 9, '#ffd23f') + L('M140 29 V62', 2) + G(140, 70, 1, R(-16, -8, 32, 14, '#8a8f96'), 'swing') + R(158, 66, 56, 46, '#c9ced4') + L('M158 82 h56 M158 98 h56 M176 66 v46 M196 66 v46', 1.6) + boom(140, 104, 0.9) + T(196, 48, 'CRASH!', 15, '#e2231a'),
    worker: c => bg('#e3ebf2', '#b7a58c') + factory(130, 112) + G(76, 122, 1.25, person({ seed: c.id, sad: 1, shirt: '#ff7a1f', noTudung: true, prop: E('path', 'd="M-10 -48 Q0 -64 10 -48 Z"', '#ffd23f') + R(4, -30, 13, 8, '#fff', 'rx="3"', 1.5) })) + say(66, 38, 'Aduh!'),
    farm: c => bg('#ffe08a', '#b98a4a') + C(204, 28, 15, '#ff9f1a') + [30, 74, 156, 200].map((x, i) => G(x, 116, 0.8, L('M0 0 Q4 -14 -2 -26', 3, '#7a5a1f') + E('path', 'd="M-2 -26 q-16 2 -18 16 q12 -2 18 -16 M-2 -26 q14 0 18 14 q-12 0 -18 -14"', '#b5a13a', 1.5), i % 2 ? 'swing' : '')).join('') + me(c, 116, 124, 1.2, { sad: 1 }) + say(116, 34, 'My crop!', 62),
    palmfire: c => bg('#ffb36b', '#8a7a3a') + G(56, 116, 1, tree(64)) + G(168, 116, 1, tree(74)) + flame(58, 62, 1) + flame(110, 116, 1.4) + flame(176, 56, 1.2) + smoke(120, 26) + me(c, 214, 126, 0.95, { sad: 1 }),
    fish: c => bg('#bfe3f7', '#6b8f3a') + E('ellipse', 'cx="136" cy="112" rx="92" ry="22"', '#2f8fe0') + [[104, 106], [146, 116], [184, 106]].map(([x, y], i) => G(x, y, 1, `<g transform="rotate(180)">${E('ellipse', 'cx="0" cy="0" rx="13" ry="6"', '#ff9f43', 1.6)}${E('path', 'd="M12 0 L21 -6 L21 6 Z"', '#ff9f43', 1.6)}</g>`, i % 2 ? 'bob' : 'hover')).join('') + me(c, 28, 122, 1.1, { sad: 1 }),
    chicken: c => bg('#d5efb0', '#b98a4a') + R(120, 44, 104, 68, '#c2563a') + E('path', 'd="M112 46 L172 16 L232 46 Z"', '#7a3a2a') + R(156, 72, 32, 40, '#4a3a2e') + [[74, 122, 0], [104, 124, 1], [142, 126, 0], [200, 124, 1]].map(([x, y, k]) => G(x, y, 1, E('path', 'd="M-12 -6 Q-14 -18 -2 -16 L4 -24 Q12 -26 11 -16 Q12 -4 0 -3 Q-10 -2 -12 -6 Z"', '#fff', 1.7) + E('path', 'd="M11 -20 l7 2 l-7 3 Z"', '#ff9f1a', 1.3) + E('path', 'd="M3 -24 q1 -6 4 -2 q3 -5 4 1"', '#e2231a', 1.3) + L('M5 -21 l3 2 M8 -21 l-3 2 M-3 -3 v4 M2 -3 v4', 1.3), k ? 'hop' : 'bob')).join('') + me(c, 28, 124, 1.15, { sad: 1 }) + say(62, 34, 'They look ill!', 84),
    boat: c => bg('#5b6782', '#1f5fa0') + drops(240, 100, 12) + G(120, 92, 1.5, `<g transform="rotate(-12)">${boat('#e2231a')}${G(-12, -8, 0.7, person({ seed: c.id, sad: 1, arms: 'up' }))}</g>`, 'bob') + water(100, '#1f7fd1') + `<g class="flash-bolt">${E('path', 'd="M196 10 l-10 22 l8 0 l-7 20 l20 -28 l-9 0 l8 -14 Z"', '#ffe14d')}</g>`,
    boxes: c => bg('#d8dee5', '#a8a295') + R(20, 26, 200, 86, '#c7b299') + E('path', 'd="M12 28 L120 4 L228 28 Z"', '#8a5a2b') + [[50, 92], [74, 92], [62, 72], [150, 92]].map(([x, y]) => R(x, y, 22, 20, '#d9a86b', '', 1.6)).join('') + G(188, 122, 1.05, thief(R(8, -34, 18, 16, '#d9a86b')), 'creep'),
    lorrycrash: c => bg('#9be1ff') + G(104, 118, 1.4, `<g transform="rotate(-10)">${lorry('#1f6fb5')}</g>`, 'shake') + [[190, 116], [212, 120], [176, 122]].map(([x, y]) => G(x, y, 1, R(-9, -14, 18, 14, '#d9a86b', '', 1.6), 'hop')).join('') + T(196, 44, 'CRUNCH!', 15, '#e2231a'),
    slip: c => bg('#fff0d6', '#e3d4bd') + R(16, 26, 54, 86, '#c2563a') + E('ellipse', 'cx="146" cy="122" rx="46" ry="8"', '#9fd8ff') + G(146, 110, 1.15, `<g transform="rotate(-64)">${person({ seed: c.id, sad: 1, arms: 'up' })}</g>`, 'shake') + G(202, 122, 1, E('path', 'd="M-10 0 L0 -34 L10 0 Z"', '#ffd23f') + T(0, -8, '!', 16)) + T(120, 34, 'WHOOPS!', 17, '#e2231a'),
    computer: c => bg('#3a3a5a', '#5a4a3a') + R(70, 26, 100, 66, '#22222e', 'rx="5"') + `<g class="flash-bolt">${R(78, 34, 84, 50, '#7a0f0f')}${C(120, 54, 12, '#fff', 1.6)}${N('circle', 'cx="115" cy="53" r="3"', INK)}${N('circle', 'cx="125" cy="53" r="3"', INK)}${R(114, 62, 12, 7, '#fff', '', 1.6)}</g>` + R(110, 92, 20, 20, '#22222e') + me(c, 36, 124, 1.05, { sad: 1, arms: 'up' }) + T(204, 60, 'LOCKED!', 14, '#ffe14d'),
    paper: c => bg('#e9dcc4', '#8a5a2b') + R(84, 24, 70, 84, '#fff') + [38, 50, 62, 74].map(y => L(`M94 ${y} h${44 + (y % 3) * 5}`, 2.4, '#9aa5b1')).join('') + G(134, 92, 1, `<g transform="rotate(-14)">${R(-24, -10, 48, 20, 'none', '', 3).replace(INK, '#e2231a')}${T(0, 5, 'UNPAID', 11, '#e2231a')}</g>`, 'pop') + me(c, 40, 124, 1.1, { sad: 1 }) + me({ id: c.id + 7 }, 202, 124, 1.1, { sad: 1 }),
    closed: c => bg('#a9b4c2') + R(60, 34, 120, 78, '#e0a060') + R(54, 22, 132, 18, '#e2231a') + R(76, 50, 88, 62, '#8a8f96') + L('M76 62 h88 M76 74 h88 M76 86 h88 M76 98 h88', 1.8, '#5d6670') + G(120, 78, 1, R(-32, -11, 64, 22, '#fff', 'rx="3"') + T(0, 6, 'CLOSED', 14, '#e2231a'), 'swing') + me(c, 212, 124, 1.05, { sad: 1 }),
    sick: c => bg('#d9f1e8', '#c9b79c') + R(66, 84, 128, 28, '#fff') + R(188, 62, 10, 50, '#8a5a2b') + G(152, 86, 1.05, `<g transform="rotate(90)">${person({ seed: c.id, sad: 1 })}</g>`) + R(40, 82, 18, 30, '#d9822b') + R(44, 72, 10, 10, '#fff') + T(120, 40, 'ACHOO!', 18, '#e2231a')
  };
  // which scene tells which cause
  const CAUSE = [
    [/windscreen/i, 'windscreen'], [/flood on site|structural collapse|crane|excavator|third-party damage|fall from height/i, 'site'], [/pond|prawn|fish|disease loss|water pollution/i, 'fish'],
    [/boat|at sea|nets/i, 'boat'], [/crop flood|flood|water damage/i, 'flood'], [/container|cargo damage|storm damage at port|theft at port/i, 'ship'], [/cargo-vehicle|lorry accident|hijack|handling/i, 'lorrycrash'], [/cargo theft|stock theft|theft of equipment/i, 'boxes'],
    [/skid/i, 'skid'], [/collision|staged/i, 'crash'], [/burglary/i, 'burglar'], [/theft/i, 'theft'], [/shut|grid|power failure|supplier/i, 'closed'], [/estate fire|lightning/i, 'palmfire'], [/factory fire|warehouse fire/i, 'factoryfire'], [/explosion/i, 'explode'], [/fire/i, 'fire'],
    [/burst pipe/i, 'pipe'], [/crop|pest/i, 'farm'], [/storm|wind|roof/i, 'storm'], [/flight|baggage|trip|overseas medical/i, 'plane'], [/dengue/i, 'mosquito'], [/respiratory|pandemic/i, 'sick'], [/hospital|surgery|cancer/i, 'hospital'],
    [/occupational|workplace|machinery/i, 'worker'], [/vehicle damage|property damage/i, 'bump'], [/slip|event|signboard|furniture/i, 'slip'], [/injury|fracture|disability|negligence|poison|contaminated/i, 'hurt'], [/ransom|data|hack|website/i, 'computer'],
    [/bust|late|default|mistake|error|advice|ruling|recall|shared/i, 'paper']];
  function kindOf(c) {
    if (c.p === 'moto' && /rider|skid/i.test(c.cause)) return 'skid';
    if (/^(car|tcar|tpo|fleet)$/.test(c.p) && /^fire$/i.test(c.cause)) return 'carfire';
    if (c.p === 'stock' && c.item < 2 && !/flood|water/i.test(c.cause)) return 'chicken';   // chicken farms, not fish ponds
    if (c.p === 'pi' && !/medical/i.test(c.cause)) return 'paper';
    const m = CAUSE.find(([re]) => re.test(c.cause || ''));
    return m ? m[1] : 'paper';
  }
  // A claim as a small moving picture. The story in words always stands next to it, so it is hidden from screen readers.
  // someone you know: at the coffee shop, in your office, or with a school class
  function meet(id, where) {
    const out = !where || where === 'calm';
    const p = IT.people.find(id); if (!p) return '';
    const table = R(92, 84, 70, 7, '#e8d3b0') + L('M127 91 V114', 4) + G(112, 84, 0.8, R(-7, -14, 14, 14, '#fff', 'rx="2"', 1.6) + `<g class="puff">${L('M-2 -18 q3 -5 0 -9', 1.8, '#9aa5b1')}</g>`) + G(144, 84, 0.8, R(-7, -14, 14, 14, '#c98a4b', 'rx="2"', 1.6));
    return `<svg class="scene wide" viewBox="0 0 240 140" aria-hidden="true" focusable="false">${N('rect', 'width="240" height="140"', out ? '#ffe9b8' : '#e3ecf5') + R(-4, 112, 248, 40, out ? '#c9a27a' : '#b8c4d0') + R(14, 14, 212, 20, out ? '#a33a1f' : '#1f5fa8') + T(120, 29, out ? 'KOPITIAM' : 'YOUR OFFICE', 13, '#fff') + [34, 186].map(x => R(x, 48, 24, 26, '#bfe6ff', 'rx="9"', 1.6)).join('') + G(66, 124, 1.35, person({ seed: 5, look: p.look, happy: 1, arms: 'up' }), 'bobble') + (where === 'class' ? [98, 122, 146].map((x, i) => G(x, 126, 0.85, person({ seed: 40 + i * 3, happy: 1, arms: i === 1 ? 'up' : '' }), i === 1 ? 'hop' : 'bobble')).join('') : table) + G(190, 124, 1.35, person({ seed: 21, shirt: '#1f5fa8', noTudung: true, happy: 1 }))}</svg>`;
  }

  function scene(c, cls, kind) {
    const k = kind || kindOf(c);
    return `<svg class="scene ${cls || ''}" viewBox="0 0 240 140" aria-hidden="true" focusable="false">${SCENES[k](c)}</svg>`;
  }

  IT.ui = IT.ui || {};
  IT.ui.art = { INK, SHIRT, hash, thief, wheel, house, at, E, N, L, R, C, T, G, person, car, moto, lorry, bus, boat, tree, cloud, flame, smoke, drops, boom, scene, meet, kindOf, SCENES };
})(globalThis.IT = globalThis.IT || {});
