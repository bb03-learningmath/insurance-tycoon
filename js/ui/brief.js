/* =====================================================================
   BRIEF (iteration 44) - fewer words, more pictures:
   - hook(key): what a product is, in a handful of words;
   - pic(key): the picture that belongs to a product;
   - how(html): long explanations wait behind "How it works".
   The number of words per screen is checked by tools/word-check.js.
   ===================================================================== */
(function (IT) {
  'use strict';
  // [picture in art.js, the product in a few words]
  const P = {
    car: ['crash', 'Bumps, thefts and floods'], moto: ['skid', 'Many riders, many small claims'], tpo: ['bump', 'Pays for the other car'],
    fleet: ['lorrycrash', 'A few big customers'], git: ['theft', 'Goods on the road'], pa: ['hurt', 'Rare claims, steady money'],
    ware: ['boxes', 'Full shelves, big fires'], home: ['fire', 'Quiet for months, then boom'], travel: ['plane', 'Busy in the holidays'],
    tcar: ['windscreen', 'Drivers share one fund'], crop: ['farm', 'One drought hits everyone'], health: ['hospital', 'Bills grow every year'],
    thome: ['pipe', 'Families share one fund'], boat: ['boat', 'Beware the monsoon'], pl: ['slip', 'Shops get sued too'],
    marine: ['ship', 'Few claims, huge ones'], plant: ['palmfire', 'Big estates, big weather'], stock: ['chicken', 'Disease jumps farms'],
    eng: ['site', 'Claims take years'], plantm: ['worker', 'Cranes do fall'], prodl: ['paper', 'Recalls from anywhere'],
    wc: ['worker', 'Hurt at work'], iar: ['factoryfire', 'Rare, but enormous'], bi: ['closed', 'Pays while shops stay shut'],
    pi: ['paper', 'Experts make mistakes'], credit: ['paper', 'When buyers never pay'], cyber: ['computer', 'Nobody knows the price yet']
  };
  const hook = key => (P[key] || ['', ''])[1];
  const pic = (key, cls) => `<span class="ppic ${cls || ''}" aria-hidden="true">${IT.ui.art.scene({ id: 5, p: key, cause: '', item: 0, loc: 0 }, '', (P[key] || ['paper'])[0])}</span>`;
  const how = (html, label) => `<details class="how"><summary><span aria-hidden="true">?</span>${label || 'How it works'}</summary><div class="how-text">${html}</div></details>`;
  // little drawings for choices: shields for safety, a needle for risk, a shop for each partner
  const INK = 'stroke="#161616" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  const svg = (w, h, x) => `<svg class="mini" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${x}</svg>`;
  const shields = n => svg(108, 40, [0, 1, 2].map(i => `<path transform="translate(${i * 36} 0)" d="M18 3 L32 8 V19 Q32 31 18 37 Q4 31 4 19 V8 Z" fill="${i < n ? '#7fdba2' : '#eef1f5'}" ${INK}/>${i < n ? `<path transform="translate(${i * 36} 0)" d="M11 19 L16 24 L25 14" fill="none" ${INK}/>` : ''}`).join(''));
  const umbrella = n => svg(108, 44, n ? [0, 1].map(i => `<g transform="translate(${8 + i * 46} 0)" opacity="${i < n ? 1 : 0.18}"><path d="M3 22 Q5 4 22 4 Q39 4 41 22 Q36 17 31 22 Q27 17 22 22 Q17 17 13 22 Q8 17 3 22 Z" fill="#e2231a" ${INK}/><path d="M22 21 V36 Q22 41 27 40" fill="none" ${INK}/></g>`).join('') : [10, 34, 58, 82].map(x => `<path d="M${x} 8 q-8 12 0 16 q8 -4 0 -16 Z" fill="#7fb8ee" ${INK}/>`).join(''));
  const PARTNER = { dealers: '<path d="M8 40 V18 H72 V40 Z" fill="#fff"/><path d="M4 18 L12 6 H68 L76 18 Z" fill="#e2231a"/><path d="M22 36 V30 L28 24 H46 L54 30 H58 V36 Z" fill="#ffd23f"/><circle cx="31" cy="37" r="4" fill="#fff"/><circle cx="50" cy="37" r="4" fill="#fff"/>',
    bank: '<path d="M6 18 L40 4 L74 18 Z" fill="#ffd23f"/><path d="M12 18 V36 M26 18 V36 M40 18 V36 M54 18 V36 M68 18 V36" fill="none"/><path d="M6 36 H74 V42 H6 Z" fill="#c9ced4"/>',
    online: '<path d="M10 4 H70 V34 H10 Z" fill="#9be1ff"/><path d="M20 24 L30 14 L40 22 L58 10" fill="none"/><path d="M4 34 H76 V41 H4 Z" fill="#c9ced4"/>' };
  const partner = id => svg(80, 46, `<g ${INK}>${PARTNER[id] || PARTNER.bank}</g>`);
  // a range on a line from -30% to +30%: where a normal year lands, and how far a crash falls
  function swing(lo, hi, crash) {
    const x = v => Math.max(2, Math.min(98, (v + 0.3) / 0.6 * 100)), p = v => (v > 0 ? '+' : '') + Math.round(v * 100) + '%';
    return `<div class="range-pic" role="img" aria-label="A normal year: ${p(lo)} to ${p(hi)}.${crash ? ' A crash: ' + p(-crash) + '.' : ' Hardly touched by a crash.'}"><i class="zero" style="left:50%"></i><i class="band" style="left:${x(lo)}%;width:${x(hi) - x(lo)}%"></i>
      <b style="left:${x(lo)}%">${p(lo)}</b><b class="hi" style="left:${x(hi)}%">${p(hi)}</b>${crash ? `<i class="crash" style="left:${x(-crash)}%"></i><em style="left:${x(-crash)}%">crash ${p(-crash)}</em>` : ''}</div>`;
  }
  const people = (n, busy, max) => { const show = Math.min(max || 14, n), A = IT.ui.art; if (!show) return '';
    return `<svg class="staff-row" viewBox="0 0 ${show * 26 + 4} 62" aria-hidden="true" style="max-width:${show * 26 + 4}px">${Array.from({ length: show }, (_, i) => A.G(16 + i * 26, 58, 1, A.person({ seed: i * 7 + 3, sad: busy > 1 ? 1 : 0, arms: busy > 1 && i % 2 ? 'up' : undefined }))).join('')}</svg>`; };
  // a tip: its first sentence, the rest behind "more"
  const tipText = t => { const m = String(t).match(/^(.+?[.!?])\s+([\s\S]+)$/); return m ? `<details class="more"><summary>${IT.fmt.esc(m[1])} <span class="more-link">more</span></summary>${IT.fmt.esc(m[2])}</details>` : `<p>${IT.fmt.esc(t)}</p>`; };
  Object.assign(IT.ui, { tipText, hook, pic, how, shields, umbrella, partner, swing, staffRow: people });
})(globalThis.IT = globalThis.IT || {});
