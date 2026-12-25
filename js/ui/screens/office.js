/* =====================================================================
   MY OFFICE (iterations 47-48) - see your office in 3D and decorate it.
   A side quest: coins come from levels, goals and good quarters, and
   nothing here changes the insurance company's money.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, D = () => IT.CONFIG.office, V = () => IT.ui.office3d, O = IT.office;
  const coin = n => `<span class="coins"><i aria-hidden="true"></i>${n}<span class="sr-only"> coins</span></span>`;
  const view = app => app.view.office || (app.view.office = { mode: 'in', look: null, tab: 'shop', cat: 'sit' });
  const stages = () => IT.CONFIG.ladder.officeStages;
  // the level at which an office stage arrives
  const levelOf = i => { const l = IT.ui.street.officeLevels(); return l[stages()[i].at - 1]; };
  // the room to draw: yours, or a look at a stage you have left or not reached yet
  function shown(app) {
    const st = app.state, d = O.ensure(st), v = view(app), i = v.look == null ? d.stage : v.look, own = i === d.stage;
    if (own) return { i, own, up: st.office || 0, d, staff: st.ops ? st.ops.teams.claims.n + st.ops.teams.sales.n : 5 };
    const R = O.room(i), up = i < d.stage ? stages()[i + 1].at - 1 : stages()[i].at;
    return { i, own, up, staff: 99, d: { stage: i, wall: R.wall, floor: R.floor, put: O.layout(i, i < d.stage ? up : 99).map(l => [l[0], l[1], l[2], l[3], 0]) } };
  }
  const shortName = st => st.meta.companyName.replace(/\s+(Berhad|Bhd\.?)$/i, '');

  // the same room from above, as a flat plan: for browsers without 3D
  function plan(x, sel) {
    const R = O.room(x.d.stage), fl = D().floors.find(f => f.id === x.d.floor), wl = D().walls.find(w => w.id === x.d.wall), FILL = { work: '#c98f55', sit: '#4a78c2', green: '#3f9b57', cosy: '#e58b3a', fun: '#8b62b5' };
    const S = 40, th = x.d.put.map((p, k) => { const i = O.item(p[0]), wall = O.kind(i) === 'wall', a = wall ? null : O.area(p);
      const r = wall ? (p[2] % 2 ? [p[2] === 1 ? R.w * S : -9, p[1] * S, 9, i.w * S] : [p[1] * S, p[2] ? R.d * S : -9, i.w * S, 9]) : [a.x * S + 3, a.z * S + 3, a.w * S - 6, a.d * S - 6];
      return { rug: O.kind(i) === 'rug', s: `<g data-action="of-pick" data-k="${k}"><title>${F.esc(i.name)}</title><rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="4" fill="${wall ? '#c9358a' : FILL[i.cat]}" fill-opacity="${O.kind(i) === 'rug' ? .35 : 1}" stroke="${k === sel ? '#ff7a00' : '#161616'}" stroke-width="${k === sel ? 5 : 1.5}"/>${wall || O.kind(i) === 'rug' ? '' : `<text x="${r[0] + r[2] / 2}" y="${r[1] + r[3] / 2 + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${F.esc(i.name.slice(0, Math.max(4, Math.floor(r[2] / 6.4))))}</text>`}</g>` }; });
    return `<svg class="o3-plan" viewBox="-14 -14 ${R.w * S + 28} ${R.d * S + 28}" role="img" aria-label="Your office from above"><rect x="-10" y="-10" width="${R.w * S + 20}" height="${R.d * S + 20}" fill="${wl.col}" stroke="#161616" stroke-width="2"/><rect width="${R.w * S}" height="${R.d * S}" fill="${fl.col[0]}"/>
      <rect x="${R.door * S}" y="${R.d * S - 3}" width="${2 * S}" height="14" fill="#8fd3ff"/>${th.filter(t => t.rug).concat(th.filter(t => !t.rug)).map(t => t.s).join('')}</svg>`;
  }

  function shop(app, d, v) {
    const cats = `<div class="of-cats" role="group" aria-label="What to buy">${D().cats.map(([k, n]) => `<button class="chip-btn" data-action="of-cat" data-c="${k}" aria-pressed="${v.cat === k}">${n}</button>`).join('')}</div>`;
    if (v.cat === 'paint') {
      const sw = (w, l) => `<div class="of-swatches">${l.map(x => { const mine = !x.price || d.looks.includes(w + ':' + x.id) || O.room(d.stage)[w] === x.id, on = d[w] === x.id, c = [].concat(x.col);
        return `<button class="of-sw ${on ? 'on' : ''}" data-action="of-paint" data-w="${w}" data-id="${x.id}" aria-pressed="${on}" ${mine || d.coins >= x.price ? '' : 'disabled'}><i style="background:linear-gradient(135deg, ${c[0]} 50%, ${c[1] || c[0]} 50%)"></i><span>${x.name}</span>${on ? '<b>&#10003;</b>' : mine ? '' : coin(x.price)}</button>`; }).join('')}</div>`;
      return `${cats}<h3>Walls</h3>${sw('wall', D().walls)}<h3>Floor</h3>${sw('floor', D().floors)}`;
    }
    const T = V().thumbs;
    return `${cats}<ul class="of-shop">${D().items.filter(i => i.cat === v.cat).map(i => { const ok = O.open(app.state, i), can = ok && d.coins >= i.price;
      return `<li><button class="of-item ${ok ? '' : 'locked'}" data-action="of-buy" data-id="${i.id}" ${can ? '' : 'aria-disabled="true"'}><span class="of-pic" data-thumb="${i.id}">${T[i.id] ? `<img src="${T[i.id]}" alt="">` : ''}</span><b>${F.esc(i.name)}</b>${ok ? coin(i.price) : `<small>&#128274; Level ${levelOf(i.stage)}</small>`}</button></li>`; }).join('')}</ul>`;
  }
  function things(app, d) {
    const name = p => F.esc(O.item(p[0]).name);
    return `${d.box.length ? `<h3>Store room</h3><ul class="of-list">${d.box.map((b, k) => `<li><button class="chip-btn" data-action="of-unbox" data-k="${k}">${name(b)} <span aria-hidden="true">&#8593;</span><span class="sr-only">: put it in the room</span></button></li>`).join('')}</ul>` : ''}
      <h3>In the room</h3><ul class="of-list">${d.put.map((p, k) => `<li><button class="chip-btn" data-action="of-pick" data-k="${k}" aria-pressed="${app.view.office.sel === k}">${name(p)}</button></li>`).join('')}</ul>`;
  }
  const what = w => w === 'paint' ? 'New paint' : w === 'cat:green' ? 'Plants' : w === 'cat:rug' ? 'Rug or mat' : w.split('|').map(i => O.item(i).name).join(' or ');
  function quests(app) {
    const q = O.quests(app.state), open = q.filter(x => !x.done), done = q.length - open.length;
    return `<p class="of-done"><span class="stars" aria-hidden="true">${'&#9733;'.repeat(done)}<i>${'&#9733;'.repeat(q.length - done)}</i></span> ${done} of ${q.length}</p>
      ${open.slice(0, 3).map(x => `<article class="of-quest">${IT.ui.people.portrait(x.who, 52)}<div><h3>${F.esc(x.title)} ${coin('+' + x.coins)}</h3><p>${F.esc(x.say)}</p><ul>${x.need.map(n => `<li class="${n.have >= n.n ? 'ok' : ''}"><span aria-hidden="true">${n.have >= n.n ? '&#10003;' : '&#9675;'}</span> ${F.esc(what(n.what))}${n.n > 1 ? ` ${n.have}/${n.n}` : ''}</li>`).join('')}</ul></div></article>`).join('') || '<p>Every wish came true. What an office!</p>'}`;
  }

  // the name and buttons of the thing you picked
  function bar(app, d) {
    const k = app.view.office.sel, p = d.put[k]; if (!p) return '<p class="of-hint muted small">Tap a thing to move it.</p>';
    const i = O.item(p[0]), wall = O.kind(i) === 'wall', b = (a, x, l, s) => `<button class="btn small" data-action="${a}" ${x} aria-label="${l}" title="${l}">${s}</button>`;
    return `<div class="of-bar" role="group" aria-label="${F.esc(i.name)}"><b>${F.esc(i.name)}</b><span>${b('of-move', 'data-x="-1" data-z="0"', 'Left', '&#9664;')}${wall ? '' : b('of-move', 'data-x="0" data-z="-1"', 'Back', '&#9650;') + b('of-move', 'data-x="0" data-z="1"', 'Forward', '&#9660;')}${b('of-move', 'data-x="1" data-z="0"', 'Right', '&#9654;')}${wall ? '' : b('of-turn', '', 'Turn', '&#8635;')}</span>
      <button class="btn small" data-action="of-store">Store</button>${p[4] ? `<button class="btn small" data-action="of-sell">Return ${coin('+' + i.price)}</button>` : ''}<button class="btn small primary" data-action="of-pick" data-k="-1">Done</button></div>`;
  }

  // after a change: thank the people whose wish came true, save, draw again
  function changed(app, r, sound) {
    if (!r) return;
    IT.ui.feel.play(r.done.length ? 'wish' : sound || 'place');
    r.done.forEach(q => { const p = IT.people.find(q.who); app.toast(`${p.name}: "${q.title}" done! +${q.coins} coins`, 'good'); });
    if (r.done.length) view(app).party = true;
    app.saveNow(); app.render();
  }
  const act = (app, op, ...a) => IT.game.office(app.state, op, ...a);
  function step(app, dx, dz, keepView) {
    const v = view(app), d = O.ensure(app.state), p = d.put[v.sel]; if (!p) return false;
    let r;
    if (O.kind(O.item(p[0])) === 'wall') {          // along the wall; round the corner when it ends
      const s = (dx || dz) * (p[2] === 0 || p[2] === 3 ? 1 : -1), R = O.room(d.stage), order = [3, 0, 1, 2]; let w = p[2], a = p[1];
      for (let n = 0; n < 60 && !r; n++) { a += p[2] === 3 || w === 3 ? -s : s; const len = w % 2 ? R.d : R.w;
        if (a < 0 || a >= len) { const k = (order.indexOf(w) + (dx > 0 || dz > 0 ? 1 : 3)) % 4, fromEnd = dx < 0 || dz < 0; w = order[k]; const l = w % 2 ? R.d : R.w; a = (w === 0 || w === 1) === !fromEnd ? 0 : l - 1; }
        r = act(app, 'move', v.sel, a, w, 0); }
    } else {
      // jump over what stands in the way
      for (let n = 1; n < 16 && !r; n++) r = act(app, 'move', v.sel, p[1] + dx * n, p[2] + dz * n, p[3]);
    }
    if (!r) return false;
    IT.ui.feel.play('turn');
    if (keepView) { app.saveNow(); paintView(app, true); } else { app.saveNow(); app.render(); }
    return true;
  }
  function paintView(app, keep) {
    const x = shown(app), v = view(app), E = V(); E.sel = x.own && v.mode === 'in' ? (v.sel == null ? -1 : v.sel) : -1;
    E.show(v.mode === 'in' ? { d: x.d, staff: x.staff } : { stage: x.i, up: x.up, name: shortName(app.state) }, keep);
    E.canvas.setAttribute('aria-label', `${stages()[x.i].name}, ${v.mode === 'in' ? 'inside' : 'from the street'}. Arrow keys turn the view, plus and minus zoom.`); E.canvas.setAttribute('role', 'img');
  }

  IT.ui.screens.office = {
    title: 'My office',
    subtitle: () => 'Decorate for fun. It costs coins, never company money.',
    render(app) {
      const st = app.state, d = O.ensure(st), v = view(app), x = shown(app), S = stages(); if (v.sel == null || !d.put[v.sel]) v.sel = -1;
      const tabs = [['shop', 'Shop'], ['quests', 'Wishes'], ['things', 'My things']], ready = O.quests(st).filter(q => !q.done).length;
      const b = (a, l, s, o) => `<button class="o3-btn" data-action="${a}" ${o || ''} aria-label="${l}" title="${l}">${s}</button>`;
      return `<div class="of-wrap"><section class="card of-view" aria-label="Your office in 3D">
          <div class="of-top"><div class="seg" role="group" aria-label="View"><button class="${v.mode === 'in' ? 'on' : ''}" data-action="of-mode" data-m="in" aria-pressed="${v.mode === 'in'}">Inside</button><button class="${v.mode === 'out' ? 'on' : ''}" data-action="of-mode" data-m="out" aria-pressed="${v.mode === 'out'}">Street</button></div><span class="of-purse">${d.streak > 1 ? `<small>${d.streak} good quarters in a row</small> ` : ''}${coin(d.coins)}</span></div>
          <div class="o3-host" id="o3-host"><div class="o3-wait muted">Building&hellip;</div>
            <div class="o3-ctl">${b('of-spin', 'Turn left', '&#8634;', 'data-d="-1"')}${b('of-spin', 'Turn right', '&#8635;', 'data-d="1"')}${b('of-zoom', 'Closer', '+', 'data-k="1.25"')}${b('of-zoom', 'Further away', '&minus;', 'data-k="0.8"')}</div>
            ${x.own ? '' : `<div class="o3-peek">${x.i > d.stage ? `&#128274; Yours at level ${levelOf(x.i)}` : 'Your old place'} <button class="btn small primary" data-action="of-look" data-i="${d.stage}">Back to mine</button></div>`}</div>
          ${x.own && v.mode === 'in' ? bar(app, d) : ''}
          <ol class="of-stages">${S.map((s, i) => `<li><button class="${i === x.i ? 'on' : ''} ${i > d.stage ? 'locked' : ''}" data-action="of-look" data-i="${i}" aria-pressed="${i === x.i}"><b>${F.esc(s.short)}</b><small>${i === d.stage ? 'Yours now' : i < d.stage ? '&#10003;' : '&#128274; Level ' + levelOf(i)}</small></button></li>`).join('')}</ol></section>
        <section class="card of-side" aria-label="Decorate"><div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button class="tab ${v.tab === k ? 'active' : ''}" role="tab" aria-selected="${v.tab === k}" data-action="of-tab" data-t="${k}">${n}${k === 'quests' && ready ? ` <span class="muted small">${ready}</span>` : ''}</button>`).join('')}</div>
          <div class="of-body">${v.tab === 'shop' ? shop(app, d, v) : v.tab === 'quests' ? quests(app) : things(app, d)}</div></section></div>`;
    },
    after(app, el) {
      const seen = act(app, 'visit'); if (seen) { changed(app, seen); return; }
      const v = view(app), E = V(), host = el.querySelector('#o3-host'), wait = host.querySelector('.o3-wait');
      if (v.focus) { const f = el.querySelector(v.focus); if (f) f.focus({ preventScroll: true }); v.focus = null; }
      if (v.party) { v.party = false; host.insertAdjacentHTML('beforeend', `<div class="celebrate" aria-hidden="true">${'<i></i>'.repeat(28)}</div>`); }
      E.on = {
        edit: () => app.screen === 'office' && shown(app).own && v.mode === 'in',
        nudge: (dx, dz) => { const p = O.ensure(app.state).put[v.sel]; if (!p || O.kind(O.item(p[0])) === 'wall') return false; const r = act(app, 'move', v.sel, p[1] + dx, p[2] + dz, p[3]); if (r) { IT.ui.feel.play('turn'); app.saveNow(); paintView(app, true); } return !!r; },
        pick: k => { if (!shown(app).own || k === v.sel) return; v.sel = k; app.render(); }
      };
      const key = [v.mode, shown(app).i, app.state.meta.seed].join(), keep = E.key === key; E.key = key;
      const fill = () => E.pictures([...el.querySelectorAll('[data-thumb]')].map(x => x.dataset.thumb), (id, src) => { const t = document.querySelector(`[data-thumb="${id}"]`); if (t) t.innerHTML = `<img src="${src}" alt="">`; });
      const go = ok => {
        if (!host.isConnected) return;
        if (!ok) { wait.outerHTML = v.mode === 'in' ? plan(shown(app), v.sel) : `<div class="o3-flat">${IT.ui.street.picture(app.state)}</div>`; host.classList.add('flat'); return; }
        wait.remove(); host.prepend(E.canvas); paintView(app, keep); fill();
      };
      if (E.ready) go(true); else E.init().then(go);
      if (!E.keys) { E.keys = true; document.addEventListener('keydown', e => {
        if (e.target !== E.canvas || e.ctrlKey || e.metaKey || e.altKey) return; const w = view(IT.App), m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; let used = true;
        if (m && w.sel >= 0) { const [x, z] = E.way(m[0], m[1]); step(IT.App, x, z, true); }
        else if (m) { if (m[0]) E.turn(m[0] * 0.2); else E.tilt(-m[1] * 0.12); }
        else if (e.key === '+' || e.key === '=') E.near(1.15); else if (e.key === '-') E.near(0.87); else used = false;
        if (used) { e.preventDefault(); e.stopPropagation(); }
      }, true); }
    },
    actions: {
      'of-mode'(app, el) { const v = view(app); v.mode = el.dataset.m; v.focus = `[data-m="${v.mode}"]`; app.render(); },
      'of-look'(app, el) { const v = view(app), i = Number(el.dataset.i); v.look = i === O.ensure(app.state).stage ? null : i; v.sel = -1; v.focus = `.of-stages [data-i="${i}"]`; app.render(); },
      'of-tab'(app, el) { const v = view(app); v.tab = el.dataset.t; v.focus = `[data-t="${v.tab}"]`; app.render(); },
      'of-cat'(app, el) { const v = view(app); v.cat = el.dataset.c; v.focus = `[data-c="${v.cat}"]`; app.render(); },
      'of-spin'(app, el) { V().turn(Number(el.dataset.d) * Math.PI / 4); },
      'of-zoom'(app, el) { V().near(Number(el.dataset.k)); },
      'of-pick'(app, el) { const v = view(app), k = Number(el.dataset.k); v.look = null; v.mode = 'in'; v.sel = v.sel === k ? -1 : k; v.focus = v.sel >= 0 ? '.of-bar button' : '.o3-canvas'; app.render(); },
      'of-buy'(app, el) {
        const v = view(app), i = O.item(el.dataset.id), d = O.ensure(app.state);
        if (!O.open(app.state, i)) { app.toast(`${i.name}: from level ${levelOf(i.stage)}`, 'bad'); return; }
        if (d.coins < i.price) { app.toast(`${i.price - d.coins} more coins needed. Levels, goals and good quarters bring coins.`, 'bad'); return; }
        const r = act(app, 'buy', i.id); if (!r) return; v.look = null; v.mode = 'in'; v.sel = r.res.at; v.focus = `[data-id="${i.id}"]`;
        if (r.res.at < 0) app.toast(i.name + ' is in the store room: no free place'); changed(app, r, 'coin');
      },
      'of-paint'(app, el) { const v = view(app); v.look = null; v.mode = 'in'; v.focus = `[data-w="${el.dataset.w}"][data-id="${el.dataset.id}"]`; changed(app, act(app, 'paint', el.dataset.w, el.dataset.id), 'paint'); },
      'of-move'(app, el) { const [x, z] = V().ready ? V().way(Number(el.dataset.x), Number(el.dataset.z)) : [Number(el.dataset.x), Number(el.dataset.z)]; view(app).focus = `.of-bar [data-x="${el.dataset.x}"][data-z="${el.dataset.z}"]`; if (!step(app, x, z)) app.toast('No room there', 'bad'); },
      'of-turn'(app) { const v = view(app); v.focus = '[data-action="of-turn"]'; const r = act(app, 'turn', v.sel); if (r) changed(app, r, 'turn'); else app.toast('No room to turn', 'bad'); },
      'of-store'(app) { const v = view(app), r = act(app, 'store', v.sel); v.sel = -1; v.tab = 'things'; changed(app, r); },
      'of-unbox'(app, el) { const v = view(app), r = act(app, 'unbox', Number(el.dataset.k)); if (!r) { app.toast('No free place for it', 'bad'); return; } v.look = null; v.mode = 'in'; v.sel = r.res.at; changed(app, r); },
      'of-sell'(app) { const v = view(app), r = act(app, 'sell', v.sel); v.sel = -1; changed(app, r); }
    }
  };
  IT.ui.coin = coin;
})(globalThis.IT = globalThis.IT || {});
