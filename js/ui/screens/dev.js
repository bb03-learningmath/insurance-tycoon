/* =====================================================================
   DEVELOPER MENU - testing tools. Using any of them stamps the save as
   a DEV RUN so it never mixes with a normal game.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products;
  const val = id => (document.getElementById(id) || {}).value;

  IT.ui.screens.dev = {
    title: 'Developer menu',
    subtitle: () => 'Testing tools. Anything you do here marks this game as a DEV RUN in the save file.',
    render(app) {
      const st = app.state;
      const presets = (IT.PRESETS || []).map(p => `<tr><td><b>${F.esc(p.name)}</b><div class="muted small">${F.esc(p.desc)}</div></td><td class="nowrap">${F.month(p.month)}</td><td><button class="btn small" data-action="preset" data-id="${p.id}">Load</button></td></tr>`).join('');
      const checks = st.checks.slice().reverse().map(c => `<tr><td>${F.month(c.t)}</td><td class="mono">${F.esc(c.code)}</td><td>${F.esc(c.msg)}</td></tr>`).join('');
      return `<div class="grid-2">
        <section class="card"><h2>Fast-forward (autopilot)</h2>
          <p class="small muted">Keeps your prices, nudges them up if claims run hot (down if very profitable), and stops early on a big shock, level-up or game over. Decision cards are answered automatically.</p>
          <label class="check"><input type="checkbox" ${app.view.ffStop === false ? '' : 'checked'} id="ff-stop"> Stop when a flood or pandemic starts</label>
          <div class="btn-row">${[1, 2, 4, 8, 20].map(n => `<button class="btn" data-action="ff" data-n="${n}">${n} quarter${n > 1 ? 's' : ''}</button>`).join('')}</div>
          <h3>Replay</h3><p class="small muted">Rerun from the start of the current quarter with the same seed. With the same decisions the result must be identical.</p>
          <button class="btn" data-action="replay" ${IT.game.hasReplay() ? '' : 'disabled'}>Replay this quarter</button>
          <h3>Seed</h3><p>Seed <b class="mono">${st.meta.seed}</b> &middot; random position <span class="mono">${st.rng}</span></p>
        </section>
        <section class="card"><h2>Time machine (preset saves)</h2>
          <p class="small muted">Made by a bot playing real games (tools/make-presets.js).</p>
          <table class="table compact"><tbody>${presets || '<tr><td class="muted">presets/presets.js not found</td></tr>'}</tbody></table></section>
      </div>
      <div class="grid-2">
        <section class="card"><h2>Set values</h2>
          <div class="form-grid">
            <label>Level <input id="dev-level" type="number" min="1" max="${IT.ladder.max()}" value="${st.level}"></label><button class="btn small" data-action="dev-level">Set</button>
            <label>Cash (RM) <input id="dev-cash" type="number" value="${Math.round(st.cash)}"></label><button class="btn small" data-action="dev-cash">Set</button>
            <label>Extra reserves (RM) <input id="dev-margin" type="number" value="${Math.round(st.finance.reserveMargin || 0)}"></label><button class="btn small" data-action="dev-margin">Set</button>
            <label>Jump to month <select id="dev-jump">${Array.from({ length: 24 }, (_, i) => st.t + 1 + i * 3).map(t => `<option value="${t}">${F.month(t)}</option>`).join('')}</select></label><button class="btn small" data-action="dev-jump">Go</button>
          </div></section>
        <section class="card"><h2>Unlock and trigger</h2>
          <div class="btn-row wrap">${P.list().filter(p => !P.isUnlocked(st, p.key)).map(p => `<button class="btn small" data-action="dev-unlock" data-key="${p.key}">Unlock ${F.esc(p.short)}</button>`).join('') || '<span class="muted small">All products unlocked</span>'}</div>
          <div class="btn-row wrap">${IT.districts.list().filter(d => !IT.districts.isOpen(st, d.key)).map(d => `<button class="btn small" data-action="dev-district" data-key="${d.key}">Open ${F.esc(d.name)}</button>`).join('') || '<span class="muted small">All districts open</span>'}</div>
          <div class="btn-row wrap">${IT.CONFIG.events.map(e => `<button class="btn small warn" data-action="dev-event" data-id="${e.id}">${F.esc(e.name)}</button>`).join('')}</div>
          <p class="muted small">Triggered events start now and affect the next month you play.</p></section>
      </div>
      <section class="card"><h2>Bug checks <span class="chip ${st.checks.length ? 'bad' : 'good'}">${st.checks.length ? st.checks.length + ' flags' : 'all clear'}</span></h2>
        <p class="small muted">After every month the game checks for impossible states: negative customers, reserves that don't match open claims, money that doesn't reconcile, ratios out of range, NaN values.</p>
        <table class="table compact"><thead><tr><th>Month</th><th>Code</th><th>Problem</th></tr></thead><tbody>${checks || '<tr><td colspan="3" class="muted">No problems found.</td></tr>'}</tbody></table>
        ${st.meta.devActions.length ? `<h3>Developer actions in this save</h3><ul class="plain small">${st.meta.devActions.slice(-10).reverse().map(a => `<li>${F.month(a.t)}: ${F.esc(a.action)}</li>`).join('')}</ul>` : ''}
      </section>`;
    },
    actions: {
      ff(app, el) {
        const stopBox = document.getElementById('ff-stop'); app.view.ffStop = stopBox ? stopBox.checked : true;
        const log = IT.game.fastForward(app.state, Number(el.dataset.n), { stopOn: { event: app.view.ffStop ? 'major' : false, level: true, gameOver: true } });
        IT.save.autosave(app.state);
        app.queue.push({ type: 'fastforward', log });
        if (log.stopReason === 'level') log.levelUps.forEach(l => app.queue.push({ type: 'level', res: l }));
        if (log.stopReason === 'gameover') app.queue.push({ type: 'gameover' });
        app.render(); app.flush();
      },
      replay(app) {
        const before = { cash: app.state.cash, t: app.state.t };
        const r = IT.game.replayQuarter(app.state);
        if (!r) return;
        app.state = r.state;
        app.render();
        app.toast('Replayed from ' + F.month(r.from) + '. Cash now ' + F.rm(r.state.cash, true) + ' (before replay: ' + F.rm(before.cash, true) + ')' + (Math.round(r.state.cash) === Math.round(before.cash) ? ' - identical' : ' - different decisions or prices'));
      },
      preset(app, el) {
        const p = IT.PRESETS.find(x => x.id === el.dataset.id);
        const st = IT.save.deserialize(JSON.parse(JSON.stringify(p.save)));
        IT.game.markDev(st, 'loaded preset ' + p.id);
        app.loadState(st);
        app.screen = 'dashboard'; app.render();
      },
      'dev-level'(app) { IT.game.dev.setLevel(app.state, Number(val('dev-level'))); app.render(); },
      'dev-cash'(app) { IT.game.dev.setCash(app.state, Number(val('dev-cash'))); app.render(); },
      'dev-margin'(app) { IT.game.dev.setReserveMargin(app.state, Number(val('dev-margin'))); app.render(); },
      'dev-jump'(app) { IT.game.dev.jumpTo(app.state, Number(val('dev-jump'))); app.render(); app.toast('Jumped to ' + F.month(app.state.t)); },
      'dev-unlock'(app, el) { IT.game.dev.unlock(app.state, el.dataset.key); app.render(); },
      'dev-district'(app, el) { IT.game.dev.openDistrict(app.state, el.dataset.key); app.render(); },
      'dev-event'(app, el) { IT.game.dev.triggerEvent(app.state, el.dataset.id); app.toast(IT.events.def(el.dataset.id).name + ' triggered'); app.render(); }
    }
  };
})(globalThis.IT = globalThis.IT || {});
