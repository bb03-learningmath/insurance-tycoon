/* =====================================================================
   APP - the "dining room": draws screens, takes the player's orders and
   passes them to the engine. It never calculates game results itself.
   Screens live in js/ui/screens/*.js and register themselves in
   IT.ui.screens. Buttons use data-action="name" and are handled here.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt;
  IT.ui = IT.ui || {}; IT.ui.screens = IT.ui.screens || {};

  // grouped, each with its own small picture (iteration 49)
  const NAV = [
    { id: 'dashboard', label: 'Dashboard', icon: '<path d="M3 11 12 3l9 8v10H3z"/><path d="M9 21v-6h6v6"/>' },
    { id: 'office', label: 'My office', icon: '<path d="M5 21V4h9v17M14 9h5v12M3 21h18"/><path d="M8 8h3M8 12h3M8 16h3"/>' },
    { id: 'map', label: 'Johor map', icon: '<path d="M12 21s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>' },
    { id: 'people', label: 'People', icon: '<path d="M12 20S3 14 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 14 12 20 12 20z"/>' },
    { id: 'inbox', label: 'Inbox', icon: '<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>' },
    { id: 'pricing', label: 'Pricing desk', group: 'Every day', icon: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="8" cy="8" r="1.5"/>' },
    { id: 'claims', label: 'Claims desk', icon: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>' },
    { id: 'ops', label: 'Operations', icon: '<circle cx="8" cy="8" r="3.5"/><path d="M2 21c0-5 12-5 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 15c4-.5 6 2 6 5"/>' },
    { id: 'policies', label: 'Policy register', icon: '<path d="M4 4h16v16H4zM4 9h16M9 9v11"/>' },
    { id: 'licences', label: 'Licences', group: 'Grow', icon: '<rect x="3" y="4" width="18" height="13"/><circle cx="16" cy="15" r="3"/><path d="M14.5 18v4l1.5-1 1.5 1v-4M7 9h7"/>' },
    { id: 'partners', label: 'Partners', icon: '<path d="M2 9l5-3 5 3 5-3 5 3v7l-4 1-6 4-6-4-4-1z"/>' },
    { id: 'takaful', label: 'Takaful', icon: '<path d="M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z"/>' },
    { id: 'reports', label: 'Management report', group: 'Money and rules', icon: '<path d="M4 20V4M4 20h17M8 16v-4M13 16V8M18 16v-7"/>' },
    { id: 'reinsurance', label: 'Reinsurance', icon: '<path d="M3 12a9 9 0 0 1 18 0zM12 12v7a2.5 2.5 0 0 1-5 0"/>' },
    { id: 'invest', label: 'Investments', icon: '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>' },
    { id: 'oversight', label: 'Audit & regulator', icon: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>' },
    { id: 'learn', label: 'Glossary', group: 'Help', icon: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>' },
    { id: 'saves', label: 'Save & load', icon: '<path d="M4 4h13l3 3v13H4z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>' },
    { id: 'dev', label: 'Developer', dev: true, icon: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>' }
  ];

  IT.ui.help = (text, word) => `<button type="button" class="help" data-action="help" data-text="${F.esc(text)}" title="${F.esc(text)}" aria-expanded="false" aria-label="What is ${F.esc(word)}?">?</button>`;
  // close the open explanation; tapping the same "?" again only closes it
  IT.ui.closeHelp = t => { const b = document.querySelector('.help-pop'); if (!b) return false; b.remove(); b.from.setAttribute('aria-expanded', 'false'); if (t && t.closest && t.closest('.help') === b.from) IT.ui.helpShut = b.from; return true; };

  const App = {
    state: null, screen: 'dashboard', queue: [], modalOpen: false,
    prefs: { dev: false, tips: true, sound: true, motion: true, big: false },
    view: {},            // per-screen UI memory (filters, sorting, selected tab)
    lastFastForward: null,
    navOpen: false,      // phone layout: is the fold-away menu open?
    lastSave: null,      // { ok, at (time), t (game month) }: shown in the top bar
    undo: null,          // the game as it was before the last Next month / Next quarter

    init() {
      this.prefs.dev = IT.save.getPref('dev', false);
      this.prefs.tips = IT.save.getPref('tips', true);
      this.prefs.sound = IT.save.getPref('sound', true);
      this.prefs.motion = IT.save.getPref('motion', true);
      this.prefs.big = IT.save.getPref('big', false); document.body.classList.toggle('big-text', !!this.prefs.big);
      document.body.classList.toggle('still', !this.prefs.motion);
      document.addEventListener('click', e => this.onClick(e));
      document.addEventListener('keydown', e => this.onKey(e));
      document.addEventListener('input', e => this.onInput(e));
      document.addEventListener('change', e => this.onChange(e));
      // save when the tab closes or the phone switches to another app
      window.addEventListener('pagehide', () => this.saveNow());
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') this.saveNow(); });
      IT.ui.backup.init();
      const hash = (location.hash || '').replace('#', '');
      // screenshot / test hook: index.html#preset=level50&screen=claims
      const params = new URLSearchParams(hash);
      if (params.get('preset') && IT.PRESETS) {
        const p = IT.PRESETS.find(x => x.id === params.get('preset'));
        if (p) { this.prefs.dev = params.get('dev') !== '0'; const st = IT.save.deserialize(JSON.parse(JSON.stringify(p.save))); IT.game.markDev(st, 'loaded preset ' + p.id); this.loadState(st, true); this.screen = params.get('screen') || 'dashboard'; this.render(); return; }
      }
      this.showStart();
    },

    // ---------------- state ----------------
    loadState(st, quiet, awaySince) {
      this.state = st; this.queue = []; this.tipQueue = []; IT.game.clearReplay(); IT.ui.notes.reset();
      this.view = {}; this.undo = null; this.was = null;
      IT.save.keepPrevious(st);   // another game takes over: keep the one that was here
      this.saveNow();
      this.render();
      if (!st.flags.gameOver) {
        if (st.dilemma) this.queue.push({ type: 'dilemma' });
        if (IT.signoff.view(st)) this.queue.push({ type: 'signoff' });
        if (IT.ui.welcome.wanted(st, awaySince)) this.queue.unshift({ type: 'welcome', since: awaySince });
        this.flush();
      }
      if (!quiet) this.toast('Loaded: ' + st.meta.companyName + ', ' + F.month(st.t));
    },

    newGame(name, seed) {
      const st = IT.game.newGame({ companyName: name || undefined, seed: seed === '' || seed == null ? undefined : (isNaN(Number(seed)) ? seed : Number(seed)) });
      this.loadState(st, true);
      this.screen = 'dashboard';
      this.render();
      this.tip('welcome');
    },

    // ---------------- turns ----------------
    play(kind) {
      const st = this.state;
      if (!st || st.flags.gameOver || this.modalOpen) return;
      const reports = [], before = IT.ui.news.snapshot(st);
      this.was = IT.ui.reach.facts(st);
      const undoText = IT.save.serialize(st, 'Undo'), undoT = st.t;
      do {
        const r = IT.game.playMonth(st);
        reports.push(r);
        if (r.quarter || r.year) IT.save.autosave(st);
        if (r.gameOver || r.events.length || r.dilemma || r.signoff || r.career) break;  // stop to show the news or a decision
      } while (kind === 'quarter' && st.t % 3 !== 0);
      IT.ui.feel.play('month');
      // one step back is allowed, but not out of a game over (that would be a different, easier game)
      this.undo = st.flags.gameOver ? null : { text: undoText, t: undoT };
      this.saveNow();
      this.handleReports(reports, before, kind);
      this.render();
    },

    // ---------------- saving and undo ----------------
    saveNow() {
      if (!this.state) return;
      const ok = IT.save.saveLatest(this.state);
      this.lastSave = { ok, at: Date.now(), t: this.state.t };
      const chip = document.querySelector('.topbar .savechip');
      if (chip) chip.outerHTML = this.saveChip();
    },
    saveChip() {
      const s = this.lastSave;
      if (!s) return '';
      const when = new Date(s.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return s.ok
        ? `<button class="savechip ok" data-action="go" data-screen="saves" title="Your game (${F.month(Math.max(0, s.t))}) is saved in this browser. Open Save & load"><span><span aria-hidden="true">&#10003;</span> Saved</span><small>at ${when}</small></button>`
        : `<button class="savechip bad" data-action="go" data-screen="saves" title="This browser refused to save. Download a backup file from Save & load"><span><span aria-hidden="true">&#9888;</span> Not saved</span><small>download a backup</small></button>`;
    },
    undoMonth() {
      const u = this.undo; if (!u) return;
      const st = IT.save.deserialize(u.text);
      document.getElementById('modal-root').innerHTML = ''; this.modalOpen = false;
      this.state = st; this.queue = []; this.undo = null; this.was = null; IT.game.clearReplay();
      IT.ui.notes.reset(st.t);
      this.saveNow();
      this.render();
      this.toast('Back to the start of ' + F.month(st.t) + '. Change what you like, then play on.');
    },
    // a double-check before a big, permanent spend; run() does it
    confirmSpend(o, run) {
      this.pendingSpend = run;
      this.queue.unshift({ type: 'confirm', o });
      this.flush();
    },

    handleReports(reports, before, kind) {
      const st = this.state;
      // the month's stories: the biggest on the front page (a pop-up), smaller ones as corner flashes
      const N = IT.ui.news, stories = N.collect(st, before || N.snapshot(st), reports), plan = N.plan(stories);
      if (kind && IT.ui.month.wanted(kind, reports, plan)) this.queue.push({ type: 'month', n: reports.length });
      plan.pops.forEach(s => this.queue.push(s.ev ? { type: 'event', ev: s.ev, def: s.def, story: s } : { type: 'goodnews', story: s }));
      if (stories.some(s => s.ev && s.ev.id === 'flood')) this.tip('flood');
      reports.forEach(r => {
        r.letters.forEach(l => this.queue.push({ type: 'letter', letter: l }));
        if (r.year) this.queue.push({ type: 'year', y: r.year, q: r.quarter });
        if (r.career) this.queue.push({ type: 'career', c: r.career });
        else if (r.quarter) this.queue.push({ type: 'quarter', q: r.quarter });
        if (r.dilemma) this.queue.push({ type: 'dilemma' });
        if (r.signoff) { this.queue.push({ type: 'signoff' }); this.tip('signoff'); }
        if (r.year && !r.gameOver && IT.board.canChoose(st)) this.queue.push({ type: 'goals' });
        if (r.level) this.queue.push({ type: 'level', res: r.level });
        if (r.gameOver) this.queue.push({ type: 'gameover' });
      });
      // just-in-time tips
      const last = st.history.months[st.history.months.length - 1];
      if (last && last.reported > 0) this.tip('claims');
      if (st.finance.reserves > 0 && st.t >= 2) this.tip('reserves');
      if (st.t >= 12 && !IT.ui.backup.last(st)) this.tip('backup');
      if (IT.reinsurance.isAvailable(st)) this.tip('reinsurance');
      if (IT.investments.styleAvailable(st, 'balanced')) this.tip('invest');
      if (st.partners && (st.partners.deals.length || st.partners.past.length)) this.tip('coins');
      if (st.oversight && (st.oversight.inspections.length || st.oversight.warnings.length)) this.tip('inspection');
      const lvl = IT.reserves.solvencyLevel(IT.reserves.solvencyRatio(st));
      if (lvl === 'amber' || lvl === 'red' || lvl === 'breach') this.tip('solvency');
      this.checkFirstSteps();
      this.flush();
      plan.flashes.forEach(s => N.flash(this, s));
      // Madam Helena has something to say
      if (N.mode() !== 'none') reports.filter(r => r.remark).slice(-1).forEach(r => N.flash(this, { tone: 'plain helena', kicker: 'Madam Helena, Seri Mahkota', face: r.remark.who, title: '"' + r.remark.text + '"' }));
      // a big claim you left on your desk: what Aishah did with it
      reports.forEach(r => { const x = r.autoSignoff; if (x) N.flash(this, { tone: 'plain', kicker: 'The claim you left', face: 'aishah', title: x.ch === 'inv' ? 'Aishah sent an investigator' : 'Aishah handled it the usual way', sub: F.claimNo(x.id) + ', ' + F.rm(x.ask) }); });
      // how the big claims you signed ended: one card, however many closed
      const ended = reports.reduce((l, r) => l.concat(r.signoffDone || []), []), caught = ended.filter(x => x.out === 'R');
      if (ended.length === 1) {
        const x = ended[0], bad = caught.length === 1;
        N.flash(this, { tone: bad ? 'good' : 'plain', kicker: 'The claim you signed', art: bad ? 'fraud' : null,
          title: bad ? 'The claim was false!' : F.claimNo(x.id) + ' is paid', sub: bad ? 'Your investigator proved it. You saved ' + F.rm(x.saved) + '.' : (x.ch === 'inv' ? 'The investigator found nothing wrong. ' : '') + 'It cost you ' + F.rm(x.net) + '.' });
      } else if (ended.length) {
        const paid = ended.filter(x => x.out !== 'R'), sum = (l, k) => l.reduce((a, x) => a + (x[k] || 0), 0);
        N.flash(this, { tone: caught.length ? 'good' : 'plain', kicker: ended.length + ' claims you signed', art: caught.length ? 'fraud' : null,
          title: caught.length ? caught.length + (caught.length > 1 ? ' were false!' : ' was false!') : 'All paid',
          sub: (caught.length ? 'You saved ' + F.rm(sum(caught, 'saved')) + '. ' : '') + (paid.length ? paid.length + ' paid, for ' + F.rm(sum(paid, 'net')) + '.' : '') });
      }
    },

    // First-steps checklist (shown on the Dashboard during the first two years)
    firstSteps(st) {
      const seen = st.tipsSeen || {};
      return [
        { done: !!seen['visit:pricing'], text: 'Open the <b>Pricing desk</b> and look at your car prices', go: 'pricing' },
        { done: st.t >= 1, text: 'Press <b>Next month</b> to play your first month' },
        { done: !!seen['visit:claims'], text: 'Open the <b>Claims desk</b> to see your first claims', go: 'claims' },
        { done: (st.priceLog || []).length > 0, text: 'Change a price: try <b>+5%</b> on a group with a red loss-ratio bar', go: 'pricing' },
        { done: st.history.quarters.length > 0, text: 'Play to the end of March and read your <b>first quarterly report</b>' },
        { done: !!seen['visit:learn'], text: 'Look up a word in the <b>Glossary</b>', go: 'learn' }
      ];
    },
    checkFirstSteps() {
      const st = this.state; if (!st || st.tipsSeen['firstSteps:done']) return;
      if (this.firstSteps(st).every(x => x.done)) { st.tipsSeen['firstSteps:done'] = true; this.tip('firstSteps'); }
    },

    flush() {
      if (this.modalOpen || !this.queue.length) return;
      const item = this.queue.shift();
      const M = IT.ui.modals;
      const html = M[item.type](this, item);
      if (html) this.modal(html, item.type, item); else this.flush();
    },

    // ---------------- drawing ----------------
    render() {
      const root = document.getElementById('app');
      if (!this.state) { root.innerHTML = ''; if (IT.ui.mapPanel) IT.ui.mapPanel.update(this); return; }
      const st = this.state;
      const scr = IT.ui.screens[this.screen] || IT.ui.screens.dashboard;
      // what the player folded open stays open while they work on the same screen (counted, as some titles repeat)
      const folds = () => { const n = {}; return [...document.querySelectorAll('#screen details, #sidenav details')].map(d => { const k = d.querySelector('summary').textContent.replace(/\d+/g, '#'); n[k] = (n[k] || 0) + 1; return [k + n[k], d]; }); };
      const wasOpen = this.drawn === this.screen ? new Set(folds().filter(x => x[1].open).map(x => x[0])) : new Set();
      this.drawn = this.screen;
      root.innerHTML = `
        <a class="skip-link" href="#screen" data-action="skip">Skip to main content</a>
        ${this.topbar()}
        <div class="layout">
          <nav id="sidenav" class="sidenav${this.navOpen ? ' open' : ''}" aria-label="Main">${this.nav()}</nav>
          <div class="nav-back" data-action="nav-toggle" aria-hidden="true"></div>
          <main id="screen" class="screen" tabindex="0" aria-label="Main content">
            <header class="screen-head"><h1>${F.esc(scr.title)}</h1>${scr.subtitle ? `<div class="muted sub">${IT.ui.more(scr.subtitle(this))}</div>` : ''}</header>
            <div id="tip-slot">${this.tipHTML()}</div>
            ${scr.render(this)}
          </main>
        </div>
        ${this.ticker()}`;
      if (wasOpen.size) folds().forEach(x => { if (wasOpen.has(x[0])) x[1].open = true; });
      if (scr.after) scr.after(this, document.getElementById('screen'));
      if (st.flags.gameOver) document.querySelectorAll('#screen [data-price], #screen [data-action="nudge"], #screen [data-action="price-market"]').forEach(x => { x.disabled = true; });   // the books are closed
      if (IT.ui.mapPanel) IT.ui.mapPanel.update(this);
      document.body.classList.toggle('nav-open', !!this.navOpen);   // phone menu shade follows the menu
      IT.ui.feel.animateCounts(root);
      IT.ui.sound.sync(this);
    },

    // phone layout: the menu folds away behind the menu button
    setNav(open) {
      this.navOpen = open;
      const nav = document.getElementById('sidenav'), b = document.querySelector('.navtoggle');
      if (nav) nav.classList.toggle('open', open);
      if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('nav-open', open);
      if (open && nav) { const a = nav.querySelector('a.active') || nav.querySelector('a'); if (a) a.focus(); }
      else if (b && getComputedStyle(b).display !== 'none') b.focus();
    },

    topbar() {
      const st = this.state, F2 = F;
      const cap = IT.reserves.capital(st), sol = IT.reserves.solvencyRatio(st), lvl = IT.reserves.solvencyLevel(sol);
      const next = IT.progression.nextThreshold(st.level), prev = IT.CONFIG.levelThresholds[st.level - 1];
      const prog = next ? Math.max(0, Math.min(1, (st.cp - prev) / (next - prev))) : 1;
      const q = Math.floor((st.t % 12) / 3) + 1;
      return `<header class="topbar">
        <button class="btn ghost navtoggle" data-action="nav-toggle" aria-controls="sidenav" aria-expanded="${this.navOpen ? 'true' : 'false'}" aria-label="Menu"><span aria-hidden="true">&#9776;</span></button>
        <div class="brand"><div class="logo" aria-hidden="true">${IT.ui.logo()}</div>
          <div><div class="company">${F2.esc(st.meta.companyName)}</div><div class="muted small">General insurer, Johor Bahru</div></div></div>
        <div class="date"><div class="big">${F2.month(st.t)}</div><div class="muted small">Quarter ${q} &middot; year ${Math.floor(st.t / 12) + 1} of play</div></div>
        <div class="level" title="Chapter ${IT.ladder.chapterOf(st.level).n} of 12: ${F2.esc(IT.ladder.chapterOf(st.level).name)}. Company Points: ${F2.num(st.cp)}${next ? ' / ' + F2.num(next) + ' for next level' : ''}">
          <div class="small">Level <b>${st.level}</b> <span class="muted">of ${IT.ladder.max()}</span>${next ? '' : ' (top)'} <span class="muted">&middot; ch. ${IT.ladder.chapterOf(st.level).n}</span></div>
          <div class="bar" role="progressbar" aria-valuenow="${Math.round(prog * 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress to next level"><i style="width:${(prog * 100).toFixed(0)}%"></i></div>
          <div class="muted small" title="Company Points: earned each quarter for profit, growth, solvency and happy customers. Enough points raise your level.">${F2.num(st.cp)} points${next ? ' of ' + F2.num(next) : ''}</div></div>
        <div class="kpis">
          <div><span class="muted small">Cash</span><b data-count="${Math.round(st.cash)}" data-count-key="cash">${F2.rm(st.cash)}</b></div>
          <div><span class="muted small">Capital</span><b class="${cap < 0 ? 'neg' : ''}" data-count="${Math.round(cap)}" data-count-key="capital">${F2.rm(cap)}</b></div>
          <div><span class="muted small">Solvency</span><b><span class="light ${lvl}" aria-hidden="true"></span>${F2.pct(sol)}<span class="sr-only"> (${lvl === 'ok' ? 'fine' : lvl === 'amber' ? 'below comfort level' : 'danger'})</span></b><span class="sol-bar" aria-hidden="true" title="The line marks 150%: above it the regulator leaves you alone"><i class="${lvl}" style="width:${Math.max(3, Math.min(100, sol / 3 * 100)).toFixed(0)}%"></i></span></div>
        </div>
        ${IT.ui.sound.button()}${IT.ui.notes.bellHTML()}
        <div class="actions">
          ${st.meta.dev ? '<span class="chip dev" title="Developer tools were used in this game">DEV RUN</span>' : ''}
          ${this.saveChip()}
          ${this.undo && !st.flags.gameOver ? `<button class="btn ghost undo" data-action="undo" title="Go back to the start of ${F.month(this.undo.t)}, before you pressed Next. Shortcut: U"><span aria-hidden="true">&#8630;</span> Undo<span class="undo-m"> ${F.month(this.undo.t).slice(0, 3)}</span></button>` : ''}
          ${st.flags.gameOver ? '<span class="chip bad">GAME OVER</span>'
            : `<button class="btn" data-action="play" data-kind="month" title="Shortcut: N">Next month</button>
               <button class="btn primary" data-action="play" data-kind="quarter" title="Shortcut: Q">Next quarter</button>`}
        </div>
      </header>`;
    },

    nav() {
      const st = this.state;
      const unread = st.inbox.filter(m => !m.read && m.kind === 'letter').length;  // only regulator letters need attention
      return '<ul>' + NAV.filter(n => !n.dev || this.prefs.dev).map(n => {
        const badge = n.id === 'claims' && IT.signoff.view(st) ? '<span class="badge warn" title="A claim needs your signature">1</span>' : n.id === 'inbox' && unread ? `<span class="badge">${unread}</span>` : n.id === 'dev' && st.checks.length ? `<span class="badge warn">${st.checks.length}</span>` : '';
        return `${n.group ? `<li class="nav-h">${n.group}</li>` : ''}<li><a href="#" class="${this.screen === n.id ? 'active' : ''}" data-action="go" data-screen="${n.id}" ${this.screen === n.id ? 'aria-current="page"' : ''}><span class="nav-l"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">${n.icon}</svg>${n.label}</span>${badge}</a></li>`;
      }).join('') + `</ul><details class="nav-set"><summary>Settings</summary><div class="nav-foot">
        <label class="switch small"><input type="checkbox" data-pref="big" ${this.prefs.big ? 'checked' : ''}> Bigger text</label><label class="switch small"><input type="checkbox" data-pref="dev" ${this.prefs.dev ? 'checked' : ''}> Developer menu</label>
        <label class="switch small"><input type="checkbox" data-pref="tips" ${this.prefs.tips ? 'checked' : ''}> Show tips</label>
        <label class="switch small"><input type="checkbox" data-pref="sound" ${this.prefs.sound ? 'checked' : ''}> Music and sounds</label>${IT.ui.sound.sliders()}
        <label class="switch small"><input type="checkbox" data-pref="motion" ${this.prefs.motion ? 'checked' : ''}> Moving pictures</label>
        <label class="field small news-mode">Month in pictures <select data-monthpics="1">${IT.ui.month.MODES.map(([v, l]) => `<option value="${v}" ${IT.ui.month.mode() === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="field small news-mode">Breaking news pop-ups <select data-newsmode="1">${IT.ui.news.MODES.map(([v, l]) => `<option value="${v}" ${IT.ui.news.mode() === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div></details>`;
    },

    ticker() {
      const items = this.state.news.slice(-10).reverse();
      const html = items.map(n => `<span class="news ${n.kind}">${IT.ui.news.thumb(n, 36)}<b>${F.month(n.t)}</b> ${F.esc(n.text)}</span>`).join('');
      return `<footer class="ticker" aria-label="News"><span class="ticker-label">NEWS</span><div class="ticker-track"><div class="ticker-move">${html}${html}</div></div></footer>`;
    },

    // ---------------- modals, toasts, tips ----------------
    modal(html, kind, item) {
      this.modalOpen = true; this.modalItem = item; IT.ui.notes.hide();   // a note never lies on top of a pop-up; it stays behind the bell
      const snd = { level: 'level', career: 'career', year: 'year', unlock: 'stamp', district: 'open', decision: 'decide', gameover: 'over', letter: 'letter', dilemma: 'knock', signoff: 'knock', month: 'pages', goodnews: item && item.story && item.story.tone === 'good' ? 'good' : 'news' }[kind]
        || (kind === 'event' && item && item.def.id === 'flood' ? 'flood' : kind === 'event' ? 'news' : null)
        || (kind === 'quarter' && item ? (item.q.cr < 1 ? 'good' : 'bad') : null);
      if (snd) IT.ui.feel.play(snd);
      const root = document.getElementById('modal-root');
      root.innerHTML = `<div class="modal-back"><div class="modal ${kind || ''}" role="dialog" aria-modal="true">${html}</div></div>`;
      // name the dialog after its heading, for screen readers
      const h = root.querySelector('.modal h2, .modal h1'), dlg = root.querySelector('.modal');
      if (h && dlg) { h.id = h.id || 'modal-title'; dlg.setAttribute('aria-labelledby', h.id); } else if (dlg) dlg.setAttribute('aria-label', kind || 'Message');
      const btn = root.querySelector('.modal [data-first]') || root.querySelector('.modal [data-action]'); if (btn) btn.focus({ preventScroll: true }); const m = root.querySelector('.modal'); if (m) m.scrollTop = 0;
    },
    // show this pop-up now, in place of any open one; the rest of the queue follows after it
    replaceModal(item) {
      document.getElementById('modal-root').innerHTML = ''; this.modalOpen = false;
      this.queue.unshift(item); this.flush();
    },
    closeModal() {
      document.getElementById('modal-root').innerHTML = '';
      this.modalOpen = false;
      this.render();
      this.flush();
      IT.ui.notes.show(this);
    },
    toast(text, kind) {
      if (kind === 'bad') IT.ui.sound.play('no');
      const root = document.getElementById('toast-root');
      const el = document.createElement('div');
      el.className = 'toast ' + (kind || ''); el.textContent = text;
      root.appendChild(el);
      setTimeout(() => el.remove(), 3500);
    },
    // Tips: one at a time, inside the page above the screen's own content, so they never cover anything
    // (iteration 41). A tip about one screen waits until you are on that screen.
    tipQueue: [],
    tip(key) {
      const st = this.state; if (!st || !this.prefs.tips || st.tipsSeen[key]) return;
      if (!IT.learn.TIPS[key]) return;
      st.tipsSeen[key] = true;
      this.tipQueue.push(key);
      this.showTip();
    },
    tipHTML() {
      const own = 'screen:' + this.screen, fits = this.tipQueue.filter(k => (k.startsWith('screen:') ? k === own : k !== 'premium' || this.screen === 'pricing'));
      const key = fits.find(k => k === own || k === 'premium') || fits[0]; if (!key) return '';
      const t = IT.learn.TIPS[key];
      return `<div class="tipcard" data-key="${key}" role="status"><img class="tip-face" src="${IT.ui.face('aishah')}" alt="" width="48" height="48"><div class="tip-body"><div class="tip-title">${F.esc(t.title)}</div>${IT.ui.tipText(t.text)}</div>
        <div class="btn-row"><button class="btn small primary" data-action="dismiss-tip">Got it</button><button class="btn small ghost" data-action="tips-off">No tips</button></div></div>`;
    },
    showTip() { const el = document.getElementById('tip-slot'); if (el) el.innerHTML = this.tipHTML(); },

    // ---------------- input handling ----------------
    onClick(e) {
      if (!e.target.closest('#toast-root')) IT.ui.notes.hide();      // touch the page and the note gets out of the way
      IT.ui.closeHelp(e.target);
      const el = e.target.closest('[data-action]');
      if (!el) return;
      e.preventDefault();
      const name = el.dataset.action;
      const scr = IT.ui.screens[this.screen];
      const handler = (scr && scr.actions && scr.actions[name]) || IT.ui.actions[name];
      const heard = IT.ui.sound.count();
      if (handler) { handler.call(this, this, el, e); IT.ui.sound.clicked(heard, el); }
      else console.warn('No handler for action', name);
    },
    onInput(e) {
      IT.ui.notes.hide();
      const v = e.target; if (v.dataset.vol) { IT.ui.sound.setVol(v.dataset.vol, v.value); return; }
      if (v.dataset.price && v.type === 'range') IT.ui.sound.play('slide', (v.value - v.min) / Math.max(1, v.max - v.min));
      const scr = IT.ui.screens[this.screen];
      if (scr && scr.onInput) scr.onInput(this, e.target, e);
    },
    onChange(e) {
      const t = e.target;
      if (t.dataset.vol) { IT.ui.sound.play('good'); return; }     // let go: hear how loud it is
      if (t.dataset.monthpics) { IT.save.setPref('monthPics', t.value); return; }
      if (t.dataset.newsmode) { IT.save.setPref('newsMode', t.value); this.toast(t.value === 'none' ? 'News stays in the ticker; no pop-ups.' : t.value === 'all' ? 'Every shock gets a front-page pop-up.' : 'Only big events get a front-page pop-up.'); return; }
      if (t.dataset.pref) {
        this.prefs[t.dataset.pref] = t.checked; IT.save.setPref(t.dataset.pref, t.checked);
        document.body.classList.toggle('still', !this.prefs.motion); document.body.classList.toggle('big-text', !!this.prefs.big);
        if (t.dataset.pref === 'dev' && !t.checked && this.screen === 'dev') this.screen = 'dashboard';
        this.render(); IT.ui.sound.play('toggle'); return;
      }
      if (/^(checkbox|select-one)$/.test(t.type)) IT.ui.sound.play('toggle');
      const scr = IT.ui.screens[this.screen];
      if (scr && scr.onChange) scr.onChange(this, t, e);
    },
    onKey(e) {
      if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        this.prefs.dev = !this.prefs.dev; IT.save.setPref('dev', this.prefs.dev); this.render(); e.preventDefault(); return;
      }
      // keyboard: Enter or Space on a clickable non-button element (e.g. a map area)
      if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.action && !/^(button|a|input|select|textarea)$/i.test(e.target.tagName)) {
        e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); return;
      }
      // keep Tab inside an open pop-up
      if (e.key === 'Tab' && this.modalOpen) {
        const f = [...document.querySelectorAll('.modal button, .modal [href], .modal input, .modal select, .modal [tabindex]:not([tabindex="-1"])')].filter(x => !x.disabled);
        if (f.length) { const i = f.indexOf(document.activeElement);
          if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); } else if (i < 0) { f[0].focus(); e.preventDefault(); } }
        return;
      }
      if (e.key === 'Escape' && IT.ui.closeHelp()) return;
      if (e.key === 'Escape' && !this.modalOpen && IT.ui.notes.shut(true)) return;
      if (e.key === 'Escape' && this.navOpen && !this.modalOpen) { this.setNav(false); return; }
      if (e.key === 'Escape' && this.modalOpen) { const c = document.querySelector('.modal [data-action="close"]'); if (c) this.closeModal(); return; }
      // N or Q on the month's pictures: skip them, and play on if nothing else is waiting
      if (/^[nq]$/i.test(e.key) && this.modalOpen && this.modalItem && this.modalItem.type === 'month' && !e.repeat && !/^(input|select|textarea)$/i.test(e.target.tagName)) {
        const more = this.queue.length; this.closeModal(); if (!more && !this.modalOpen) this.play(/n/i.test(e.key) ? 'month' : 'quarter'); return;
      }
      const mp = IT.ui.mapPanel;
      if (e.key === 'Escape' && mp && mp.open && !this.modalOpen && this.screen !== 'map') { mp.toggle(this, false); return; }
      const tag = (e.target.tagName || '').toLowerCase();
      if ((e.key === 'm' || e.key === 'M') && mp && this.state && this.screen !== 'map' && !/^(input|select|textarea)$/.test(tag) && !this.modalOpen && !e.ctrlKey && !e.metaKey && !e.altKey) { mp.toggle(this); return; }
      if (tag === 'input' || tag === 'select' || tag === 'textarea' || this.modalOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'n' || e.key === 'N') this.play('month');
      if ((e.key === 'u' || e.key === 'U') && this.undo) IT.ui.actions.undo(this);
      if (e.key === 'q' || e.key === 'Q') this.play('quarter');
    },

    // ---------------- files ----------------
    download(filename, text) {
      const blob = new Blob([text], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },

    showStart() {
      const slots = IT.save.listSlots();
      this.modal(`<h2>Insurance Tycoon: Johor</h2>
        ${this.state ? '' : `<p>Run your own insurance company in Johor Bahru.</p>
        <ol class="how-pics"><li>${IT.ui.hundred.mood('happy', 'good', 56)}<b>Set prices</b></li><li>${IT.ui.pic('car')}<b>Survive claims</b></li><li>${IT.ui.shields(3)}<b>Grow</b></li></ol>`}
        <label class="field">Company name <input id="start-name" value="${F.esc(IT.CONFIG.start.companyName)}" maxlength="60"></label>
        <label class="check"><input type="checkbox" id="start-tips" ${this.prefs.tips ? 'checked' : ''}> Show tips</label>
        ${this.prefs.dev ? '<label class="field">Seed (optional, developer) <input id="start-seed" placeholder="random"></label>' : ''}
        <div class="btn-row">
          <button class="btn primary" data-action="start-new">Start new company</button>
          ${slots.length ? `<button class="btn" data-action="start-continue" data-slot="${slots[0].slot}">Continue (${F.month(slots[0].month || 0)}, saved ${F.esc(savedWhen(slots[0].savedAt))})</button>` : ''}
          <button class="btn" data-action="upload">Load a backup file</button>
          <button class="btn" data-action="backup-paste">Paste backup text</button>
          ${this.state ? '<button class="btn ghost" data-action="close">Back to my game</button>' : ''}
        </div>
        <p class="muted small">A learning game: companies, numbers and the regulator are made up.</p>`, 'start');
    }
  };

  // "today 9:41", "yesterday 21:05" or "3 Dec 2026"
  function savedWhen(iso) {
    if (!iso) return 'earlier';
    const d = new Date(iso), now = new Date(), hm = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(now) - day(d)) / 86400000);
    return diff === 0 ? 'today ' + hm : diff === 1 ? 'yesterday ' + hm : d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
  }
  IT.ui.savedWhen = savedWhen;

  // Actions shared by all screens
  IT.ui.actions = {
    play(app, el) { app.play(el.dataset.kind); },
    undo(app) { app.undoMonth(); IT.ui.sound.play('undo'); },
    mute(app) { app.prefs.sound = !app.prefs.sound; IT.save.setPref('sound', app.prefs.sound); app.render(); const b = document.querySelector('.mute'); if (b) b.focus(); IT.ui.sound.play('good'); },
    'confirm-yes'(app) { const run = app.pendingSpend; app.pendingSpend = null; app.closeModal(); if (run) run(); },
    print() { window.print(); },
    skip(app, el) { const s = document.getElementById('screen'); if (s) s.focus(); },
    'nav-toggle'(app) { app.setNav(!app.navOpen); },
    go(app, el) {
      const wasModal = app.modalOpen;
      if (wasModal) { document.getElementById('modal-root').innerHTML = ''; app.modalOpen = false; }   // a button inside a pop-up
      app.screen = el.dataset.screen; app.navOpen = false;
      if (IT.ui.mapPanel) IT.ui.mapPanel.away();
      IT.ui.notes.shut();
      if (app.state) { app.state.tipsSeen['visit:' + app.screen] = true; app.checkFirstSteps(); }
      app.render(); const s = document.getElementById('screen'); if (s) s.focus();
      if (app.screen === 'pricing') app.tip('premium'); else app.tip('screen:' + app.screen);
      if (wasModal) app.flush();
    },
    close(app) { app.closeModal(); },
    'dismiss-tip'(app, el) { app.tipQueue = app.tipQueue.filter(k => k !== el.closest('.tipcard').dataset.key); app.showTip(); const s = document.getElementById('screen'); if (s) s.focus({ preventScroll: true }); },
    'notes-toggle'(app) { if (!IT.ui.notes.shut(true)) IT.ui.notes.open(app); },
    'notes-open'(app) { IT.ui.notes.open(app); },
    'notes-close'() { IT.ui.notes.shut(true); },
    'notes-clear'() { IT.ui.notes.clear(); },
    'note-close'() { IT.ui.notes.close(); },
    'new-game'(app) { document.getElementById('modal-root').innerHTML = ''; app.modalOpen = false; app.queue = []; app.showStart(); },
    decide(app, el) {
      const res = IT.game.chooseDilemma(app.state, Number(el.dataset.i));
      document.getElementById('modal-root').innerHTML = ''; app.modalOpen = false;
      if (res) { app.queue.unshift({ type: 'decision', res }); app.saveNow(); }
      app.render(); app.flush();
    },
    // January: your own mix of goals (iteration 38)
    'open-goals'(app) { app.replaceModal({ type: 'goals' }); },
    'goal-pick'(app, el) { IT.ui.goals.pick(app, el); },
    'goals-save'(app) { IT.ui.goals.save(app); },
    // level rewards (iteration 37)
    'pick-reward'(app, el) {
      const res = IT.game.pickReward(app.state, Number(el.dataset.level), el.dataset.id);
      if (!res) { app.closeModal(); return; }
      IT.ui.feel.play('good'); app.saveNow(); app.render();
      app.replaceModal({ type: 'picked', res });
    },
    'next-pick'(app) { app.replaceModal({ type: 'pick' }); },
    // big claims: sign, open the story, open the sign-off card again
    'sign-claim'(app, el) {
      const row = IT.game.signClaim(app.state, el.dataset.ch);
      document.getElementById('modal-root').innerHTML = ''; app.modalOpen = false;
      if (row) { app.queue.unshift({ type: 'signed', row }); IT.ui.feel.play('stamp'); app.saveNow(); }
      app.render(); app.flush();
    },
    'watch-month'(app) { if (!app.modalOpen) { app.queue.unshift({ type: 'month', n: 1 }); app.flush(); } },
    'claim-story'(app, el) { if (app.modalOpen && app.modalItem && app.modalItem.type === 'month') app.queue.unshift(app.modalItem);   // come back to the comic strip after
      app.replaceModal({ type: 'claim', id: Number(el.dataset.id) }); },
    'open-signoff'(app) { app.replaceModal({ type: 'signoff' }); },
    'reach-go'(app, el) {
      if (el.dataset.of) (app.view.office || (app.view.office = { mode: 'in', look: null, cat: 'sit' })).tab = el.dataset.of;
      if (el.dataset.screen) return IT.ui.actions.go.call(app, app, el);
      const b = document.getElementById('dtab-' + el.dataset.tab); b.click(); b.scrollIntoView({ block: 'start' }); b.focus({ preventScroll: true });
    },
    'see-office'(app) { app.view.office = { mode: 'out', look: null, tab: 'shop', cat: 'sit' }; app.screen = 'office'; app.queue = app.queue || []; app.closeModal(); },
    // the small "?": a word explained where you tap it (it used to need a mouse)
    help(app, el) {
      if (IT.ui.helpShut === el) { IT.ui.helpShut = null; return; } IT.ui.helpShut = null;
      const b = document.createElement('div'), r = el.getBoundingClientRect(); b.className = 'help-pop'; b.setAttribute('role', 'status'); b.textContent = el.dataset.text;
      document.body.appendChild(b); b.from = el; el.setAttribute('aria-expanded', 'true');
      b.style.left = Math.max(8, Math.min(innerWidth - b.offsetWidth - 8, r.left - 20)) + 'px'; b.style.top = (r.bottom + b.offsetHeight + 12 > innerHeight - 90 ? r.top - b.offsetHeight - 8 : r.bottom + 8) + 'px';
    },
    'tips-off'(app) { app.tipQueue = []; app.prefs.tips = false; IT.save.setPref('tips', false); app.render(); app.toast('Tips off. Turn them back on under Settings in the menu.'); },
    'hide-first-steps'(app) { app.state.tipsSeen['firstSteps:hidden'] = true; app.render(); },
    'start-new'(app) {
      const name = (document.getElementById('start-name') || {}).value;
      const seedEl = document.getElementById('start-seed'), tipsEl = document.getElementById('start-tips');
      if (tipsEl) { app.prefs.tips = tipsEl.checked; IT.save.setPref('tips', tipsEl.checked); }
      document.getElementById('modal-root').innerHTML = ''; app.modalOpen = false;
      app.newGame(name, seedEl ? seedEl.value : undefined);
    },
    'start-continue'(app, el) {
      document.getElementById('modal-root').innerHTML = ''; app.modalOpen = false;
      try { const since = (IT.save.listSlots().find(x => x.slot === el.dataset.slot) || {}).savedAt; app.loadState(IT.save.loadSlot(el.dataset.slot), !!IT.ui.welcome.wanted(null, since), since); } catch (err) { app.toast('Could not load: ' + err.message, 'bad'); app.showStart(); }
    },
    upload(app) {
      const inp = document.createElement('input'); inp.type = 'file';   // no file-type filter: phones often grey out .json files
      inp.onchange = () => {
        const file = inp.files[0]; if (!file) return;
        file.text().then(t => IT.ui.backup.load(app, t), () => app.toast('Could not read that file.', 'bad'));
      };
      inp.click();
    },
    'backup-copy'(app) { IT.ui.backup.copyText(app); },
    'backup-paste'(app) { app.replaceModal({ type: 'backupPaste' }); const t = document.getElementById('backup-in'); if (t) t.focus(); },
    'backup-load'(app) { IT.ui.backup.load(app, (document.getElementById('backup-in') || {}).value); },
    'backup-select'() { const t = document.querySelector('.modal .backup-text'); if (t) { t.focus(); t.select(); t.setSelectionRange(0, t.value.length); } },
    'goto-licences'(app) { app.closeModal(); app.screen = 'licences'; app.render(); },
    'won-price'(app, el) { app.closeModal(); app.view.pricing = Object.assign(app.view.pricing || {}, { product: el.dataset.key }); app.screen = 'pricing'; app.render(); },
    'goto-map'(app) { app.closeModal(); app.screen = 'map'; app.view.map = { zoom: 'state', district: null, area: null, months: 1, risk: true }; app.render(); }
  };

  // Simple original logo: a shield with a wave (no real brand)
  IT.ui.logo = () => '<svg viewBox="0 0 32 32" width="32" height="32"><path d="M16 2 L28 7 V15 C28 23 22 28 16 30 C10 28 4 23 4 15 V7 Z" fill="var(--brand)"/><path d="M8 17 C11 14 13 20 16 17 C19 14 21 20 24 17" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';

  IT.App = App;
})(globalThis.IT = globalThis.IT || {});
