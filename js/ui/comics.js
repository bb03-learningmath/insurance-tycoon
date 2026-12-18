/* =====================================================================
   COMICS - the bright, flat comic pictures for breaking news and good
   news: thick outlines, comic-book dots, speech bubbles and sound words,
   like the cartoon strip in a newspaper. All drawn in code (no picture
   files), so the game still works offline from the file.
   IT.ui.comics.url(id)  -> a picture to use in <img src="...">
   IT.ui.comics.alt(id)  -> what the picture shows, in words
   ===================================================================== */
(function (IT) {
  'use strict';
  const S = { o: '#161616', w: 5, sky: '#5ec8f2', cloud: '#8fa3b8', rain: '#e8f6ff', wall: '#f7c65a', roof: '#e0452b', win: '#bfe6ff', door: '#8a5a2b',
    skin: '#f1c27d', shirt: '#3aa655', water: '#1f7fd1', wave: '#9fd8ff', car: '#ef3e36', tyre: '#2b2b2b', ring: '#ff7a00',
    dusk: '#ff9f43', fac: '#8fb0d0', facD: '#5e7fa3', ground: '#5d6670', smoke: '#4b4f5c', f1: '#ff3b1f', f2: '#ff9f1a', f3: '#ffe14d',
    truck: '#e8302a', spray: '#bfe9ff', alley: '#7b6cf0', brick: '#6352d6', mask: '#151515', beanie: '#2c2c54', s1: '#f5f5f5', s2: '#262626',
    paper: '#ffffff', lens: '#d9f3ff', handle: '#7a4a1f', star: '#ffe14d', sign: '#ffffff' };
  function scenes(S) {
    // ---- more scenes (iteration 29): each one a single comic panel, 800 x 400 ----
    function more(S, E, N, car, waves, person) {
      const bg = c => N('rect', 'width="800" height="400"', c) + N('rect', 'width="800" height="400"', 'url(#dots)', 'opacity=".33"');
      const bubble = (x, y, w, text, tx, ty) => E('path', `d="M${x - w / 2} ${y} Q${x - w / 2} ${y - 26} ${x} ${y - 26} Q${x + w / 2} ${y - 26} ${x + w / 2} ${y} Q${x + w / 2} ${y + 24} ${x + 12} ${y + 24} L${tx} ${ty} L${x - 10} ${y + 24} Q${x - w / 2} ${y + 24} ${x - w / 2} ${y} Z"`, S.paper) + `<text x="${x}" y="${y + 8}" text-anchor="middle" class="sm">${text}</text>`;
      const sfx = (x, y, text, rot, size) => `<text x="${x}" y="${y}" text-anchor="middle" class="sfx" ${size ? `style="font-size:${size}px"` : ''} transform="rotate(${rot || -10} ${x} ${y})">${text}</text>`;
      const burst = (x, y, r, fill) => { let d = ''; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? r * 0.62 : r; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return E('path', `d="${d}Z"`, fill); };
      const head = (x, y, r, opts) => { const o = opts || {};
        return E('circle', `cx="${x}" cy="${y}" r="${r}"`, S.skin) + (o.hair !== false ? E('path', `d="M${x - r} ${y - 4} Q${x - r * 0.8} ${y - r * 1.25} ${x} ${y - r * 1.1} Q${x + r * 0.9} ${y - r * 1.25} ${x + r} ${y - 4} Q${x + r * 0.4} ${y - r * 0.7} ${x - r} ${y - 4} Z"`, '#3a2a1e') : '')
          + E('path', `d="M${x - r * 0.45} ${y - 2} q${r * 0.12} -${r * 0.16} ${r * 0.24} 0 M${x + r * 0.2} ${y - 2} q${r * 0.12} -${r * 0.16} ${r * 0.24} 0"`, 'none')
          + (o.mask ? E('path', `d="M${x - r * 0.75} ${y + 2} Q${x} ${y - 2} ${x + r * 0.75} ${y + 2} L${x + r * 0.6} ${y + r * 0.7} Q${x} ${y + r} ${x - r * 0.6} ${y + r * 0.7} Z"`, '#e8f4ff')
            : E('path', o.happy ? `d="M${x - r * 0.4} ${y + r * 0.35} Q${x} ${y + r * 0.85} ${x + r * 0.4} ${y + r * 0.35} Z"` : `d="M${x - r * 0.35} ${y + r * 0.55} Q${x} ${y + r * 0.25} ${x + r * 0.35} ${y + r * 0.55}"`, o.happy ? '#fff' : 'none')); };
      const body = (x, y, col) => E('path', `d="M${x - 30} ${y} L${x + 30} ${y} L${x + 38} ${y + 80} L${x - 38} ${y + 80} Z"`, col, true);
      const ground = (c, y) => E('rect', `x="-10" y="${y || 340}" width="820" height="${70 - ((y || 340) - 340)}"`, c || S.ground, true);
      const tag = (x, y, rot, text, col) => `<g transform="translate(${x} ${y}) rotate(${rot})">${E('path', 'd="M0 0 L190 0 L220 30 L190 60 L0 60 Z"', col || S.star)}${E('circle', 'cx="198" cy="30" r="7"', S.paper)}<text x="95" y="41" text-anchor="middle" class="tag">${text}</text></g>`;
      const arrow = (x1, y1, x2, y2, col) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 34;
        return E('path', `d="M${x1} ${y1} L${x2} ${y2}"`, 'none').replace('stroke-width="5"', 'stroke-width="18"') + E('path', `d="M${x2 + h * Math.cos(a)} ${y2 + h * Math.sin(a)} L${x2 + h * Math.cos(a + 2.3)} ${y2 + h * Math.sin(a + 2.3)} L${x2 + h * Math.cos(a - 2.3)} ${y2 + h * Math.sin(a - 2.3)} Z"`, col) + N('path', `d="M${x1} ${y1} L${x2} ${y2}"`, 'none', `stroke="${col}" stroke-width="9" stroke-linecap="round"`); };
      const skyline = (c, y) => [[40, 120], [130, 170], [230, 100], [330, 150], [440, 190], [560, 130], [650, 175], [740, 110]].map(([x, h], i) => E('rect', `x="${x - 40}" y="${(y || 340) - h}" width="${80 + (i % 2) * 10}" height="${h}"`, c, true) + Array.from({ length: Math.floor(h / 40) }, (_, k) => N('rect', `x="${x - 24}" y="${(y || 340) - h + 16 + k * 36}" width="14" height="16"`, '#ffe9a8') + N('rect', `x="${x + 6}" y="${(y || 340) - h + 16 + k * 36}" width="14" height="16"`, '#ffe9a8')).join('')).join('');
      const virus = (x, y, r) => Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return E('path', `d="M${x + r * Math.cos(a)} ${y + r * Math.sin(a)} L${x + r * 1.45 * Math.cos(a)} ${y + r * 1.45 * Math.sin(a)}"`, 'none') + E('circle', `cx="${x + r * 1.5 * Math.cos(a)}" cy="${y + r * 1.5 * Math.sin(a)}" r="${r * 0.18}"`, '#ff5a8a'); }).join('') + E('circle', `cx="${x}" cy="${y}" r="${r}"`, '#7ed957', true) + E('path', `d="M${x - r * 0.4} ${y - r * 0.1} l${r * 0.15} ${r * 0.15} M${x + r * 0.2} ${y - r * 0.1} l${r * 0.15} ${r * 0.15} M${x - r * 0.35} ${y + r * 0.4} Q${x} ${y + r * 0.2} ${x + r * 0.35} ${y + r * 0.4}"`, 'none');
      const lightning = (x, y, s) => E('path', `d="M${x} ${y} l${-30 * s} ${70 * s} l${24 * s} 0 l${-22 * s} ${70 * s} l${60 * s} ${-90 * s} l${-26 * s} 0 l${26 * s} ${-50 * s} Z"`, S.f3);
      const boat = (x, y, rot, s) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s || 1})">${E('path', 'd="M-120 0 L120 0 L90 50 L-90 50 Z"', '#e2231a', true)}${E('rect', 'x="-40" y="-60" width="80" height="60"', S.paper)}${E('rect', 'x="-28" y="-48" width="22" height="20"', S.win)}${E('rect', 'x="6" y="-48" width="22" height="20"', S.win)}${E('path', 'd="M60 0 L60 -110 M60 -100 L110 -40"', 'none')}</g>`;
      const cloudBank = c => [[90, 60, 90], [230, 40, 100], [400, 55, 110], [570, 40, 100], [720, 60, 90]].map(([x, y, r]) => E('ellipse', `cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.5}"`, c, true)).join('');
      const coins = (x, y, n) => Array.from({ length: n }, (_, i) => E('ellipse', `cx="${x}" cy="${y - i * 12}" rx="34" ry="11"`, S.star)).join('');
      const confetti = Array.from({ length: 34 }, (_, i) => `<rect x="${(i * 97) % 800}" y="${(i * 61) % 240}" width="12" height="6" fill="${['#e2231a', '#1f7fd1', '#3aa655', '#7b6cf0', '#fff'][i % 5]}" stroke="#111" stroke-width="1.5" transform="rotate(${(i * 47) % 180} ${(i * 97) % 800} ${(i * 61) % 240})"/>`).join('');
      const sunR = (x, y, r, col) => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return E('path', `d="M${x + r * 1.2 * Math.cos(a)} ${y + r * 1.2 * Math.sin(a)} L${x + r * 1.6 * Math.cos(a)} ${y + r * 1.6 * Math.sin(a)}"`, 'none'); }).join('') + E('circle', `cx="${x}" cy="${y}" r="${r}"`, col || S.star, true);
      const building = (x, y, w, h, col, label) => E('rect', `x="${x}" y="${y}" width="${w}" height="${h}"`, col, true) + Array.from({ length: Math.floor(h / 46) }, (_, k) => [0.2, 0.55].map(f => N('rect', `x="${x + w * f}" y="${y + 16 + k * 46}" width="${w * 0.22}" height="22"`, S.win)).join('')).join('') + (label ? E('rect', `x="${x + 10}" y="${y - 34}" width="${w - 20}" height="30" rx="3"`, S.paper) + `<text x="${x + w / 2}" y="${y - 12}" text-anchor="middle" class="sign">${label}</text>` : '');
      const chart = (x, y, up, col) => E('rect', `x="${x}" y="${y}" width="260" height="170" rx="6"`, S.paper) + N('path', `d="M${x + 20} ${y + 150} L${x + 240} ${y + 150}"`, 'none', `stroke="#999" stroke-width="3"`) + E('path', up ? `d="M${x + 24} ${y + 130} L${x + 80} ${y + 110} L${x + 130} ${y + 120} L${x + 180} ${y + 70} L${x + 236} ${y + 30}"` : `d="M${x + 24} ${y + 30} L${x + 80} ${y + 50} L${x + 130} ${y + 40} L${x + 180} ${y + 100} L${x + 236} ${y + 140}"`, 'none').replace(`stroke="${S.o}"`, `stroke="${col}"`).replace('stroke-width="5"', 'stroke-width="9"');

      const pandemic = `${bg('#9be1d0')}${skyline('#8fb0d0', 345)}${ground('#5d6670', 345)}
        ${virus(130, 90, 34)}${virus(660, 80, 42)}${virus(420, 60, 24)}
        ${body(300, 260, '#3aa655')}${head(300, 225, 34, { mask: true })}${body(500, 262, '#1f7fd1')}${head(500, 227, 34, { mask: true })}
        ${sfx(400, 175, 'ACHOO!', -6)}${bubble(200, 160, 170, 'STAY HOME!', 270, 205)}`;
      const dengue = `${bg('#ffcf5a')}${E('rect', 'x="470" y="180" width="230" height="170"', '#f7c65a', true)}${E('path', 'd="M450 185 L585 100 L720 185 Z"', '#e0452b', true)}${E('rect', 'x="500" y="210" width="50" height="44"', S.win)}
        ${N('ellipse', 'cx="260" cy="350" rx="150" ry="22"', '#1f7fd1')}${ground('#6b8f3a', 355)}
        <g transform="translate(250 170) rotate(-12)">${E('path', 'd="M-20 -10 Q-90 -90 -150 -40 Q-90 -10 -20 -10 Z"', '#d9f3ff')}${E('path', 'd="M20 -10 Q60 -100 130 -70 Q90 -20 20 -10 Z"', '#d9f3ff')}
          ${E('ellipse', 'cx="0" cy="0" rx="80" ry="22"', '#3a3a3a', true)}${[[-50], [-20], [10], [40]].map(([x]) => N('rect', `x="${x}" y="-18" width="10" height="36"`, '#fff')).join('')}
          ${E('circle', 'cx="-90" cy="-4" r="22"', '#3a3a3a')}${E('circle', 'cx="-96" cy="-10" r="8"', '#ff3b3b')}${E('path', 'd="M-110 4 L-170 30"', 'none')}
          ${E('path', 'd="M-40 18 L-70 70 M0 20 L-10 80 M40 18 L60 74"', 'none')}</g>
        ${sfx(640, 90, 'BZZZZ!', 8)}${bubble(205, 60, 310, 'CHECK FOR STANDING WATER!', 200, 110)}`;
      const haze = `${bg('#d9a25a')}${N('rect', 'width="800" height="400"', '#cfc3a8', 'opacity=".55"')}${sunR(650, 80, 40, '#ff9f43')}
        <g opacity=".55">${skyline('#a59c8a', 345)}</g>${ground('#7a7262', 345)}${N('rect', 'width="800" height="400"', '#e6dcc4', 'opacity=".35"')}
        ${body(330, 255, '#e2231a')}${head(330, 220, 34, { mask: true })}${E('path', 'd="M300 270 Q270 240 286 218"', 'none')}
        ${sfx(520, 200, 'COUGH! COUGH!', -8, 40)}${bubble(170, 120, 230, "CAN'T SEE A THING!", 290, 190)}
        ${E('rect', 'x="560" y="260" width="180" height="60" rx="6"', S.paper)}<text x="650" y="300" text-anchor="middle" class="sign">API 210</text>`;
      const repair = `${bg('#9fc6ff')}${E('rect', 'x="0" y="40" width="800" height="300"', '#c8d3de', true)}${ground('#5d6670', 340)}
        ${E('rect', 'x="140" y="280" width="20" height="60"', '#ffd23f')}${E('rect', 'x="420" y="280" width="20" height="60"', '#ffd23f')}${E('rect', 'x="110" y="270" width="360" height="14"', '#ffd23f', true)}
        ${car(290, 250, 0.95, 0)}
        ${body(600, 255, '#1f7fd1')}${head(600, 220, 32, {})}${E('path', 'd="M630 270 L680 230"', 'none')}${E('path', 'd="M672 214 l22 22 l-8 8 l-22 -22 Z"', '#bbb')}
        ${tag(560, 70, 12, 'RM ↑↑', '#ff7a00')}${sfx(250, 100, 'KA-CHING!', -10)}${bubble(410, 150, 220, 'PARTS COST MORE!', 585, 205)}`;
      const port = `${bg('#5a6f8f')}${cloudBank('#3f4a5c')}${lightning(620, 40, 1)}
        ${[0, 1, 2].map(i => E('rect', `x="${120 + i * 80}" y="${150 - i * 30}" width="80" height="44"`, ['#e2231a', '#1f7fd1', '#3aa655'][i], true)).join('')}
        ${E('rect', 'x="300" y="70" width="80" height="44"', '#ffd23f', true).replace('<rect', '<rect transform="rotate(25 340 92)"')}
        ${boat(330, 250, -8, 1.1)}${E('path', 'd="' + waves(280, 26) + ' L800 400 L0 400 Z"', '#1f5fa0', true)}
        ${N('path', 'd="' + waves(330, 14) + '"', 'none', 'stroke="#9fd8ff" stroke-width="5" stroke-linecap="round"')}
        ${sfx(640, 260, 'KRAAKK!', -12)}`;
      const collapse = `${bg('#ffb36b')}${ground('#8a6a4a', 340)}
        ${[0, 1, 2, 3].map(i => E('rect', `x="${380 + i * 18}" y="${130 + i * 50}" width="200" height="12"`, '#8a8f96').replace('<rect', `<rect transform="rotate(${8 + i * 6} ${480} ${136 + i * 50})"`)).join('')}
        ${E('path', 'd="M380 340 L380 120 M580 340 L600 160"', 'none').replace('stroke-width="5"', 'stroke-width="12"')}
        <g transform="rotate(18 160 340)">${E('path', 'd="M150 340 L150 60 L170 60 L170 340 Z"', '#ffd23f', true)}${E('path', 'd="M150 70 L430 70 L430 90 L150 90 Z"', '#ffd23f', true)}${E('path', 'd="M400 90 L400 170"', 'none')}${E('rect', 'x="380" y="170" width="40" height="30"', '#8a8f96')}</g>
        ${[[560, 300], [610, 320], [520, 330], [650, 330]].map(([x, y]) => E('rect', `x="${x}" y="${y}" width="44" height="22"`, '#c2563a')).join('')}
        ${N('ellipse', 'cx="560" cy="330" rx="160" ry="40"', '#e8dccb', 'opacity=".8"')}
        ${sfx(640, 120, 'CRASH!', -10, 56)}${bubble(150, 300, 170, 'LOOK OUT!', 200, 270)}`;
      const drought = `${bg('#ffd35a')}${sunR(650, 90, 56, '#ff9f1a')}
        ${E('rect', 'x="-10" y="250" width="820" height="160"', '#d29a5a', true)}
        ${E('path', 'd="M60 300 L120 330 L100 370 M300 280 L340 320 L320 360 L360 380 M520 290 L560 340 L540 390 M680 300 L720 330"', 'none')}
        ${[150, 380].map(x => `${E('path', `d="M${x} 260 Q${x - 6} 180 ${x + 8} 120"`, 'none').replace('stroke-width="5"', 'stroke-width="14"')}${[-1, 1].map(s => E('path', `d="M${x + 8} 120 Q${x + 8 + s * 60} 110 ${x + 8 + s * 80} 170"`, '#b5a13a')).join('')}`).join('')}
        ${E('ellipse', 'cx="560" cy="250" rx="60" ry="14"', '#9b7a4a')}
        ${sfx(300, 70, 'SO HOT!', -8)}${bubble(560, 170, 240, 'NO RAIN FOR WEEKS', 560, 230)}`;
      const outbreak = `${bg('#b7e07a')}${ground('#6b8f3a', 330)}${E('rect', 'x="520" y="170" width="230" height="160"', '#c2563a', true)}${E('path', 'd="M500 175 L635 90 L770 175 Z"', '#8a3a2a', true)}${E('rect', 'x="600" y="230" width="70" height="100"', '#f7c65a')}
        ${E('ellipse', 'cx="250" cy="330" rx="200" ry="40"', '#1f7fd1', true)}
        ${[[180, 320], [300, 330]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(180)">${E('ellipse', 'cx="0" cy="0" rx="40" ry="18"', '#ff9f43')}${E('path', 'd="M38 0 L62 -16 L62 16 Z"', '#ff9f43')}${E('path', 'd="M-26 -6 l8 8 M-18 -6 l-8 8"', 'none')}</g>`).join('')}
        ${body(420, 220, '#3aa655')}${head(420, 185, 32, {})}${E('path', 'd="M396 230 Q380 190 400 170"', 'none')}
        ${sfx(250, 120, 'OH NO!', -10)}${E('rect', 'x="540" y="110" width="170" height="44" rx="4"', S.paper)}<text x="625" y="140" text-anchor="middle" class="sign">QUARANTINE</text>`;
      const storm = `${bg('#45506b')}${cloudBank('#2c3447')}${lightning(160, 30, 1.2)}${lightning(600, 50, 0.9)}
        ${E('path', 'd="M0 300 Q120 150 240 300 Q360 180 480 300 Q600 140 800 300 L800 400 L0 400 Z"', '#1f5fa0', true)}
        ${boat(380, 215, 22, 0.9)}
        ${N('path', 'd="M90 230 q30 -40 60 -10 M420 240 q40 -50 80 -10 M640 210 q30 -40 70 -6"', 'none', 'stroke="#fff" stroke-width="7" stroke-linecap="round"')}
        ${sfx(640, 200, 'KA-BOOM!', -10)}`;
      const recession = `${bg('#a9b4c2')}${ground('#5d6670', 340)}
        ${E('rect', 'x="60" y="140" width="300" height="200"', '#e0a060', true)}${E('rect', 'x="60" y="110" width="300" height="40"', '#e2231a', true)}<text x="210" y="138" text-anchor="middle" class="sign" style="fill:#fff">KEDAI RUNCIT</text>
        ${E('rect', 'x="100" y="190" width="220" height="150"', '#8a8f96')}${N('path', 'd="M100 210 H320 M100 235 H320 M100 260 H320 M100 285 H320 M100 310 H320"', 'none', 'stroke="#5d6670" stroke-width="4"')}
        ${E('rect', 'x="150" y="230" width="120" height="40" rx="4"', S.paper).replace('<rect', '<rect transform="rotate(-6 210 250)"')}<text x="210" y="258" text-anchor="middle" class="sign" transform="rotate(-6 210 250)">CLOSED</text>
        ${chart(470, 70, false, '#e2231a')}
        ${body(560, 280, '#7a1f3d')}${head(560, 245, 32, {})}${E('path', 'd="M520 300 l-20 30 l30 0 Z M600 300 l20 30 l-30 0 Z"', S.paper)}
        ${bubble(330, 70, 210, 'NO ORDERS...', 400, 100)}`;
      const ransomware = `${bg('#2a2a3a')}${N('rect', 'width="800" height="400"', 'url(#dots)', 'opacity=".2"')}
        ${E('rect', 'x="230" y="50" width="340" height="230" rx="10"', '#444', true)}${E('rect', 'x="250" y="70" width="300" height="190"', '#111')}
        ${E('rect', 'x="370" y="280" width="60" height="40"', '#444')}${E('rect', 'x="300" y="320" width="200" height="20" rx="4"', '#444')}
        <g transform="translate(400 140)">${E('path', 'd="M-50 0 Q-50 -60 0 -60 Q50 -60 50 0 L36 0 L36 30 L-36 30 L-36 0 Z"', '#f5f5f5')}${E('circle', 'cx="-18" cy="-10" r="12"', '#111')}${E('circle', 'cx="18" cy="-10" r="12"', '#111')}${E('path', 'd="M-20 20 V30 M0 20 V30 M20 20 V30"', 'none')}</g>
        <text x="400" y="240" text-anchor="middle" class="sign" style="fill:#ff3b3b">FILES LOCKED</text>
        ${E('rect', 'x="610" y="200" width="90" height="70" rx="8"', S.star)}${E('path', 'd="M625 200 Q625 150 655 150 Q685 150 685 200"', 'none').replace('stroke-width="5"', 'stroke-width="12"')}
        ${sfx(150, 120, 'PAY UP!', -12)}`;
      const lawsuit = `${bg('#c9a56a')}${E('rect', 'x="0" y="0" width="800" height="400"', '#7a4a1f', 'opacity=".25"')}
        ${E('rect', 'x="200" y="210" width="400" height="140"', '#8a5a2b', true)}${E('rect', 'x="180" y="196" width="440" height="22"', '#6b4320')}
        ${E('path', 'd="M352 100 Q352 52 400 54 Q448 52 448 100 L452 146 L348 146 Z"', '#f5f5f5')}${body(400, 140, '#151515')}${head(400, 106, 36, { hair: false })}
        <g transform="translate(520 150) rotate(-30)">${E('rect', 'x="-40" y="-18" width="80" height="36" rx="6"', '#8a5a2b')}${E('rect', 'x="-6" y="18" width="12" height="70"', '#8a5a2b')}</g>
        ${E('rect', 'x="250" y="250" width="300" height="60" rx="4"', S.paper)}<text x="400" y="290" text-anchor="middle" class="form big">RM 5,000,000</text>
        ${sfx(640, 110, 'BANG!', -12, 60)}${bubble(170, 100, 230, 'RECORD DAMAGES!', 330, 140)}`;
      const crash = `${bg('#ffcccc')}${E('rect', 'x="60" y="40" width="680" height="240" rx="8"', '#111', true)}
        ${['BURSA', 'BANK', 'TECH', 'PROP'].map((t, i) => `<text x="120" y="${90 + i * 52}" class="sign" style="fill:#7cff7c">${t}</text><text x="420" y="${90 + i * 52}" class="sign" style="fill:#ff4d4d">▼ ${[12, 9, 18, 7][i]}.${[4, 1, 6, 3][i]}%</text>`).join('')}
        ${arrow(560, 60, 700, 250, '#ff2d2d')}
        ${ground('#5d6670', 340)}${body(300, 300, '#1f4e8c')}${head(300, 268, 32, {})}${E('path', 'd="M270 284 L250 240 M330 284 L350 240"', 'none')}
        ${sfx(560, 340, 'PLUNGE!', -8)}`;
      const jump = (icon, label) => `${bg('#ffe680')}
        ${icon}
        ${arrow(560, 320, 690, 110, '#e2231a')}${tag(80, 60, -8, label, '#ff7a00')}
        ${sfx(560, 380, 'PRICES UP!', -4, 40)}`;
      const gear = (x, y, r) => Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return E('rect', `x="${x - 10}" y="${y - r - 18}" width="20" height="26"`, '#9aa5b1').replace('<rect', `<rect transform="rotate(${i * 45} ${x} ${y})"`); }).join('') + E('circle', `cx="${x}" cy="${y}" r="${r}"`, '#9aa5b1', true) + E('circle', `cx="${x}" cy="${y}" r="${r * 0.35}"`, '#ffe680');
      const parts = jump(`${gear(300, 240, 70)}${E('rect', 'x="380" y="270" width="150" height="50" rx="20"', '#ef3e36', true)}`, 'CAR PARTS');
      const medical = jump(`${E('rect', 'x="200" y="110" width="200" height="260" rx="4"', S.paper)}${[150, 185, 220, 255, 290].map(y => N('rect', `x="225" y="${y}" width="${100 + (y % 3) * 20}" height="10"`, '#bbb')).join('')}<text x="300" y="345" text-anchor="middle" class="form big">RM 48,200</text>${E('rect', 'x="420" y="200" width="80" height="80"', '#e2231a')}${N('path', 'd="M445 240 H475 M460 225 V255"', 'none', 'stroke="#fff" stroke-width="10"')}`, 'HOSPITAL BILLS');
      const buildingJ = jump(`${[0, 1, 2].map(r => [0, 1, 2].map(c => E('rect', `x="${180 + c * 70 + (r % 2) * 35}" y="${300 - r * 40}" width="66" height="36"`, '#c2563a', true)).join('')).join('')}${E('path', 'd="M420 240 L500 240 L510 340 L410 340 Z"', '#d9d4c7', true)}<text x="460" y="300" text-anchor="middle" class="form">SIMEN</text>`, 'BUILDING COSTS');
      const soft = `${bg('#9be1ff')}${ground('#5d6670', 340)}
        ${[[170, '#7a1f3d', 'SALE -5%'], [400, '#1f4e8c', 'CHEAPER!'], [630, '#3aa655', 'SALE -5%']].map(([x, c, t]) => `${body(x, 260, c)}${head(x, 225, 32, { happy: true })}${E('path', `d="M${x - 26} 270 L${x - 50} 160 M${x + 26} 270 L${x + 50} 160"`, 'none')}${E('rect', `x="${x - 80}" y="110" width="160" height="56" rx="4"`, '#ffe14d')}<text x="${x}" y="148" text-anchor="middle" class="sign">${t}</text>`).join('')}
        ${sfx(400, 70, 'PRICE WAR!', -6)}`;
      const hard = `${bg('#ffb3a7')}${ground('#5d6670', 340)}
        ${[[170, '#7a1f3d'], [400, '#1f4e8c'], [630, '#3aa655']].map(([x, c]) => `${body(x, 260, c)}${head(x, 225, 32, {})}${E('path', `d="M${x - 26} 270 L${x - 50} 160 M${x + 26} 270 L${x + 50} 160"`, 'none')}${E('rect', `x="${x - 80}" y="110" width="160" height="56" rx="4"`, S.paper)}<text x="${x}" y="148" text-anchor="middle" class="sign" style="fill:#e2231a">PRICES +7%</text>`).join('')}
        ${sfx(400, 70, 'NO MORE BARGAINS!', -4, 40)}`;
      const surplus = `${bg('#a7f0c7')}${confetti}${ground('#5d6670', 345)}
        ${body(260, 265, '#00796b')}${head(260, 230, 34, { happy: true })}${body(380, 280, '#ffd23f')}${head(380, 248, 28, { happy: true })}${body(500, 265, '#7b6cf0')}${head(500, 230, 34, { happy: true })}
        ${E('rect', 'x="560" y="180" width="140" height="90" rx="6"', S.paper)}${E('path', 'd="M560 180 L630 230 L700 180"', 'none')}${coins(660, 320, 4)}
        ${bubble(380, 110, 260, 'MONEY BACK FOR US!', 380, 200)}${sfx(640, 120, 'SURPLUS!', -10)}`;
      const office = `${bg('#ffe680')}${confetti}${ground('#5d6670', 345)}
        ${building(470, 110, 190, 235, '#8fb0d0', 'HQ')}
        ${E('path', 'd="M80 270 L460 270"', 'none').replace(`stroke="${S.o}"`, 'stroke="#e2231a"').replace('stroke-width="5"', 'stroke-width="10"')}${E('path', 'd="M250 262 l-18 -24 l26 6 l26 -6 l-18 24 Z"', '#e2231a')}
        ${body(200, 280, '#1f4e8c')}${head(200, 245, 32, { happy: true })}${E('path', 'd="M250 270 l40 -10 m-40 10 l40 10"', 'none')}
        ${sfx(330, 200, 'SNIP!', -10, 56)}${bubble(140, 140, 190, 'NEW OFFICE!', 200, 210)}`;
      const goodyear = `${bg('#9be1ff')}${sunR(130, 90, 50)}${ground('#3aa655', 345)}${building(330, 90, 160, 255, '#1f7fd1', '')}${chart(520, 120, true, '#3aa655')}${sfx(330, 70, 'GREAT YEAR!', -6)}`;
      const badyear = `${bg('#7d8aa0')}${cloudBank('#4b5468')}${lightning(160, 40, 1)}${ground('#5d6670', 345)}${building(330, 110, 160, 235, '#8fb0d0', '')}${chart(520, 130, false, '#e2231a')}${sfx(330, 90, 'TOUGH YEAR!', -6)}`;
      return { pandemic, dengue, haze, repair, port, collapse, drought, outbreak, storm, recession, ransomware, lawsuit, crash, parts, medical, building: buildingJ, soft, hard, surplus, office, goodyear, badyear };
    }

    const sh = 'fill="url(#shade)" stroke="none"';
    const E = (tag, a, fill, shade) => `<${tag} ${a} fill="${fill}" stroke="${S.o}" stroke-width="${S.w}" stroke-linejoin="round" stroke-linecap="round"/>` + (shade ? `<${tag} ${a} ${sh}/>` : '');
    const N = (tag, a, fill, extra) => `<${tag} ${a} fill="${fill}" ${extra || ''}/>`;
    const car = (x, y, s, rot, crumple) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
        ${E('path', 'd="M-100 0 Q-104 -38 -70 -40 L-50 -40 L-28 -78 L52 -78 L78 -40 L96 -38 Q106 -20 100 0 Z"', S.car, true)}
        ${E('path', 'd="M-40 -44 L-22 -70 L8 -70 L8 -44 Z"', S.win)}${E('path', 'd="M16 -44 L16 -70 L46 -70 L66 -44 Z"', S.win)}
        ${E('circle', 'cx="-60" cy="0" r="20"', S.tyre)}${E('circle', 'cx="62" cy="0" r="20"', S.tyre)}
        ${E('circle', 'cx="-60" cy="0" r="7"', '#bbb')}${E('circle', 'cx="62" cy="0" r="7"', '#bbb')}
        ${E('rect', 'x="88" y="-30" width="12" height="9" rx="2"', S.f3)}
        ${crumple ? E('path', 'd="M78 -40 L92 -30 L84 -20 L100 -12 L90 -2"', 'none') : ''}
      </g>`;
    const waves = (y, amp) => { let d = `M0 ${y}`; for (let x = 0; x <= 800; x += 50) d += ` q25 ${-amp} 50 0`; return d; };

    const flood = `
      ${N('rect', 'width="800" height="400"', S.sky)}${N('rect', 'width="800" height="400"', 'url(#dots)', 'opacity=".35"')}
      ${[[90, 55, 70], [180, 40, 60], [420, 50, 80], [520, 35, 60], [700, 60, 70]].map(([x, y, r]) => E('ellipse', `cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.45}"`, S.cloud, true)).join('')}
      ${Array.from({ length: 26 }, (_, i) => `<line x1="${(i * 37) % 800}" y1="${90 + (i * 53) % 120}" x2="${(i * 37) % 800 - 12}" y2="${116 + (i * 53) % 120}" stroke="${S.rain}" stroke-width="${S.w * 0.6}" stroke-linecap="round"/>`).join('')}
      ${E('rect', 'x="540" y="175" width="180" height="170"', S.wall, true)}
      ${E('path', 'd="M520 180 L630 100 L740 180 Z"', S.roof, true)}
      ${E('rect', 'x="565" y="200" width="44" height="40"', S.win)}${E('rect', 'x="650" y="205" width="40" height="80"', S.door)}
      <g>${E('circle', 'cx="598" cy="112" r="15"', S.skin)}${E('path', 'd="M584 128 L612 128 L616 166 L580 166 Z"', S.shirt)}
        ${E('path', 'd="M585 134 L565 100"', 'none')}${E('path', 'd="M611 134 L630 98"', 'none')}
        ${E('path', 'd="M592 109 q2 -3 4 0 M601 109 q2 -3 4 0 M593 118 q5 5 10 0"', 'none')}</g>
      ${E('path', 'd="M375 30 Q375 8 455 8 Q535 8 535 32 Q535 58 470 58 L520 96 L440 58 Q375 58 375 30 Z"', S.paper)}
      <text x="455" y="42" text-anchor="middle" class="sfx-sm">TOLONG!</text>
      ${car(230, 290, 1, -9)}
      ${E('path', 'd="' + waves(262, 14) + ' L800 400 L0 400 Z"', S.water, true)}
      ${N('path', 'd="' + waves(300, 10) + '"', 'none', `stroke="${S.wave}" stroke-width="${S.w}" stroke-linecap="round"`)}
      ${N('path', 'd="' + waves(345, 8) + '"', 'none', `stroke="${S.wave}" stroke-width="${S.w}" stroke-linecap="round" transform="translate(25 0)"`)}
      ${E('circle', 'cx="430" cy="270" r="24"', S.ring)}${E('circle', 'cx="430" cy="270" r="10"', S.water)}
      ${E('path', 'd="M120 255 l-18 -22 M138 250 l-6 -28 M330 245 l16 -20"', 'none')}`;

    const fire = `
      ${N('rect', 'width="800" height="400"', S.dusk)}${N('rect', 'width="800" height="400"', 'url(#dots)', 'opacity=".35"')}
      ${[[470, 80, 60], [400, 50, 70], [320, 40, 55], [250, 60, 50], [540, 45, 55], [180, 30, 45]].map(([x, y, r]) => E('circle', `cx="${x}" cy="${y}" r="${r}"`, S.smoke, true)).join('')}
      ${E('rect', 'x="560" y="90" width="40" height="120"', S.facD, true)}
      ${E('path', 'd="M220 360 L220 200 L270 150 L270 200 L320 150 L320 200 L370 150 L370 200 L420 150 L420 200 L470 150 L470 200 L520 150 L520 200 L620 200 L620 360 Z"', S.fac, true)}
      ${[250, 320, 390, 460, 530].map(x => E('rect', `x="${x}" y="245" width="44" height="34"`, S.f3)).join('')}
      ${E('rect', 'x="330" y="300" width="150" height="34" rx="3"', S.sign)}<text x="405" y="324" text-anchor="middle" class="sign">GUDANG 7</text>
      ${[[300, 150, 1.2], [380, 135, 1.5], [460, 150, 1.25], [540, 160, 1]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">
          ${E('path', 'd="M0 30 C-40 10 -30 -30 -6 -60 C-8 -30 14 -34 10 -70 C40 -40 44 0 0 30 Z"', S.f1)}
          ${E('path', 'd="M0 26 C-22 12 -18 -14 -4 -34 C-2 -16 12 -18 8 -42 C26 -20 24 8 0 26 Z"', S.f2)}
          ${N('path', 'd="M0 22 C-10 14 -8 0 0 -12 C8 0 8 14 0 22 Z"', S.f3)}</g>`).join('')}
      ${E('rect', 'x="0" y="355" width="800" height="45"', S.ground, true)}
      <g transform="translate(40 300)">${E('rect', 'x="0" y="10" width="150" height="50" rx="6"', S.truck, true)}${E('rect', 'x="110" y="-15" width="40" height="30" rx="4"', S.truck)}
        ${E('rect', 'x="118" y="-10" width="26" height="16"', S.win)}${E('path', 'd="M10 8 L100 -28 M20 12 L108 -24"', 'none')}
        ${E('circle', 'cx="35" cy="62" r="14"', S.tyre)}${E('circle', 'cx="120" cy="62" r="14"', S.tyre)}${E('rect', 'x="60" y="-2" width="20" height="10" rx="3"', '#3c8dff')}</g>
      ${N('path', 'd="M145 285 Q230 140 330 190"', 'none', `stroke="${S.spray}" stroke-width="${S.w * 2.2}" stroke-linecap="round" stroke-dasharray="${S.w * 3} ${S.w * 2.5}"`)}
      <text x="660" y="105" text-anchor="middle" class="sfx" transform="rotate(-12 660 105)">WHOOSH!</text>`;

    const fraud = `
      ${N('rect', 'width="800" height="400"', S.alley)}${N('rect', 'width="800" height="400"', 'url(#dots)', 'opacity=".35"')}
      ${Array.from({ length: 8 }, (_, r) => Array.from({ length: 9 }, (_, c) => `<rect x="${c * 100 - (r % 2) * 50 + 4}" y="${r * 44 + 4}" width="92" height="36" rx="3" fill="none" stroke="${S.brick}" stroke-width="${S.w * 0.7}"/>`).join('')).join('')}
      ${E('rect', 'x="0" y="330" width="800" height="70"', S.ground, true)}
      ${car(610, 335, 0.95, 4, true)}
      ${[[700, 250], [722, 230], [690, 222]].map(([x, y]) => E('path', `d="M${x} ${y - 10} l3 7 l8 0 l-6 5 l2 8 l-7 -5 l-7 5 l2 -8 l-6 -5 l8 0 Z"`, S.star)).join('')}
      ${[[150, 1, -4], [330, 1.05, 5]].map(([x, s, rot], i) => `<g transform="translate(${x} 215) rotate(${rot}) scale(${s})">
          ${E('path', 'd="M-46 40 L46 40 L58 130 L-58 130 Z"', S.s1)}
          ${[58, 82, 106].map(y => N('rect', `x="-52" y="${y}" width="104" height="11"`, S.s2)).join('')}
          ${E('path', 'd="M-46 40 L46 40 L58 130 L-58 130 Z"', 'none')}
          ${E('circle', 'cx="0" cy="0" r="38"', S.skin)}
          ${E('path', 'd="M-38 -8 Q0 -60 38 -8 Z"', S.beanie, true)}
          ${E('rect', 'x="-40" y="-6" width="80" height="20" rx="9"', S.mask)}
          ${N('ellipse', 'cx="-14" cy="4" rx="7" ry="6"', '#fff')}${N('ellipse', `cx="14" cy="4" rx="7" ry="${i ? 1.5 : 6}"`, '#fff')}
          ${E('path', i ? 'd="M-14 22 Q4 34 18 18"' : 'd="M-12 22 Q0 30 12 22"', 'none')}</g>`).join('')}
      <g transform="translate(232 260) rotate(-6)">${E('rect', 'x="0" y="0" width="120" height="86" rx="4"', S.paper)}
        <text x="60" y="24" text-anchor="middle" class="form">CLAIM FORM</text><text x="60" y="58" text-anchor="middle" class="form big">RM 80,000</text>
        ${E('path', 'd="M14 70 L106 70"', 'none')}</g>
      ${E('path', 'd="M330 26 Q330 4 450 4 Q570 4 570 26 Q570 50 470 50 L410 84 L430 50 Q330 50 330 26 Z"', S.paper)}
      <text x="450" y="35" text-anchor="middle" class="sfx-sm">EASY MONEY, LAH!</text>
      <g transform="translate(610 105) rotate(28)">${E('rect', 'x="-12" y="58" width="24" height="90" rx="8"', S.handle)}${E('circle', 'cx="0" cy="0" r="62"', S.lens)}
        ${N('circle', 'cx="0" cy="0" r="62"', 'none', `stroke="${S.o}" stroke-width="${S.w * 2.2}"`)}<text x="0" y="8" text-anchor="middle" class="form big" transform="rotate(-28)">FAKE?</text></g>`;

    const rays = Array.from({ length: 18 }, (_, i) => { const a1 = i * 20 * Math.PI / 180, a2 = (i * 20 + 10) * Math.PI / 180;
      return `<path d="M400 230 L${400 + 900 * Math.cos(a1)} ${230 + 900 * Math.sin(a1)} L${400 + 900 * Math.cos(a2)} ${230 + 900 * Math.sin(a2)} Z" fill="#ffe680"/>`; }).join('');
    const person = (x, y, suit, tie, happy, armsUp) => `<g transform="translate(${x} ${y})">
        ${E('path', 'd="M-30 0 L30 0 L38 70 L-38 70 Z"', suit, true)}${E('path', 'd="M-5 2 L5 2 L8 40 L0 50 L-8 40 Z"', tie)}
        ${armsUp ? E('path', 'd="M-26 8 L-30 -50 M26 8 L30 -50"', 'none') : E('path', 'd="M-28 20 Q0 40 28 20"', 'none')}
        ${E('circle', 'cx="0" cy="-26" r="25"', S.skin)}${E('path', 'd="M-25 -32 Q-20 -58 0 -54 Q22 -58 25 -32 Q12 -44 -25 -32 Z"', '#3a2a1e')}
        ${E('path', 'd="M-11 -30 q3 -4 6 0 M5 -30 q3 -4 6 0"', 'none')}
        ${E('path', happy ? 'd="M-12 -16 Q0 -2 12 -16 Z"' : 'd="M-10 -12 Q0 -20 10 -12"', happy ? '#fff' : 'none')}</g>`;
    const win = `
      ${N('rect', 'width="800" height="400"', '#ffc93c')}${rays}${N('rect', 'width="800" height="400"', 'url(#dots)', 'opacity=".3"')}
      ${E('rect', 'x="160" y="300" width="160" height="100"', '#cfd8dc', true)}${E('rect', 'x="320" y="250" width="160" height="150"', '#ffd23f', true)}${E('rect', 'x="480" y="330" width="160" height="70"', '#e0a060', true)}
      <text x="400" y="340" text-anchor="middle" class="sfx">1</text><text x="240" y="370" text-anchor="middle" class="sfx-sm">2</text><text x="560" y="380" text-anchor="middle" class="sfx-sm">3</text>
      ${person(400, 180, '#1f4e8c', '#e2231a', true, true)}
      <g transform="translate(400 98)">${E('path', 'd="M-28 -40 L28 -40 Q28 0 0 8 Q-28 0 -28 -40 Z"', '#ffd23f', true)}${E('path', 'd="M-28 -32 Q-48 -30 -40 -12 Q-34 -4 -24 -10 M28 -32 Q48 -30 40 -12 Q34 -4 24 -10"', 'none')}
        ${E('rect', 'x="-6" y="6" width="12" height="16"', '#ffd23f')}${E('rect', 'x="-20" y="22" width="40" height="10" rx="2"', '#8a5a2b')}</g>
      ${person(240, 230, '#7a1f3d', '#111', false, false)}
      ${E('path', 'd="M80 150 Q80 120 140 120 Q200 120 200 150 Q200 180 150 180 L210 222 L130 180 Q80 180 80 150 Z"', S.paper)}<text x="140" y="158" text-anchor="middle" class="sfx-sm">HMPH!</text>
      ${E('path', 'd="M660 40 L680 80 L725 70 L705 110 L745 135 L700 145 L710 190 L670 165 L640 200 L630 155 L585 160 L615 125 L590 90 L635 95 Z"', '#e2231a')}
      <text x="667" y="125" text-anchor="middle" class="sfx-sm" style="fill:#fff">No. 1!</text>
      ${Array.from({ length: 40 }, (_, i) => `<rect x="${(i * 97) % 800}" y="${(i * 61) % 260}" width="12" height="6" fill="${['#e2231a', '#1f7fd1', '#3aa655', '#7b6cf0', '#fff'][i % 5]}" stroke="#111" stroke-width="1.5" transform="rotate(${(i * 47) % 180} ${(i * 97) % 800} ${(i * 61) % 260})"/>`).join('')}`;
    return Object.assign({ flood, hubfire: fire, fraud, overtake: win }, more(S, E, N, car, waves, person));
  }


  const DEFS = '<defs><pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.8" fill="#fff"/></pattern>'
    + '<pattern id="shade" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1.7" fill="#000" fill-opacity=".22"/></pattern></defs>';
  const STYLE = '<style>text{font-family:Inter,Arial,Helvetica,sans-serif}.sfx{font-weight:900;font-size:46px;fill:#ffe14d;stroke:#111;stroke-width:5px;paint-order:stroke;font-style:italic}'
    + '.sm{font-weight:900;font-size:20px;fill:#111}.sign{font-weight:900;font-size:20px;fill:#111}.form{font-weight:800;font-size:14px;fill:#111}.form.big{font-size:24px;fill:#e2231a}.tag{font-weight:900;font-size:19px;fill:#111}.sfx-sm{font-weight:900;font-size:24px;fill:#111}</style>';

  // what each picture shows, for screen readers and as a tooltip
  const ALT = {
    flood: 'Cartoon: a family waves for help from the roof of a flooded house while a car floats away',
    hubfire: 'Cartoon: flames burst from a warehouse while a fire engine sprays water',
    fraud: 'Cartoon: two masked men hold up a fake claim form next to a dented car, under a magnifying glass',
    overtake: 'Cartoon: your boss lifts a trophy on the top step of the podium while a rival frowns',
    pandemic: 'Cartoon: two people in face masks in an empty city, with cartoon germs floating above',
    dengue: 'Cartoon: a giant striped mosquito buzzes over a house next to a puddle',
    haze: 'Cartoon: a woman in a mask coughs in thick grey-orange haze; the air quality sign reads 210',
    repair: 'Cartoon: a car on a workshop lift, a mechanic with a spanner and a big price tag with arrows going up',
    port: 'Cartoon: a cargo ship tips in a storm while containers fly off and lightning strikes',
    collapse: 'Cartoon: a crane topples and scaffolding falls in a cloud of dust and bricks',
    drought: 'Cartoon: a blazing sun over cracked dry fields and wilted oil palms',
    outbreak: 'Cartoon: a worried farmer next to a fish pond with sick fish and a quarantine sign on the barn',
    storm: 'Cartoon: a fishing boat thrown about by huge waves under lightning on the east coast',
    recession: 'Cartoon: a shop with its shutter down and a CLOSED sign, a falling sales chart and a man with empty pockets',
    ransomware: 'Cartoon: a computer screen shows a skull and the words FILES LOCKED, next to a padlock',
    lawsuit: 'Cartoon: a judge bangs a gavel over a record damages award of RM 5 million',
    crash: 'Cartoon: a share price board full of red falling numbers and a man holding his head',
    parts: 'Cartoon: car parts with a price tag and a big red arrow shooting up',
    medical: 'Cartoon: a long hospital bill with a big red arrow shooting up',
    building: 'Cartoon: bricks and a cement bag with a price tag and a big red arrow shooting up',
    soft: 'Cartoon: three rival salespeople hold up SALE signs: a price war',
    hard: 'Cartoon: three rival salespeople hold up signs saying prices up 7 percent',
    surplus: 'Cartoon: a happy takaful family gets an envelope and coins back from the fund, with confetti',
    office: 'Cartoon: your boss cuts the ribbon in front of the new head office, with confetti',
    goodyear: 'Cartoon: the sun shines on your office tower and the chart goes up',
    badyear: 'Cartoon: storm clouds over your office tower and the chart goes down'
  };

  let SC = null;
  const cache = {};
  function svg(id) {
    SC = SC || scenes(S);
    const art = SC[id] || SC.flood;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400" width="800" height="400">' + STYLE + DEFS + art + '</svg>';
  }
  function url(id) { return cache[id] || (cache[id] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(id))); }
  const alt = id => ALT[id] || 'Cartoon';
  const has = id => !!ALT[id];
  IT.ui = IT.ui || {};
  IT.ui.comics = { url, alt, has, svg, ids: Object.keys(ALT) };
})(globalThis.IT = globalThis.IT || {});
