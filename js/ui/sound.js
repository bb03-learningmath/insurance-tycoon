/* =====================================================================
   SOUND (iteration 50) - sound effects and background music.
   Analogy: a small band in the corner of the office. It reads its notes
   from this file and plays them on instruments made of arithmetic, so
   there are no sound files, no internet and no music licences.
   One tune belongs to the company: it is played by a small band in the
   shophouse, a full band in your own building, an orchestra in the
   tower, and a lone piano when the company closes. All tunes are new.
   The music follows the scene; nothing here changes a game number.
   ===================================================================== */
(function (IT) {
  'use strict';

  // ---------------- notes ----------------
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => 12 * (Number(n.slice(-1)) + 1) + N[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0);
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const Q = { '': [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], 6: [0, 4, 7, 9], dim: [0, 3, 6], sus: [0, 5, 7] };
  function chord(s) { const r = s.match(/^([A-G][#b]?)(.*)$/), root = N[r[1][0]] + (r[1][1] === '#' ? 1 : r[1][1] === 'b' ? -1 : 0); return { root: (root + 12) % 12, notes: Q[r[2]].map(i => (root + i + 12) % 12) }; }
  // the chord's notes close together, from a given height upwards
  const voice = (c, low) => c.notes.map(p => low + ((p - low) % 12 + 12) % 12).sort((a, b) => a - b);
  // "E5/1 G5/.5 -/.5 | ..." : note / beats, "-" is a rest, "|" a new bar (only to read it more easily)
  function tune(s) { let t = 0; const out = []; s.split(/[\s|]+/).filter(Boolean).forEach(x => { const [n, d] = x.split('/'), b = Number(d); if (n !== '-') out.push({ t, m: midi(n), d: b }); t += b; }); return { notes: out, beats: t }; }
  // progressions: bars separated by "|", two chords in a bar by a space
  const prog = s => s.split('|').map(b => b.trim().split(/\s+/).map(chord));

  // ---------------- the tunes ----------------
  const HOME_A = 'E5/1 G5/.5 A5/.5 G5/1 E5/1 | C5/1.5 D5/.5 E5/2 | F5/1 A5/.5 G5/.5 F5/1 C5/1 | D5/1.5 E5/.5 D5/1 B4/1 | E5/1 G5/.5 A5/.5 C6/1 G5/1 | A5/1.5 G5/.5 E5/2 | F5/1 D5/1 G5/.5 F5/.5 D5/1 | C5/3 -/1';
  const HOME_B = 'A5/1.5 G5/.5 F5/1 A5/1 | G5/1.5 F5/.5 D5/2 | G5/1 E5/.5 G5/.5 B5/1 G5/1 | A5/1.5 G5/.5 E5/2 | F5/1 A5/1 C6/1.5 A5/.5 | B5/1 A5/.5 G5/.5 D5/2 | E5/1 D5/.5 E5/.5 C5/2 | -/4';
  const REST8 = '-/32', HOME_CH = 'C|Am|F|G|C|Am|Dm G|C', HOME = { chords: `${HOME_CH}|F|G|Em|Am|F|G|C|C|${HOME_CH}|${HOME_CH}`, tune: `${HOME_A} | ${HOME_B} | ${REST8} | ${HOME_A}` };
  // form: where a tune rests, the band plays on alone, so it does not wear out
  const TRACKS = {
    street1: { name: 'Kopi at Seven', bpm: 92, swing: .16, ...HOME, lead: ['pluck', .5, -12], parts: { bass: 'walk', comp: ['pluck', 'offbeat', .2], drums: 'brush' } },
    street2: { name: 'Kopi at Seven (our own building)', bpm: 96, swing: .1, ...HOME, lead: ['epiano', .42, 0], parts: { bass: 'pop', comp: ['epiano', 'push', .17], arp: ['pluck', .1], drums: 'kit' } },
    street3: { name: 'Kopi at Seven (the tower)', bpm: 84, key: 2, ...HOME, lead: ['strings', .3, 0, 'bell'], parts: { bass: 'long', pad: ['strings', .13], arp: ['epiano', .13], drums: 'grand' } },
    desk: { name: 'Steady Hand', bpm: 74, chords: 'Fmaj7|Em7|Dm7|Cmaj7|Fmaj7|Em7|Am7|Am7|Dm7|Em7|Fmaj7|Cmaj7|Dm7|G7|Cmaj7|Cmaj7', parts: { bass: 'long', comp: ['epiano', 'hold', .17], arp: ['marimba', .3, 'sparse'], drums: 'shaker' } },
    map: { name: 'The Road to Mersing', bpm: 104, chords: 'G|F|C|G|Em|D|C|D|G|F|C|G|Em|D|C|D', tune: 'D5/1 G5/1 B5/1 A5/1 | A5/1.5 G5/.5 F5/2 | E5/1 G5/1 C6/1.5 B5/.5 | B5/1 A5/1 G5/2 | G5/1 B5/1 E5/2 | F#5/1 A5/1 D5/2 | E5/1 G5/1 C5/1 E5/1 | D5/3 -/1 | ' + REST8, lead: ['flute', .26, 0], parts: { bass: 'pop', arp: ['pluck', .24, 'roll'], drums: 'shaker' } },
    people: { name: 'Old Friends', bpm: 100, meter: 3, chords: 'F|Dm|Bb|C|F|Dm|Gm|C|F|A7|Dm|Bb|Gm|C7|F|F|Bb|C|F|Dm|Gm|C7|F|F', tune: 'A5/2 C6/1 | A5/1 G5/1 F5/1 | D5/2 F5/1 | E5/2 G5/1 | A5/2 C6/1 | D6/1 C6/1 A5/1 | Bb5/2 A5/1 | G5/3 | F5/1 A5/1 C6/1 | C#6/2 A5/1 | D6/2 A5/1 | Bb5/1 A5/1 G5/1 | G5/2 Bb5/1 | A5/1 G5/1 E5/1 | F5/3 | -/3 | -/24', lead: ['reed', .2, -12], parts: { bass: 'waltz', comp: ['pluck', 'waltz', .2] } },
    office: { name: 'Where Does the Sofa Go?', bpm: 112, chords: 'Cmaj7|Cmaj7|Dm7|G7|Em7|A7|Dm7|G7|Cmaj7|Cmaj7|Dm7|G7|Em7|A7|Dm7|G7', tune: 'E5/.5 -/.5 G5/.5 E5/.5 -/.5 B4/.5 C5/1 | -/1 E5/.5 G5/.5 A5/1 G5/1 | F5/.5 -/.5 A5/.5 F5/.5 -/.5 C5/.5 D5/1 | -/1 F5/.5 A5/.5 B5/1 G5/1 | G5/.5 -/.5 B5/.5 G5/.5 -/.5 D5/.5 E5/1 | -/1 G5/.5 A5/.5 C#6/1 A5/1 | F5/.5 A5/.5 C6/1 A5/.5 F5/.5 D5/1 | G5/.5 F5/.5 D5/.5 B4/.5 D5/1 -/1 | ' + REST8, lead: ['marimba', .5, 0], parts: { bass: 'bossa', comp: ['pluck', 'bossa', .2], drums: 'bossa' } },
    flood: { name: 'High Water', bpm: 60, chords: 'Am|Fmaj7|Dm|E|Am|Fmaj7|Dm|E', tune: 'E4/3 F4/1 | E4/4 | D4/3 F4/1 | E4/4 | A4/3 B4/1 | C5/2 A4/2 | F4/2 A4/2 | G#4/4', lead: ['strings', .24, 0], parts: { bass: 'heart', pad: ['strings', .1], arp: ['pluck', .1, 'drops'], drums: 'rain' } },
    danger: { name: 'Thin Ice', bpm: 96, chords: 'Em|Em|C|C|Am|Am|B7|B7', parts: { bass: 'creep', pad: ['strings', .1], drums: 'clock' } },
    over: { name: 'Kopi at Seven (after closing)', bpm: 58, chords: 'Cm|Ab|Fm|G|Cm|Ab|Fm G|Cm', tune: HOME_A.replace(/E/g, 'Eb').replace(/A/g, 'Ab'), lead: ['epiano', .34, 0], parts: { pad: ['strings', .07], bass: 'long' } }
  };

  // ---------------- the band: an audio context, a mixer and instruments ----------------
  function Band(a, dest) {
    const master = a.createGain(), lim = a.createDynamicsCompressor(), music = a.createGain(), duck = a.createGain(), fx = a.createGain(), verb = a.createConvolver(), wet = a.createGain();
    lim.threshold.value = -10; lim.ratio.value = 8; lim.attack.value = .004; lim.release.value = .2;
    // the room: two seconds of fading noise, the same every time
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const ir = a.createBuffer(2, a.sampleRate * 2, a.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < d.length; i++) { y += .35 * ((rnd() * 2 - 1) - y); d[i] = y * Math.pow(1 - i / d.length, 3.2); } }
    verb.buffer = ir; wet.gain.value = .5; verb.connect(wet).connect(duck); music.connect(duck).connect(master); fx.connect(master); master.connect(lim).connect(dest);
    const hiss = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), hd = hiss.getChannelData(0); for (let i = 0; i < hd.length; i++) hd[i] = rnd() * 2 - 1;

    const env = (t, at, hold, rel, v) => { const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setValueAtTime(v, t + at + hold); g.gain.setTargetAtTime(0, t + at + hold, rel / 4); return g; };
    const osc = (type, f, t, end, det) => { const o = a.createOscillator(); o.type = type; o.frequency.value = f; if (det) o.detune.value = det; o.start(t); o.stop(end); return o; };
    const low = f => { const x = a.createBiquadFilter(); x.type = 'lowpass'; x.frequency.value = f; return x; };
    // where a sound goes: straight on, and a little into the room
    const out = (n, to, room, pan) => { if (pan && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = pan; n.connect(p); n = p; } n.connect(to); if (room && to.room) { const g = a.createGain(); g.gain.value = room; n.connect(g).connect(to.room); } };
    // a plucked string: noise that runs round and round and gets softer (Karplus-Strong), made once per note
    const strings = {};
    function string(m) {
      if (strings[m]) return strings[m]; const sr = a.sampleRate, per = Math.round(sr / hz(m)), len = Math.floor(sr * 1.8), b = a.createBuffer(1, len, sr), d = b.getChannelData(0); let y = 0;
      for (let i = 0; i < per; i++) { y += .5 * ((rnd() * 2 - 1) - y); d[i] = y; } let mean = 0; for (let i = 0; i < per; i++) mean += d[i] / per; for (let i = 0; i < per; i++) d[i] -= mean;
      const loss = m > 76 ? .994 : .997; for (let i = per; i < len; i++) d[i] = loss * .5 * (d[i - per] + d[i - per + (i > per ? -1 : 0)] || 0); for (let i = 0; i < 400; i++) d[len - 1 - i] *= i / 400;
      return (strings[m] = { b, tuneBy: hz(m) / (sr / (per + .5)) });
    }
    const I = {
      pluck(t, m, d, v, to, pan) { const k = string(m), n = a.createBufferSource(), g = env(t, .002, Math.max(.12, d * .9), .5, v * 1.9); n.buffer = k.b; n.playbackRate.value = k.tuneBy; n.connect(g); n.start(t); n.stop(t + Math.min(1.75, d + .9)); out(g, to, .25, pan); },
      epiano(t, m, d, v, to, pan) { const f = hz(m), end = t + d + 1, o = osc('sine', f, t, end), mod = osc('sine', f * 2, t, end), mg = a.createGain(), g = a.createGain(); mg.gain.setValueAtTime(f * 1.1, t); mg.gain.setTargetAtTime(f * .12, t, .25); mod.connect(mg).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .62, t + .006); g.gain.setTargetAtTime(v * .3, t + .01, .5); g.gain.setTargetAtTime(0, t + d, .12); o.connect(g); out(g, to, .3, pan); },
      marimba(t, m, d, v, to, pan) { const f = hz(m), o = osc('sine', f, t, t + .7), p = osc('sine', f * 3.93, t, t + .12), g = a.createGain(), h = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .7, t + .003); g.gain.setTargetAtTime(0, t + .01, .13); h.gain.setValueAtTime(v * .25, t); h.gain.setTargetAtTime(0, t, .025); o.connect(g); p.connect(h); out(g, to, .3, pan); out(h, to, .1, pan); },
      bell(t, m, d, v, to, pan) { [[1, .5, .7], [2.76, .18, .35], [5.4, .07, .15]].forEach(([k, q, r]) => { const o = osc('sine', hz(m) * k, t, t + r * 4), g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * q, t + .003); g.gain.setTargetAtTime(0, t + .01, r * .7); o.connect(g); out(g, to, .5, pan); }); },
      flute(t, m, d, v, to, pan) { const f = hz(m), end = t + d + .3, o = osc('triangle', f, t, end), vib = osc('sine', 5.2, t, end), vg = a.createGain(), g = env(t, .06, Math.max(.05, d - .1), .25, v * .8), n = a.createBufferSource(), nf = a.createBiquadFilter(), ng = env(t, .03, Math.max(.05, d - .1), .1, v * .05); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .007, t + Math.min(.4, d)); vib.connect(vg).connect(o.frequency); n.buffer = hiss; n.loop = true; nf.type = 'bandpass'; nf.frequency.value = f * 2; nf.Q.value = 2; n.connect(nf).connect(ng); n.start(t); n.stop(end); o.connect(low(f * 4)).connect(g); out(g, to, .45, pan); out(ng, to, .3, pan); },
      reed(t, m, d, v, to, pan) { const f = hz(m), end = t + d + .3, g = env(t, .05, Math.max(.05, d - .08), .2, v * .42), l = low(Math.min(3200, f * 6)); [-5, 6].forEach(c => osc('sawtooth', f, t, end, c).connect(l)); osc('square', f * .5, t, end).connect(l); l.connect(g); out(g, to, .35, pan); },
      strings(t, m, d, v, to, pan) { const f = hz(m), end = t + d + 1, g = env(t, Math.min(.35, d * .4), Math.max(.05, d * .6), 1, v * .4), l = low(Math.min(2600, 700 + f * 2)); [-9, 0, 8].forEach(c => osc('sawtooth', f, t, end, c).connect(l)); l.connect(g); out(g, to, .5, pan); },
      bass(t, m, d, v, to) { const f = hz(m), o = osc('triangle', f, t, t + d + .4), o2 = osc('sine', f * 2, t, t + d + .4), h = a.createGain(), l = low(700), g = a.createGain(); h.gain.value = .3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.setTargetAtTime(v * .55, t + .02, .25); g.gain.setTargetAtTime(0, t + d * .92, .05); o.connect(l); o2.connect(h).connect(l); l.connect(g); out(g, to, 0); },
      kick(t, v, to, f) { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(f || 120, t); o.frequency.exponentialRampToValueAtTime(44, t + .09); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + .02, .07); o.connect(g); o.start(t); o.stop(t + .5); out(g, to, .05); },
      // everything that hisses: brushes, shaker, clap, paper, rain
      hiss(t, d, v, f, q, to, at, kind, pan) { const n = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); n.buffer = hiss; n.loop = true; b.type = kind || 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (at || .002)); g.gain.setTargetAtTime(0, t + (at || .002), d / 3); n.connect(b).connect(g); n.start(t, (t * 7.3) % 1.5); n.stop(t + d * 2 + .1 + (at || 0)); out(g, to, .15, pan); },
      drum(t, f, v, to, pan) { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + .04); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + .01, .06); o.connect(g); o.start(t); o.stop(t + .4); out(g, to, .3, pan); I.hiss(t, .03, v * .25, f * 9, 1, to, 0, 'bandpass', pan); }
    };
    return { a, I, music, duck, fx, verb, master, setTune: 0 };
  }

  // ---------------- playing one bar ----------------
  const cache = {};
  function parsed(id) {
    if (cache[id]) return cache[id]; const T = TRACKS[id], bars = prog(T.chords), m = T.meter || 4, L = T.tune ? tune(T.tune) : { notes: [] }, by = bars.map(() => []);
    L.notes.forEach(n => { const b = Math.floor(n.t / m); by[b % bars.length].push({ t: n.t - b * m, m: n.m, d: n.d }); });
    return (cache[id] = { T, bars, by, m, beat: 60 / T.bpm });
  }
  function bar(B, id, i, t0, to, fest) {
    const { T, bars, by, m, beat } = parsed(id), I = B.I, key = T.key || 0, P = T.parts, n = i % bars.length, cs = bars[n];
    const at = b => t0 + (b + (T.swing && Math.abs(b % 1 - .5) < .01 ? T.swing : 0)) * beat, chAt = b => cs[Math.min(cs.length - 1, Math.floor(b / m * cs.length))];
    const root = c => { const r = 36 + (c.root + key) % 12; return r > 43 ? r - 12 + (r - 12 < 31 ? 12 : 0) : r; }, vo = (c, l) => voice({ notes: c.notes.map(x => (x + key) % 12) }, l);
    // a very small, always equal unevenness, so it does not sound like a machine
    const hum = k => 1 + .12 * Math.sin(i * 12.9 + k * 7.7);
    if (T.lead) by[n].forEach((x, k) => { const [ins, v, oct, also] = T.lead, acc = (x.t % 2 === 0 ? 1.08 : .92) * hum(k); I[ins](at(x.t), x.m + key + oct, x.d * beat * .95, v * acc, to, .08); if (also) I[also](at(x.t), x.m + key + 12, x.d * beat, v * .32, to, .25); });
    const bs = { walk: [[0, 0, 1.4], [2, 7, 1.4], [3.5, 0, .45, .6]], pop: [[0, 0, 1.4], [1.5, 0, .5, .7], [2, 7, 1], [3.5, 12, .5, .6]], long: [[0, 0, m * .95]], waltz: [[0, 0, 1.2]], bossa: [[0, 0, 1.4], [1.5, 7, .5, .8], [2, 7, 1.4], [3.5, 0, .5, .8]], heart: [[0, 0, 3.6, .7]], creep: [[0, 0, .4], [1, 0, .4, .8], [2, 3, .4], [3, 2, .4, .8]] }[P.bass];
    if (bs) bs.forEach(([b, iv, d, v]) => { const c = chAt(b), third = c.notes.includes((c.root + 7) % 12) || iv !== 7 ? iv : 6; I.bass(at(b), root(c) + (P.bass === 'creep' && c.notes.includes((c.root + 4) % 12) && iv === 3 ? 4 : third), d * beat, .2 * (v || 1) * hum(b), to); });
    if (P.pad) cs.forEach((c, k) => vo(c, 52).forEach((x, j) => I[P.pad[0]](t0 + k * m / cs.length * beat, x, m / cs.length * beat, P.pad[1], to, (j - 1) * .35)));
    if (P.comp) {
      const [ins, how, v] = P.comp, hits = { offbeat: [[1, .4], [3, .4], [3.5, .3]], push: [[0, 1.3], [1.5, .8], [3, .8]], hold: [[0, 3.8]], waltz: [[1, .7], [2, .7]], bossa: [[0, .7], [1.5, .7], [3, .5]] }[how].concat(how === 'bossa' && i % 2 ? [[2.5, .3]] : []);
      hits.forEach(([b, d], k) => vo(chAt(b), 55).forEach((x, j) => I[ins](at(b) + j * (ins === 'pluck' ? .012 : .006), x, d * beat, v * hum(k + j), to, -.25)));
    }
    if (P.arp) {
      const [ins, v, how] = P.arp, steps = how === 'sparse' ? [0, 1.5, 2.5].concat(i % 2 ? [3.5] : []) : how === 'drops' ? [[.5, 2.75], [1.5], [.75, 3.25], [2]][i % 4] : how === 'roll' ? [0, .5, 1, 1.5, 2, 2.5, 3, 3.5] : [0, .5, 1, 1.5, 2, 2.5, 3, 3.5];
      steps.forEach((b, k) => { const x = vo(chAt(b), how === 'roll' ? 55 : how === 'drops' ? 76 : how === 'sparse' ? 72 : 67), ord = how === 'sparse' ? [2, 0, 1, 3] : [0, 1, 2, 1, 2, 1, 0, 1], y = x[ord[(k + (how === 'sparse' ? i : 0)) % ord.length] % x.length]; I[ins](at(b), y, .5 * beat, v * hum(k), to, .35 * Math.sin(k * 1.3)); });
    }
    const H = (b, d, v, f, q) => I.hiss(at(b), d, v, f, q, to, 0, 'bandpass', .2), fill = i % 8 === 7;
    if (P.drums === 'brush') { [0, 1, 2, 3].forEach(b => H(b, .1, b % 2 ? .06 : .025, 3200, .6)); [1.5, 3.5].forEach(b => H(b, .05, .025, 5200, .8)); }
    if (P.drums === 'kit') { [0, 2].forEach(b => I.kick(at(b), .24, to)); if (fill) I.kick(at(3.5), .15, to); [1, 3].forEach(b => H(b, .12, .08, 2200, .6)); for (let k = 0; k < 8; k++) H(k / 2, .035, k % 2 ? .022 : .034, 8000, .8); }
    if (P.drums === 'grand') { I.kick(at(0), .3, to, 90); if (i % 4 === 3) [2, 2.5, 3, 3.5].forEach((b, k) => I.drum(at(b), 82, .1 + k * .04, to, -.2)); [1, 3].forEach(b => H(b, .15, .04, 2600, .5)); if (i % 8 === 0) I.hiss(t0, 1.6, .05, 6500, .4, to); }
    if (P.drums === 'shaker') for (let k = 0; k < 8; k++) H(k / 2, .05, (k % 2 ? .05 : .028) * (id === 'desk' ? .4 : 1), 6500, 1.1);
    if (P.drums === 'bossa') { for (let k = 0; k < 8; k++) H(k / 2, .04, k % 2 ? .026 : .038, 7000, 1); (i % 2 ? [1, 2] : [0, 1.5, 3]).forEach(b => I.drum(at(b), 620, .07, to, -.3)); [0, 2].forEach(b => I.kick(at(b), .15, to, 95)); }
    if (P.drums === 'clock') for (let k = 0; k < 4; k++) I.drum(at(k), k % 2 ? 1500 : 1900, .06, to, .3);
    if (P.drums === 'rain') { [0, .35].forEach((b, k) => I.kick(at(b), k ? .12 : .2, to, 70)); [0, 1, 2, 3].forEach(b => I.hiss(at(b), 1.4, .035, 1500, .3, to, beat * .7, 'bandpass', b % 2 ? .4 : -.4)); if (i % 8 === 4) I.hiss(at(1), 2.6, .16, 130, .4, to, .3, 'lowpass'); }
    // a festival month: hand drum, claps and a bell, the same for every festival
    if (fest && m === 4) { [[0, 110, .26], [1, 210, .14], [1.5, 110, .2], [2.5, 210, .14], [3, 110, .22], [3.5, 210, .12]].forEach(([b, f, v]) => I.drum(at(b), f, v, to, -.35)); [1, 3].forEach(b => { I.hiss(at(b), .07, .09, 1500, 1.2, to); I.hiss(at(b) + .012, .07, .07, 1700, 1.2, to); }); if (i % 2 === 0) I.bell(at(0), 88 + key, 1, .12, to, .4); }
    return m * beat;
  }

  // ---------------- sound effects ----------------
  // [what it is for, how it sounds]
  const run = (I, t, l, ins, gap, v, to, d) => l.forEach((m, i) => I[ins](t + i * gap, m, d || gap * 1.4, v, to));
  const FX = {
    click: ['Any button', (I, t, o) => I.marimba(t, 79, .05, .13, o)],
    page: ['Opening another screen', (I, t, o) => { I.hiss(t, .09, .1, 2400, .7, o, .03); I.marimba(t + .03, 72, .05, .09, o); }],
    toggle: ['A switch or a list', (I, t, o) => { I.marimba(t, 76, .05, .13, o); I.marimba(t + .06, 83, .05, .11, o); }],
    slide: ['Moving a price: higher price, higher note', (I, t, o, x) => I.marimba(t, 60 + Math.round((x == null ? .5 : x) * 24), .05, .15, o)],
    month: ['A month passes', (I, t, o) => { I.drum(t, 900, .16, o); I.drum(t + .13, 700, .13, o); I.marimba(t + .26, 79, .1, .16, o); }],
    pages: ['The month in pictures opens', (I, t, o) => [0, .13, .26, .39].forEach((b, i) => { I.hiss(t + b, .07, .13, 1800 + i * 500, .8, o, .02); I.marimba(t + b, 67 + [0, 4, 7, 12][i], .1, .13, o); })],
    good: ['Good news, or a quarter with a profit', (I, t, o) => { run(I, t, [79, 84], 'epiano', .1, .24, o, .25); I.bell(t + .2, 88, 1, .16, o); }],
    bad: ['Bad news, or a quarter with a loss', (I, t, o) => { I.reed(t, 55, .22, .3, o); I.reed(t + .24, 51, .5, .3, o); I.drum(t, 80, .2, o); }],
    news: ['Breaking news on the front page', (I, t, o) => { I.drum(t, 62, .5, o); I.hiss(t, .12, .28, 1400, .5, o); [0, .09, .18].forEach(b => I.marimba(t + .22 + b, 84, .05, .16, o)); }],
    flood: ['A flood: thunder and rain', (I, t, o) => { I.hiss(t, 1.8, .6, 150, .4, o, .05, 'lowpass'); I.drum(t, 45, .5, o); I.hiss(t + .2, 1.6, .16, 1600, .3, o, .7); }],
    level: ['Level up', (I, t, o) => { run(I, t, [72, 76, 79, 84], 'epiano', .1, .24, o, .3); [72, 76, 79, 84].forEach(m => I.strings(t + .4, m, .7, .2, o)); I.bell(t + .42, 91, 1, .22, o); I.drum(t + .4, 90, .3, o); }],
    year: ['The annual report', (I, t, o) => { [[0, [60, 64, 67]], [.24, [62, 65, 69]], [.48, [67, 71, 74, 79]]].forEach(([b, c]) => c.forEach(m => I.strings(t + b, m, b === .48 ? .9 : .2, .22, o))); I.bell(t + .5, 91, 1, .16, o); }],
    career: ['Twenty years done', (I, t, o) => { run(I, t, [76, 79, 81, 79, 84], 'bell', .17, .26, o); [60, 64, 67, 72].forEach(m => I.strings(t + .68, m, 1.6, .2, o)); I.drum(t + .68, 80, .35, o); }],
    stamp: ['A licence is granted, or a claim signed', (I, t, o) => { I.drum(t, 95, .55, o); I.hiss(t, .06, .3, 1500, .6, o); }],
    open: ['A new branch opens: the shop bell', (I, t, o) => { [0, .12, .27].forEach(b => I.bell(t + b, 86, 1, .2, o)); run(I, t + .4, [72, 76, 79], 'pluck', .07, .3, o, .5); }],
    decide: ['You make a decision', (I, t, o) => run(I, t, [67, 74], 'marimba', .07, .2, o)],
    knock: ['Somebody needs a decision from you', (I, t, o) => [0, .16, .42].forEach(b => { I.drum(t + b, 190, .32, o); I.hiss(t + b, .03, .12, 900, 1, o); })],
    letter: ['A letter from the regulator', (I, t, o) => { I.hiss(t, .16, .22, 2600, .6, o, .05); I.bell(t + .16, 67, 1, .2, o); I.bell(t + .32, 63, 1, .16, o); }],
    note: ['A small note arrives', (I, t, o) => run(I, t, [84, 88], 'marimba', .08, .13, o)],
    coin: ['Buying something for the office', (I, t, o) => { I.bell(t, 88, .3, .16, o); I.bell(t + .07, 93, .6, .2, o); }],
    place: ['Putting furniture down', (I, t, o) => { I.drum(t, 130, .36, o); I.hiss(t, .05, .12, 700, .8, o); }],
    turn: ['Moving or turning furniture', (I, t, o) => { I.hiss(t, .12, .8, 650, 1, o, .03); I.marimba(t + .05, 67, .05, .08, o); }],
    paint: ['New paint', (I, t, o) => [0, .14].forEach(b => I.hiss(t + b, .12, .5, 3000, .7, o, .05))],
    wish: ['A wish comes true', (I, t, o) => { run(I, t, [79, 83, 86, 91], 'bell', .08, .2, o); }],
    undo: ['Undo: back in time', (I, t, o) => run(I, t, [84, 79, 76, 72], 'marimba', .06, .16, o)],
    no: ['That is not possible', (I, t, o) => [0, .11].forEach(b => I.marimba(t + b, 50, .1, .3, o))],
    over: ['The company closes', (I, t, o) => { [[0, [48, 55, 60, 63]], [.7, [44, 51, 56, 60]], [1.4, [43, 50, 55, 59]], [2.1, [36, 48, 55, 60, 63]]].forEach(([b, c]) => c.forEach(m => I.epiano(t + b, m, 1, .16, o))); }]
  };
  const DUCK = { level: 1.6, flood: 2.2, year: 1.6, career: 2.6, over: 3.6, news: .8, open: 1 };

  // ---------------- which music belongs to this moment ----------------
  const SCREEN = { dashboard: 'street', map: 'map', people: 'people', office: 'office' };   // every other screen: desk
  function scene(app) {
    const st = app.state; if (!st) return { id: 'street1' };
    if (st.flags.gameOver) return { id: 'over' };
    const f = IT.ui.street.facts(st), lvl = IT.reserves.solvencyLevel(IT.reserves.solvencyRatio(st));
    if (IT.reserves.capital(st) < 0 || lvl === 'breach') return { id: 'danger' };
    if (f.flood || (f.last && (f.last.events || []).includes('flood'))) return { id: 'flood' };
    const id = SCREEN[app.screen] || 'desk';
    return id === 'street' ? { id: 'street' + [1, 1, 2, 3, 3][Math.min(4, f.os.i)], fest: !!f.fest } : { id };
  }

  // ---------------- the live player ----------------
  const L = { band: null, now: null, place: {}, timer: 0, awake: false, n: 0, last: {} };
  const vol = k => Math.max(0, Math.min(100, Number(IT.save.getPref(k, k === 'volMusic' ? 45 : 70)))) / 100;
  const on = () => !!(IT.App && IT.App.prefs.sound);
  function band() {
    if (L.band) return L.band; const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A || !L.awake) return null;   // browsers allow sound only after a first click
    const a = new A({ latencyHint: 'interactive' }); L.band = Band(a, a.destination); mix(); return L.band;
  }
  function mix() { const b = L.band; if (!b) return; const t = b.a.currentTime; b.music.gain.setTargetAtTime(Math.pow(vol('volMusic'), 1.6), t, .05); b.fx.gain.setTargetAtTime(Math.pow(vol('volFx'), 1.6), t, .05); }
  function stop(fade) {
    const x = L.now; if (!x) return; const t = L.band.a.currentTime; L.place[x.id] = x.i; L.now = null; x.out.gain.cancelScheduledValues(t); x.out.gain.setTargetAtTime(0, t, fade / 4); x.room.gain.cancelScheduledValues(t); x.room.gain.setTargetAtTime(0, t, fade / 4);
    setTimeout(() => { x.out.disconnect(); x.room.disconnect(); }, fade * 1000 + 2500);
  }
  function start(s) {
    const b = L.band, t = b.a.currentTime, o = b.a.createGain(), r = b.a.createGain(), bars = parsed(s.id).bars.length;
    // each piece has its own way into the room, so it can fade out as a whole
    o.gain.setValueAtTime(0, t); o.gain.setTargetAtTime(1, t, .35); r.gain.setValueAtTime(0, t); r.gain.setTargetAtTime(1, t, .35); o.connect(b.music); r.connect(L.roomGain || (L.roomGain = (() => { const g = b.a.createGain(); g.connect(b.verb); return g; })())); o.room = r;
    // come back to a piece at the start of the phrase where you left it
    L.now = { id: s.id, fest: s.fest, i: Math.floor((L.place[s.id] || 0) / 8) * 8 % bars, next: t + .25, out: o, room: r };
  }
  function tick() {
    const b = L.band, x = L.now; if (!b || b.a.state !== 'running') return;
    if (L.roomGain) L.roomGain.gain.value = Math.pow(vol('volMusic'), 1.6);
    if (!x) return; if (x.next < b.a.currentTime) x.next = b.a.currentTime + .1;      // the page was busy: go on, do not catch up
    while (x.next < b.a.currentTime + .5) { x.next += bar(b, x.id, x.i, x.next, x.out, x.fest); x.i++; }
  }
  // called after every redraw: is this still the right music?
  function sync(app) {
    clearTimeout(L.wait);
    const want = on() && vol('volMusic') > 0 && !document.hidden && L.awake; if (!want) { if (L.now) stop(.4); if (L.band && (document.hidden || !on())) setTimeout(() => { if ((document.hidden || !on()) && L.band.a.state === 'running') L.band.a.suspend(); }, 700); return; }
    L.wait = setTimeout(() => {                                                          // wait a moment: hopping through screens keeps the music
      const b = band(); if (!b || !on() || document.hidden) return; if (b.a.state === 'suspended') b.a.resume(); if (!L.timer) L.timer = setInterval(tick, 100);
      const s = scene(app); if (L.now && L.now.id === s.id) { L.now.fest = s.fest; return; }
      if (L.now) stop(1.6); start(s); tick();
    }, L.now ? 450 : 60);
  }
  function play(name, x) {
    if (!FX[name]) return; L.n++; L.last[name] = (L.last[name] || 0) + 1; if (!on()) return;
    try {
      const b = band(); if (!b) return; if (b.a.state === 'suspended') b.a.resume(); const t = b.a.currentTime + .005;
      if (name === 'slide') { if (L.slid && t - L.slid < .07) return; L.slid = t; }
      b.fx.room = L.fxRoom || (L.fxRoom = (() => { const g = b.a.createGain(), v = b.a.createConvolver(); v.buffer = b.verb.buffer; g.gain.value = .5; g.connect(v).connect(b.fx); return g; })());
      FX[name][1](b.I, t, b.fx, x);
      if (DUCK[name]) { b.duck.gain.cancelScheduledValues(t); b.duck.gain.setTargetAtTime(.25, t, .05); b.duck.gain.setTargetAtTime(1, t + DUCK[name], .4); }
    } catch (e) { /* sound is optional */ }
  }
  // a click that made no sound of its own gets a soft tick
  function clicked(before, el) { if (L.n !== before || (el && el.disabled)) return; const a = el.dataset.action; play(a === 'go' || a === 'reach-go' ? 'page' : /tab|filter|sort|pick|cat|mode|months|zoom|fam|look/.test(a) ? 'toggle' : 'click'); }
  function wake() { if (L.awake) return; L.awake = true; sync(IT.App); }
  if (typeof document !== 'undefined') { ['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, wake, { capture: true })); document.addEventListener('visibilitychange', () => { if (L.awake) sync(IT.App); }); }

  const icon = off => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5l5 4.5V5L7.5 9.5z" fill="currentColor"/>${off ? '<path d="M16 9.5l5 5M21 9.5l-5 5"/>' : '<path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'}</svg>`;
  const button = () => `<button class="btn ghost mute" data-action="mute" aria-pressed="${!on()}" aria-label="Mute" title="${on() ? 'Music and sounds are on' : 'Music and sounds are off'}">${icon(!on())}</button>`;
  const sliders = () => [['volMusic', 'Music'], ['volFx', 'Sound effects']].map(([k, n]) => `<label class="field small vol">${n} <input type="range" min="0" max="100" step="5" value="${Math.round(vol(k) * 100)}" data-vol="${k}"></label>`).join('');
  function setVol(k, v) { IT.save.setPref(k, Number(v)); mix(); if (k === 'volMusic') sync(IT.App); }

  IT.ui = IT.ui || { screens: {} };
  IT.ui.sound = { TRACKS, FX, Band, bar, parsed, scene, sync, play, clicked, button, sliders, setVol, count: () => L.n, playing: () => L.now && L.now.id, state: L };
})(globalThis.IT = globalThis.IT || {});
