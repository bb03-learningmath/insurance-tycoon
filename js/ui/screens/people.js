/* =====================================================================
   PEOPLE SCREEN (iteration 36) - the faces you keep meeting: how much
   each one trusts you, and your story with them so far.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt;
  const MOOD = [[-9, 'Is angry with you'], [-2, 'Is hurt'], [-1, 'Is a little hurt'], [0, 'Is getting to know you'], [1, 'Likes you'], [3, 'Trusts you'], [5, 'Would do anything for you']];
  const RIVAL = [[-9, 'Wants you gone'], [-2, 'Looks down on you'], [0, 'Is watching you'], [1, 'Finds you interesting'], [2, 'Respects you'], [4, 'Admires you, but would never say so']];
  const mood = (t, id) => (id && IT.people.find(id).rival ? RIVAL : MOOD).filter(m => t >= m[0]).pop()[1];
  function hearts(t) {
    const n = Math.max(0, t), max = IT.CONFIG.peopleSettings.maxTrust;
    return `<span class="hearts" aria-hidden="true">${t < 0 ? '<i class="broken">&#9829;</i>'.repeat(-t) : ''}${t >= 0 ? '&#9829;'.repeat(n) + `<i>${'&#9829;'.repeat(max - n)}</i>` : ''}</span>`;
  }
  const S = IT.CONFIG.peopleSettings;
  const portrait = (id, size) => { const p = IT.people.find(id); return `<img class="face" src="${IT.ui.face(p.id, p.role, p.look)}" alt="" width="${size || 64}" height="${size || 64}">`; };

  IT.ui.screens.people = {
    title: 'People',
    subtitle: () => 'They remember how you treat them.',
    render(app) {
      const all = IT.people.view(app.state), met = all.filter(x => x.met), rest = all.filter(x => !x.met);
      const card = x => `<section class="card person" aria-label="${F.esc(x.person.name)}">
        <div class="dilemma-head">${portrait(x.person.id, 84)}<div><h2>${F.esc(x.person.name)}</h2><div class="muted">${F.esc(x.person.role)}</div>
          <div class="mood">${hearts(x.trust)} <b>${mood(x.trust, x.person.id)}</b></div></div></div>${x.person.rival ? IT.ui.goals.raceLine(app.state) : ''}
        ${x.left ? '<p class="gives muted">Retired. The tea is still on him.</p>' : x.gives ? `<p class="gives ${x.trust > 0 ? 'good' : 'bad'}"><span aria-hidden="true">${x.trust > 0 ? '&#9650;' : '&#9660;'}</span> ${F.esc(x.gives[1])}.</p>` : x.trust >= 0 && x.trust < S.loyalFrom ? `<p class="gives muted">${F.n(S.loyalFrom - x.trust, 'more heart')} until a favour.</p>` : ''}
        ${(() => { const li = s => `<li class="k-sign"><span class="cs-when">${F.month(s.t)}</span><span><b>${F.esc(s.title)}</b><br>${F.esc(s.label)}. <span class="muted">${F.esc(s.text)}</span></span></li>`, n = x.steps.length;
          return `<details class="lic-more"><summary>${n ? `Your story so far (${n})` : 'Who is this?'}</summary><p>${F.esc(x.person.about)}</p>${!n ? '</details>' : `<ol class="claim-steps">${x.steps.map(li).join('')}${x.more ? '<li class="k-now"><span class="muted">To be continued&hellip;</span></li>' : ''}</ol></details>`}`; })()}</section>`;
      return `${met.length ? `<div class="grid-2 people-grid">${met.map(card).join('')}</div>` : IT.ui.empty('You have not met anyone yet. Play a few months: someone will knock on your door.', 'quiet')}
        ${rest.length ? `<section class="card"><h2>Still to meet</h2><ul class="unmet">${rest.map(x => `<li><span class="face unknown" aria-hidden="true">?</span><span class="muted">${F.esc(x.person.role)}</span></li>`).join('')}</ul></section>` : ''}`;
    }
  };
  IT.ui.people = { portrait, mood, hearts };
})(globalThis.IT = globalThis.IT || {});
