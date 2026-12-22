/* =====================================================================
   MAP PANEL - the Johor map that slides in from the right, on every
   screen. Like glancing out of a helicopter window: the green state
   from above, floodwater filling the districts it reaches, and this
   month's claims popping up where they happen, with a short feed of
   the biggest ones underneath.
   It only reads the game; it never changes a number.
   Open and close: the "Johor map" tab on the right edge, the M key,
   or Escape to close. Hidden on the Johor map screen itself.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt;

  const Panel = {
    el: null, open: false, drawnKey: null, animatedT: null,

    mount(app) {
      this.open = !!IT.save.getPref('mapPanel', false) && !phone();   // on a phone the panel covers the whole page, so it never starts open
      const el = document.createElement('aside');
      el.id = 'mappanel'; el.className = 'mp'; el.setAttribute('aria-label', 'Johor map panel');
      el.innerHTML = `<button class="mp-handle" data-action="mp-toggle" aria-controls="mp-body" title="Shortcut: M"><span aria-hidden="true">&#128506;</span> Johor map</button>
        <div class="mp-body" id="mp-body"></div>`;
      const after = document.getElementById('app');
      after.parentNode.insertBefore(el, after.nextSibling);
      this.el = el;
      this.sync(app);
    },

    // called after every App.render(): position, show or hide, redraw if the month changed
    update(app) {
      if (!this.el) this.mount(app);
      const st = app.state, el = this.el;
      const away = !st || app.screen === 'map';
      el.hidden = away;
      document.body.classList.toggle('has-mp', !away);
      document.body.classList.toggle('mp-open', !away && this.open);
      if (away) return;
      const top = document.querySelector('.topbar');
      if (top) el.style.top = Math.round(top.getBoundingClientRect().bottom) + 'px';
      this.sync(app);
      if (this.open) this.draw(app, false);
    },

    sync() {
      const el = this.el;
      el.classList.toggle('open', this.open);
      const h = el.querySelector('.mp-handle');
      h.setAttribute('aria-expanded', String(this.open));
      h.setAttribute('aria-label', this.open ? 'Close the Johor map' : 'Open the Johor map');
      el.querySelector('.mp-body').inert = !this.open;
    },

    draw(app, force) {
      const st = app.state;
      // what the picture depends on: the month, open districts, products sold
      const key = [st.t, IT.districts.list().filter(d => IT.districts.isOpen(st, d.key)).length, IT.products.activeKeys(st).length, st.claims.open.length].join(':');
      if (!force && key === this.drawnKey) return;
      this.drawnKey = key;
      const animate = this.animatedT !== st.t;     // the "live" show plays once per month
      this.animatedT = st.t;
      const M = IT.ui.mapParts;
      const stats = M.districtStats(st, 1);
      const flood = M.floodNow(st);
      const hit = flood ? stats.filter(s => M.floodReaches(flood, s.d.key)).map(s => s.d.name) : [];
      const claims = IT.ui.stories.recentClaims(st, 1);
      const cost = claims.reduce((s, c) => s + c.amt, 0);
      const feed = claims.slice().sort((a, b) => b.amt - a.amt).slice(0, 6);
      const svg = M.stateSvg(st, stats, { panel: true, animate, district: null, hide: {} });
      this.el.querySelector('.mp-body').innerHTML = `
        <div class="mp-head"><h2>Johor from above</h2><span class="mp-live">LIVE</span><span class="mp-month">${F.month(st.t)}</span>
          <button class="mp-close" data-action="mp-toggle" aria-label="Close the Johor map">&#10005;</button></div>
        <div class="mp-map">${svg}<div class="mp-clouds" aria-hidden="true"></div></div>
        ${hit.length ? `<p class="mp-flood"><span aria-hidden="true">&#127754;</span> <b>Flood:</b> water in ${F.esc(hit.join(', '))}</p>` : ''}
        <div class="mp-sum"><span><b>${claims.length}</b> new claim${claims.length === 1 ? '' : 's'} last month</span><span>costing about <b>${F.rm(cost)}</b></span></div>
        ${feed.length ? `<ul class="mp-feed${animate ? ' anim' : ''}" aria-label="Biggest claims last month">${feed.map((c, i) => {
            const d = IT.districts.get(IT.districts.ofClaim(c));
            return `<li style="animation-delay:${(0.5 + i * 0.25).toFixed(2)}s">${M.legendShape(IT.ui.FAMILY[c.p], c.amt >= IT.products.get(c.p).sev.largeMin)}
              <span><b>${F.esc(d ? d.name : 'Johor')}</b> &middot; ${F.esc(IT.ui.stories.sentence(c))} &middot; <b class="amt">${F.rm(c.amt)}</b></span></li>`; }).join('')}</ul>`
          : '<div class="mp-empty">' + IT.ui.empty('No claims last month. Play a month and they will pop up here.') + '</div>'}
        <div class="mp-foot"><button class="btn small" data-action="mp-full">Open the full map</button><span class="muted small">Click a district to look closer.</span></div>`;
    },

    // going to another screen on a phone puts the map away
    away() { if (this.open && phone()) this.toggle(IT.App, false); },
    toggle(app, open) {
      this.open = open == null ? !this.open : open;
      IT.save.setPref('mapPanel', this.open);
      document.body.classList.toggle('mp-open', this.open);
      this.sync(app);
      if (this.open) { this.draw(app, true); const c = this.el.querySelector('.mp-close'); if (c) c.focus({ preventScroll: true }); }
      else this.el.querySelector('.mp-handle').focus({ preventScroll: true });
    }
  };

  const phone = () => typeof matchMedia === 'function' && matchMedia('(max-width: 720px)').matches;
  IT.ui.mapPanel = Panel;
  Object.assign(IT.ui.actions, {
    'mp-toggle'(app) { Panel.toggle(app); },
    'news-map'(app) { app.closeModal(); if (app.screen === 'map') return; Panel.animatedT = null; Panel.toggle(app, true); },
    'mp-full'(app) { Panel.toggle(app, false); app.screen = 'map'; app.render(); },
    'mp-district'(app, el) {
      Panel.toggle(app, false);
      app.view.map = Object.assign(app.view.map || { zoom: 'state', area: null, months: 1, risk: false }, { zoom: 'state', district: el.dataset.k });
      app.screen = 'map'; app.render();
    }
  });
})(globalThis.IT = globalThis.IT || {});
