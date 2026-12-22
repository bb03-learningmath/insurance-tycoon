/* =====================================================================
   LOOK - small pictures that make screens friendlier (iteration 30):
   - an icon and a colour for each product family (the same colours as
     the map pins), so Motor is always blue, Property always orange...;
   - cartoon faces for the people who bring you decisions;
   - "more" links that hide the long explanations until asked for;
   - little drawings for empty spaces ("nothing here yet").
   All drawn in code, in the same flat comic style as the news.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt;
  IT.ui = IT.ui || {};

  // the same colours as the map pins (css .pin.<family>)
  const FAM_COLOR = { motor: '#1f6fb5', property: '#d9822b', people: '#2e9b6a', business: '#7a4fb0', agriculture: '#8a5a12',
    industry: '#4a5a6a', liability: '#b8324f', takaful: '#00796b' };
  // white line drawings on a coloured circle, 24 x 24
  const ICON = {
    motor: '<path d="M5 15 L6.5 10.5 Q7 9.5 8 9.5 H16 Q17 9.5 17.5 10.5 L19 15 V17 H5 Z"/><circle cx="8" cy="17" r="1.6"/><circle cx="16" cy="17" r="1.6"/>',
    property: '<path d="M5 12 L12 6 L19 12"/><path d="M7 11 V18 H17 V11"/><path d="M10.5 18 V14 H13.5 V18"/>',
    people: '<circle cx="12" cy="8.5" r="2.6"/><path d="M6.5 18 Q7 12.5 12 12.5 Q17 12.5 17.5 18 Z"/>',
    business: '<rect x="5" y="9" width="14" height="9" rx="1.5"/><path d="M9.5 9 V7 H14.5 V9 M5 13 H19"/>',
    agriculture: '<path d="M12 19 V9"/><path d="M12 12 Q7 12 6.5 7 Q11 7 12 12 Z"/><path d="M12 10 Q17 10 17.5 5.5 Q13 5.5 12 10 Z"/>',
    industry: '<path d="M5 18 V11 L9 13.5 V11 L13 13.5 V8 H16 V18 Z"/><path d="M16 8 V5.5 H18 V18"/>',
    liability: '<path d="M12 5.5 V18 M8 18 H16 M6 8 H18"/><path d="M6 8 L4 13 H8 Z M18 8 L16 13 H20 Z"/>',
    takaful: '<path d="M12 5 L18 7.5 V11.5 Q18 16 12 19 Q6 16 6 11.5 V7.5 Z"/><path d="M9.5 12 L11.3 13.8 L14.8 10.3"/>'
  };
  function famIcon(fam, size) {
    const s = size || 22, c = FAM_COLOR[fam] || '#5d6670';
    return `<svg class="fam-icon" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="${c}"/>
      <g fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${ICON[fam] || ICON.business}</g></svg>`;
  }
  const famOf = key => (IT.ui.FAMILY || {})[key] || 'motor';

  // a cartoon face, picked from the name so the same person always looks the same
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SKIN = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
  const HAIR = ['#2b1d14', '#3a2a1e', '#111111', '#6b4a2b', '#8a8a8a'];
  const SHIRT = ['#1f6fb5', '#e2231a', '#2e9b6a', '#7a4fb0', '#d9822b', '#00796b'];
  const BG = ['#ffe14d', '#9be1ff', '#a7f0c7', '#ffb3a7', '#d9c8ff'];
  // things that tell you someone's job at a glance
  const PROP = {
    'Claims manager': '<rect x="60" y="66" width="22" height="28" rx="2" fill="#fff" stroke="#161616" stroke-width="3"/><path d="M65 74 H77 M65 80 H77 M65 86 H73" stroke="#161616" stroke-width="2"/>',
    'Head of sales': '<path d="M48 60 L52 84 L48 94 L44 84 Z" fill="#e2231a" stroke="#161616" stroke-width="2.5"/>',
    'IT manager': '<rect x="56" y="70" width="30" height="20" rx="2" fill="#bfe6ff" stroke="#161616" stroke-width="3"/>',
    'Compliance officer': '<circle cx="70" cy="78" r="9" fill="#ffe14d" stroke="#161616" stroke-width="3"/><path d="M66 78 L69 81 L74 75" fill="none" stroke="#161616" stroke-width="2.5"/>',
    'Marketing': '<path d="M58 72 L76 64 V92 L58 84 Z" fill="#ff7a00" stroke="#161616" stroke-width="3"/>',
    'Shariah committee': '<path d="M28 22 Q48 4 68 22 Z" fill="#fff" stroke="#161616" stroke-width="3"/>'
  };
  // look: { skin, hair, shirt, bg, tudung, glasses } fixes the drawing for people who come back
  function face(name, role, look) {
    if (!look) { const p = (IT.CONFIG.people || []).find(x => x.id === name || x.role === role); if (p) { look = p.look; role = p.role; } }
    const k = look || {};
    const h = hash(name || 'x'), pick = (a, n) => a[(h >>> n) % a.length];
    const hair = k.hair || pick(HAIR, 3), long = look ? !!k.long : (h >>> 9) % 3 === 0, glasses = look ? !!k.glasses : (h >>> 12) % 4 === 0, skin = look ? SKIN[k.skin] : pick(SKIN, 1);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
      <circle cx="48" cy="48" r="46" fill="${k.bg || pick(BG, 5)}" stroke="#161616" stroke-width="3"/>
      <circle cx="48" cy="48" r="44" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="2 4"/>
      ${long ? `<path d="M26 44 Q24 74 32 82 L64 82 Q72 74 70 44 Z" fill="${hair}" stroke="#161616" stroke-width="3"/>` : ''}
      <path d="M22 96 Q22 66 48 64 Q74 66 74 96 Z" fill="${k.shirt || pick(SHIRT, 7)}" stroke="#161616" stroke-width="3"/>
      ${k.tudung ? `<path d="M22 44 Q20 14 48 14 Q76 14 74 44 Q78 72 62 80 L34 80 Q18 72 22 44 Z" fill="${k.tudung}" stroke="#161616" stroke-width="3"/>` : ''}
      <circle cx="48" cy="${k.tudung ? 45 : 42}" r="${k.tudung ? 17 : 20}" fill="${skin}" stroke="#161616" stroke-width="3"/>
      ${k.tudung ? '' : `<path d="M28 40 Q28 18 48 19 Q68 18 68 40 Q60 28 48 29 Q36 28 28 40 Z" fill="${hair}" stroke="#161616" stroke-width="3" stroke-linejoin="round"/>`}
      <circle cx="41" cy="43" r="2.4" fill="#161616"/><circle cx="55" cy="43" r="2.4" fill="#161616"/>
      ${glasses ? '<circle cx="41" cy="43" r="6" fill="none" stroke="#161616" stroke-width="2"/><circle cx="55" cy="43" r="6" fill="none" stroke="#161616" stroke-width="2"/><path d="M47 43 H49" stroke="#161616" stroke-width="2"/>' : ''}
      <path d="M41 52 Q48 57 55 52" fill="none" stroke="#161616" stroke-width="2.5" stroke-linecap="round"/>
      ${PROP[role] || ''}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // the first sentence stays; the rest opens with "more"
  function more(html, cls) {
    const text = String(html);
    const m = text.match(/^(.+?[.!?:])(\s+)([\s\S]+)$/);
    if (!m || text.replace(/<[^>]+>/g, '').length < 110) return text;
    const open = (m[1].match(/<[a-z][^>]*>/gi) || []).length, shut = (m[1].match(/<\/[a-z]+>/gi) || []).length;
    if (open !== shut) return text;     // never cut through a bold word or a link
    return `<details class="more ${cls || ''}"><summary>${m[1]} <span class="more-link">more</span></summary>${m[3]}</details>`;
  }

  // a little picture for empty spaces
  const EMPTY = {
    quiet: '<rect x="30" y="58" width="60" height="8" rx="4" fill="#c9b79c" stroke="#161616" stroke-width="3"/><path d="M42 30 H74 V50 Q74 58 66 58 H50 Q42 58 42 50 Z" fill="#fff" stroke="#161616" stroke-width="3"/><path d="M74 36 Q84 36 84 43 Q84 50 74 50" fill="none" stroke="#161616" stroke-width="3"/><path d="M52 24 Q48 18 52 12 M60 24 Q56 18 60 12" fill="none" stroke="#8a8f96" stroke-width="2.5" stroke-linecap="round"/>',
    mail: '<rect x="24" y="30" width="72" height="44" rx="4" fill="#fff" stroke="#161616" stroke-width="3"/><path d="M24 32 L60 56 L96 32" fill="none" stroke="#161616" stroke-width="3"/><circle cx="92" cy="30" r="9" fill="#ffe14d" stroke="#161616" stroke-width="3"/>',
    paper: '<rect x="30" y="20" width="60" height="58" rx="2" fill="#fff" stroke="#161616" stroke-width="3"/><rect x="38" y="28" width="44" height="12" fill="#c81d14"/><path d="M38 48 H82 M38 56 H82 M38 64 H70" stroke="#8a8f96" stroke-width="3"/>'
  };
  function empty(text, kind) {
    return `<div class="empty-art"><svg viewBox="0 0 120 90" width="96" height="72" aria-hidden="true"><ellipse cx="60" cy="80" rx="44" ry="6" fill="#000" opacity=".08"/>${EMPTY[kind || 'quiet']}</svg><p class="muted">${text}</p></div>`;
  }

  // the lines of a spend double-check: what it costs and what is left afterwards
  function spendCheck(app, o, run) {
    const st = app.state, cash = st.cash, cap = IT.reserves.capital(st), c = o.cost;
    const lines = [`It costs <b>${F.rm(c)}</b> (${F.pct(cash > 0 ? c / cash : 1)} of your cash). ${o.permanent || 'You cannot get this money back.'}`,
      `Afterwards: cash <b>${F.rm(cash - c)}</b>, capital <b>${F.rm(cap - c)}</b>.`].concat(o.extra || []);
    const warn = c > cash * 0.5 ? 'This uses more than half of your cash. A flood soon after could leave you short.' : '';
    app.confirmSpend({ title: o.title, lines, warn, yes: o.yes }, run);
  }

  Object.assign(IT.ui, { spendCheck, FAM_COLOR, famIcon, famOf, face, more, empty });
})(globalThis.IT = globalThis.IT || {});
