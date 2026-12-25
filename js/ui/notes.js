/* =====================================================================
   NOTES - what used to pile up in the corner (iteration 41).
   Every small message (news flash, Madam Helena, a claim you signed)
   goes into one tray behind the bell in the top bar. Only ONE card is
   ever shown on top of the page, for a few seconds, and never over an
   open pop-up. The tray lives until the page is closed.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, KEEP = 30, SHOW_MS = 7000;
  let list = [], fresh = [], timer = null, nextId = 1;
  const root = () => document.getElementById('toast-root'), tray = () => document.getElementById('notes-tray');
  const unread = () => list.filter(n => !n.read).length;
  const pic = (s, w) => s.face ? `<img class="flash-face" src="${IT.ui.face(s.face)}" alt="" width="${w}" height="${w}">` : s.art ? `<img src="${IT.ui.comics.url(s.art)}" alt="" width="96" height="48">` : '';
  const kicker = s => F.esc(s.kicker || (s.tone === 'good' ? 'Good news' : 'News flash'));

  function add(app, s) {
    const n = Object.assign({ id: nextId++, t: app.state ? Math.max(0, app.state.t - 1) : 0, read: false }, s);
    list.unshift(n); fresh.push(n);
    if (list.length > KEEP) list.length = KEEP;
    bell(); show(app);
  }
  function hide() { clearTimeout(timer); timer = null; const el = root() && root().querySelector('.flash'); if (el) el.remove(); }

  // the one card: the first new note, and how many more wait behind the bell
  function show(app) {
    if (app.modalOpen || !fresh.length || !root()) return;
    if (tray() && !tray().hidden) { fresh = []; open(app); return; }
    hide();
    const s = fresh[0], more = fresh.length - 1, el = document.createElement('div');
    el.className = 'flash ' + s.tone; el.setAttribute('role', 'status');
    el.innerHTML = `${pic(s, 56)}<div><div class="flash-k">${kicker(s)}</div><b>${F.esc(s.title)}</b><div class="small">${F.esc(s.sub || '')}</div>
      ${more ? `<button class="flash-more" data-action="notes-open">${more} more note${more > 1 ? 's' : ''}</button>` : ''}</div><button class="flash-x" data-action="note-close" aria-label="Close this note">&#10005;</button>`;
    root().appendChild(el); IT.ui.sound.play('note');
    const wait = () => { timer = setTimeout(done, SHOW_MS); };
    // reading it with the mouse or the keyboard keeps it open
    ['mouseenter', 'focusin'].forEach(e => el.addEventListener(e, () => clearTimeout(timer)));
    ['mouseleave', 'focusout'].forEach(e => el.addEventListener(e, () => { clearTimeout(timer); wait(); }));
    wait();
  }
  function done() { fresh = []; hide(); }
  function close() { if (fresh[0]) fresh[0].read = true; done(); bell(); }   // the ones behind it stay unread in the tray

  function open() {
    const el = tray(); if (!el) return;
    done();
    el.innerHTML = `<div class="nt-head"><h2 id="nt-title">Notes</h2>${list.length ? '<button class="btn small" data-action="notes-clear">Clear all</button>' : ''}<button class="btn small" data-action="notes-close">Close</button></div>
      ${list.length ? `<ul class="nt-list">${list.map(n => `<li class="nt ${n.tone} ${n.read ? '' : 'new'}">${pic(n, 44)}<div><div class="nt-k">${kicker(n)} <span>${F.month(n.t)}</span>${n.read ? '' : '<b class="nt-new">new</b>'}</div><b>${F.esc(n.title)}</b>${n.sub ? `<div class="small">${F.esc(n.sub)}</div>` : ''}</div></li>`).join('')}</ul>`
        : '<p class="muted nt-empty">Nothing new. News, claims you signed and messages from Madam Helena land here.</p>'}`;
    el.hidden = false; list.forEach(n => { n.read = true; }); bell();
    const b = el.querySelector('[data-action="notes-close"]'); if (b) b.focus({ preventScroll: true });
  }
  function shut(focus) { const el = tray(); if (!el || el.hidden) return false; el.hidden = true; bell(); const b = document.querySelector('.bell'); if (b && focus) b.focus(); return true; }
  // `from`: forget what was said in months that no longer happened (Undo); nothing: a different game
  function reset(from) { list = from == null ? [] : list.filter(n => n.t < from); done(); shut(); bell(); }

  function bellHTML() {
    const n = unread(), isOpen = tray() && !tray().hidden;
    return `<button class="btn ghost bell ${n ? 'on' : ''}" data-action="notes-toggle" aria-expanded="${!!isOpen}" aria-controls="notes-tray" aria-label="Notes${n ? ': ' + n + ' new' : ''}" title="News, claims you signed, and messages">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v4l-2 4h16l-2-4V9a6 6 0 0 0-6-6z" fill="${n ? '#ffd23f' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 19.5a2.6 2.6 0 0 0 5 0" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>${n ? `<span class="bell-n">${n}</span>` : ''}</button>`;
  }
  function bell() { const b = document.querySelector('.bell'); if (b) b.outerHTML = bellHTML(); }

  IT.ui.notes = { hide() { if (root() && root().querySelector('.flash')) done(); }, add, show, open, shut, close, reset, bellHTML, clear() { list = []; fresh = []; open(); }, isOpen: () => !!tray() && !tray().hidden, count: () => ({ all: list.length, unread: unread() }) };
})(globalThis.IT = globalThis.IT || {});
