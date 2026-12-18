/* =====================================================================
   FEEL - small touches that make the game feel alive
   - numbers in the top bar count up or down when a month passes
   - optional sounds, made on the fly with the Web Audio API (no sound
     files, works offline). Off by default; switch on in the menu.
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

  // ---- sounds (synthesised) ----
  let ctx = null;
  function ac() {
    if (!ctx) { const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return null; ctx = new A(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(a, freq, start, dur, type, vol) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, a.currentTime + start);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, a.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
    o.connect(g).connect(a.destination); o.start(a.currentTime + start); o.stop(a.currentTime + start + dur + 0.05);
  }
  function noise(a, dur, vol, freq) {
    const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq || 800; g.gain.value = vol || 0.2;
    src.connect(f).connect(g).connect(a.destination); src.start();
  }
  const SOUNDS = {
    month: a => tone(a, 660, 0, 0.08, 'triangle', 0.05),
    good: a => { tone(a, 880, 0, 0.12, 'triangle', 0.08); tone(a, 1320, 0.08, 0.18, 'triangle', 0.07); },
    bad: a => { tone(a, 330, 0, 0.18, 'sine', 0.08); tone(a, 247, 0.12, 0.25, 'sine', 0.08); },
    level: a => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, i * 0.11, 0.3, 'triangle', 0.09)),
    flood: a => { noise(a, 1.6, 0.25, 500); tone(a, 70, 0, 0.9, 'sine', 0.15); },
    decide: a => tone(a, 520, 0, 0.06, 'square', 0.03),
    stamp: a => { noise(a, 0.12, 0.35, 1800); tone(a, 120, 0, 0.15, 'sine', 0.12); }
  };
  function play(name) {
    if (!IT.App || !IT.App.prefs.sound || !SOUNDS[name]) return;
    try { const a = ac(); if (a) SOUNDS[name](a); } catch (e) { /* sound is optional */ }
  }

  IT.ui = IT.ui || { screens: {} };
  IT.ui.feel = { animateCounts, play, reduce };
})(globalThis.IT = globalThis.IT || {});
