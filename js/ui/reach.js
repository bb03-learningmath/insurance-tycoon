/* =====================================================================
   WITHIN REACH (iteration 49) - "why play one more month?"
   Reviewers of playtest 3 said they had nothing to chase and could not
   see what a month had changed. So the Dashboard shows three things you
   are close to, with how far you still have to go, and, right after you
   play, what moved. Only facts the game already knows; no new rules.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, S = d => `<svg viewBox="0 0 32 32" width="38" height="38" fill="none" stroke="#161616" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const PIC = {
    level: S('<path d="M16 3 L20 12 L29.5 12.8 L22.3 19 L24.5 28.5 L16 23.4 L7.5 28.5 L9.7 19 L2.5 12.8 L12 12 Z" fill="#ffd23f"/>'),
    rival: S('<path d="M7 3 V29" stroke-width="3"/><path d="M7 5 H27 L22 11 L27 17 H7 Z" fill="#ff7a66"/>'),
    crown: S('<path d="M4 25 L3 9 L10.5 15 L16 5 L21.5 15 L29 9 L28 25 Z" fill="#ffd23f"/>'),
    office: S('<path d="M4 15 L16 4 L28 15 V28 H4 Z" fill="#9be1ff"/><rect x="13" y="19" width="6" height="9" fill="#c98f55"/>')
  };
  const officeName = n => n.replace(/\s+(Insurance|Insurans|General|Assurance|Takaful)?\s*(Berhad|Bhd\.?)$/i, '');
  const clamp = v => Math.max(0.03, Math.min(1, v));

  // ---- three things within reach ----
  function goals(st) {
    const out = [], T = IT.CONFIG.levelThresholds, up = IT.ladder.upcoming(st, 1)[0];
    if (up) { const from = T[st.level - 1] || 0, r = up.rewards[0];
      out.push({ pic: 'level', name: `Level ${up.level}`, say: r ? r.title : 'A reward', left: F.n(Math.max(0, up.cp - st.cp), 'point') + ' to go', frac: clamp((st.cp - from) / Math.max(1, up.cp - from)), go: 'reports', btn: 'My points' }); }
    if (st.rivals && st.history.months.length) {
      const L = IT.rivals.league(st), me = L.find(x => x.you), a = L[me.rank - 2], b = L[me.rank];
      if (a) out.push({ pic: 'rival', name: `Overtake ${officeName(a.short)}`, say: `You are number ${me.rank}`, left: F.pct(a.share - me.share, 1) + ' of the market to go', frac: clamp(me.prem / a.prem), tab: 'rivals', btn: 'The race' });
      else out.push({ pic: 'crown', name: 'Stay number 1', say: b ? `${officeName(b.short)} is next` : '', left: b ? F.pct(me.share - b.share, 1) + ' of the market ahead' : '', frac: 1, tab: 'rivals', btn: 'The race' });
    }
    const d = IT.office.ensure(st), q = IT.office.quests(st).filter(x => !x.done).map(x => ({ x, f: x.need.reduce((s, n) => s + n.have / n.n, 0) / x.need.length })).sort((m, n) => n.f - m.f)[0];
    out.push({ pic: 'office', face: q && q.x.who, name: q ? q.x.title : 'Your dream office', say: q ? IT.people.find(q.x.who).name + '\'s wish' : 'Every wish came true', left: '', coins: d.coins, frac: q ? clamp(q.f) : 1, go: 'office', btn: 'My office', tabTo: 'quests' });
    return out;
  }
  function card(st) {
    if (st.flags.gameOver) return '';
    return `<section class="reach" aria-label="Within reach"><h2>Within reach</h2><ul>${goals(st).map(g => `<li><button class="rc" data-action="reach-go" ${g.go ? `data-screen="${g.go}"` : ''} ${g.tab ? `data-tab="${g.tab}"` : ''} ${g.tabTo ? `data-of="${g.tabTo}"` : ''}>
      ${g.face ? IT.ui.people.portrait(g.face, 44) : PIC[g.pic]}<span class="rc-t"><b>${F.esc(g.name)}</b><small>${F.esc(g.say)}</small></span>
      <span class="rc-bar" aria-hidden="true"><i style="width:${Math.round(g.frac * 100)}%"></i></span><span class="rc-left">${g.coins != null ? IT.ui.coin(g.coins) + ' to spend' : F.esc(g.left)}</span></button></li>`).join('')}</ul></section>`;
  }

  // ---- what moved since you pressed Next ----
  const facts = st => ({ t: st.t, pol: IT.products.totalPolicies(st), cap: IT.reserves.capital(st), sol: Math.round(IT.reserves.solvencyRatio(st) * 100), open: st.claims.open.filter(c => c.st === 'O' || c.st === 'I').length,
    rank: st.rivals ? IT.rivals.league(st).find(r => r.you).rank : null, sat: Math.floor(st.satisfaction) });
  function changed(app) {
    const st = app.state, a = app.was, b = facts(st); if (!a || a.t >= b.t) return '';
    // [name, before, after, higher is better, how to write a change]
    const rows = [['Customers', a.pol, b.pol, 1, F.num], ['Capital', a.cap, b.cap, 1, F.rm], ['Solvency', a.sol, b.sol, 1, v => v + ' points'], ['Claims to pay', a.open, b.open, 0, F.num], ['Satisfaction', a.sat, b.sat, 1, F.num]]
      .filter(r => r[4](Math.abs(r[2] - r[1])) !== r[4](0));
    if (a.rank !== b.rank) rows.unshift(['Place in Johor', b.rank, a.rank, 1, v => F.n(v, 'place')]);
    const n = b.t - a.t;
    return `<section class="moved card" aria-label="What changed"><h2>What changed <span class="muted small">since ${F.month(a.t)}</span></h2>
      <ul class="mv">${rows.slice(0, 5).map(r => { const d = r[2] - r[1], good = (d > 0) === !!r[3]; return `<li class="${good ? 'good' : 'bad'}"><span aria-hidden="true">${d > 0 ? '&#9650;' : '&#9660;'}</span><b>${d > 0 ? '+' : '&minus;'}${r[4](Math.abs(d))}</b><small>${r[0]}</small></li>`; }).join('') || '<li><b>A quiet month</b></li>'}</ul>
      ${IT.ui.rewards.because(st, n, 1)}</section>`;
  }
  // which screen helps with a board goal you are behind on
  const FIX = { cr: ['pricing', 'Check prices'], growth: ['pricing', 'Check prices'], sat: ['ops', 'Speed up claims'], solv: ['reinsurance', 'Get cover'], district: ['map', 'Open the map'], licence: ['licences', 'See licences'], rank: ['pricing', 'Check prices'] };
  const fix = g => g.met || !['behind', 'close', 'todo'].includes(g.status) || !FIX[g.k] ? '' : `<button class="btn small" data-action="go" data-screen="${FIX[g.k][0]}">${FIX[g.k][1]}</button>`;

  IT.ui.reach = { PIC, goals, card, facts, changed, fix };
})(globalThis.IT = globalThis.IT || {});
