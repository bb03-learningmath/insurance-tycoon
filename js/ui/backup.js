/* =====================================================================
   BACKUP - take your game with you (iteration 34)
   Three ways, because not every place allows all of them:
     1. a backup file;
     2. a backup as text to copy into a note, an email or a chat;
     3. loading either of them again, on this or another device.
   The text is the same save, squeezed like a zip file, with a short
   label in front so the game recognises it.
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, TAG = 'ITSAVE1:';

  // ---- text <-> save ----
  async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
  function toB64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
  function fromB64(t) { const s = atob(t), u8 = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i); return u8; }

  async function makeText(st) {
    const json = IT.save.serialize(st, 'Backup');
    if (typeof CompressionStream === 'undefined') return json;     // an old browser: plain, longer text
    return TAG + toB64(await pipe(new TextEncoder().encode(json), new CompressionStream('gzip')));
  }
  // accepts a backup text or the inside of a backup file; gives back a game state
  async function readText(text) {
    let t = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!t) throw new Error('there is nothing here to load.');
    const at = t.indexOf(TAG);
    if (at >= 0) {
      let json;
      try { json = new TextDecoder().decode(await pipe(fromB64(t.slice(at + TAG.length).replace(/[^A-Za-z0-9+/=]/g, '')), new DecompressionStream('gzip'))); }
      catch (e) { throw new Error('part of the backup text is missing. Copy all of it, from ' + TAG + ' to the last letter.'); }
      return IT.save.deserialize(json);
    }
    if (t[0] !== '{') throw new Error('this is not an Insurance Tycoon backup. The text starts with ' + TAG);
    try { return IT.save.deserialize(t); }
    catch (e) { throw e instanceof SyntaxError ? new Error('the file is damaged or incomplete.') : e; }
  }

  // ---- saving a file ----
  // Inside a Claude link the page may not download by itself; Claude offers its own "downloads" helper there.
  let helper;                       // a promise of the helper, or undefined outside Claude
  function init() { try { if (globalThis.claude && typeof claude.use === 'function') helper = Promise.resolve(claude.use('downloads')).catch(() => null); } catch (e) { helper = undefined; } }
  const fileName = st => 'insurance-tycoon-' + (st.meta.companyName.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '') || 'game') + '-' + IT.reports.monthLabel(st.t).replace(' ', '-') + (st.meta.dev ? '-DEV' : '') + '.json';

  async function saveFile(app) {
    const st = app.state, name = fileName(st), text = IT.save.serialize(st, 'Backup');
    if (!helper) { app.download(name, text); mark(st); app.render(); app.toast('Backup file: ' + name); return; }
    app.toast('Preparing the file...');
    let d = null;
    try { d = await Promise.race([helper, new Promise(r => setTimeout(() => r(null), 8000))]); } catch (e) { d = null; }
    if (!d) { app.toast('This page is not allowed to save files. Use "Copy as text" instead.', 'bad'); return; }
    try { await d.save({ filename: name, data: text }); mark(st); app.render(); app.toast('Backup file saved: ' + name); }
    catch (e) { app.toast('The file was not saved. "Copy as text" always works.', 'bad'); }
  }

  async function copyText(app) {
    const st = app.state, text = await makeText(st);
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = false; }
    if (ok) mark(st);
    app.replaceModal({ type: 'backupText', text, ok });
  }

  // ---- when was the last backup? ----
  function mark(st) { IT.save.setPref('backup', { at: new Date().toISOString(), t: st.t, seed: st.meta.seed }); }
  function last(st) { const b = IT.save.getPref('backup', null); return b && b.seed === st.meta.seed ? b : null; }

  async function load(app, text) {
    try {
      const st = await readText(text);
      document.getElementById('modal-root').innerHTML = ''; app.modalOpen = false;
      app.loadState(st);
      return true;
    } catch (e) { app.toast('Could not load: ' + e.message, 'bad'); return false; }
  }

  function card(app) {
    const st = app.state, b = last(st);
    const line = b ? `Last backup: <b>${F.month(b.t)}</b>, made ${F.esc(IT.ui.savedWhen(b.at))}.` : '<b>No backup of this company yet.</b>';
    return `<section class="card backup-card"><h2>Take your game with you</h2>
      <p>${b ? '<span class="chip good">&#10003; Backed up</span> ' : '<span class="chip warn">!</span> '}${line}</p>
      <button class="btn primary big-btn" data-action="download">Save a backup file</button> <button class="btn" data-action="backup-copy">Copy as text</button>
      <details class="lic-more"><summary>Load a backup</summary><div class="btn-row"><button class="btn" data-action="upload">Load a backup file</button><button class="btn" data-action="backup-paste">Paste backup text</button></div></details>
      ${IT.ui.how('<p>A backup is a copy you keep yourself. With it you can carry on after an update, or move from your phone to a computer. Text is handy on a phone: copy it, then paste it into a note or an email to yourself. The game also saves itself in this browser every month, and keeps the last 8 quarters.</p>', 'Why a backup?')}</section>`;
  }

  IT.ui = IT.ui || {};
  IT.ui.backup = { init, makeText, readText, saveFile, copyText, load, card, last, mark, TAG };
})(globalThis.IT = globalThis.IT || {});
