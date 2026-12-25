/* =====================================================================
   FEEL - small touches that make the game feel alive
   - numbers in the top bar count up or down when a month passes
   - sounds: see js/ui/sound.js
   Everything respects "reduce motion" in the operating system.
   ===================================================================== */
(function (IT) {
  'use strict';
  const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- count-up numbers ----
  // Elements with data-count="<number>" and data-fmt="rm|pct" animate from their previous value.
  const last = {};
  function animateCounts(root) {
    const F = IT.fmt;
    root.querySelectorAll('[data-count]').forEach(el => {
      const key = el.dataset.countKey, to = Number(el.dataset.count), from = last[key];
      last[key] = to;
      if (from == null || from === to || reduce()) return;
      const fmt = el.dataset.fmt === 'pct' ? v => F.pct(v) : v => F.rm(v);
      el.classList.add(to > from ? 'tick-up' : 'tick-down');
      const t0 = performance.now(), dur = 700;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(from + (to - from) * e);
        if (k < 1) requestAnimationFrame(step); else { el.textContent = fmt(to); setTimeout(() => el.classList.remove('tick-up', 'tick-down'), 400); }
      };
      el.textContent = fmt(from);
      requestAnimationFrame(step);
    });
  }

  // sounds and music live in js/ui/sound.js
  const play = (name, x) => IT.ui.sound.play(name, x);

  IT.ui = IT.ui || { screens: {} };
  IT.ui.feel = { animateCounts, play, reduce };
})(globalThis.IT = globalThis.IT || {});
