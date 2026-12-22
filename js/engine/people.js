/* =====================================================================
   PEOPLE - a handful of faces who come back (iteration 36)
   Analogy: the regulars at a kopitiam. You learn their names, and they
   remember how you treated them.
   Each person has a story told in decision cards (config: people and the
   cards marked with "who"). A card with "after" waits for the card before
   it; "textBy" lets it recall what you chose; "trust" is how much the
   person thinks of you, and some chances lean on it.
     state.people = { seen: { cardId: [month, choice, happened] }, trust: { person: number } }
   ===================================================================== */
(function (IT) {
  'use strict';
  const C = () => IT.CONFIG;

  function ensure(state) {
    if (!state.people) state.people = { seen: {}, trust: {} };
    return state.people;
  }
  const find = id => (C().people || []).find(p => p.id === id);
  const trust = (state, id) => ensure(state).trust[id] || 0;
  const cards = id => C().dilemmas.filter(d => d.who === id);
  const isStory = d => !!(d.who && !d.repeat);

  // can this story card come up now?
  function ready(state, d) {
    const seen = ensure(state).seen;
    if (isStory(d) && seen[d.id]) return false;
    if (d.until && seen[d.until]) return false;   // the person has left
    if (d.fromMonth && state.t < d.fromMonth) return false;
    if (d.knows && !cards(d.knows).some(x => seen[x.id])) return false;   // you have not met yet
    if (d.beat && IT.rivals.ensure(state).overtaken[d.beat] == null) return false;
    if (!d.after) return true;
    const prev = seen[d.after];
    return !!prev && state.t - prev[0] >= (d.wait || 0);
  }
  // the card's words, depending on what you did last time
  function textOf(state, d) {
    const prev = d.after && ensure(state).seen[d.after];
    return prev && d.textBy ? d.textBy[Math.min(prev[1], d.textBy.length - 1)] : d.text;
  }
  // a chance that leans on how much the person trusts you
  function chance(state, d, ch) {
    if (ch.chance == null) return null;
    const v = ch.chance + (ch.chanceTrust || 0) * (d.who ? trust(state, d.trustOf || d.who) : 0);
    return ch.chanceTrust ? Math.max(0.05, Math.min(0.95, v)) : v;
  }
  function note(state, d, idx, happened) {
    if (!d.who) return;
    const p = ensure(state), ch = d.choices[idx]; memo.delete(p);
    p.seen[d.id] = [state.t, idx, happened ? 1 : 0];
    const t = (happened ? ch.trust : (ch.failTrust != null ? ch.failTrust : 0)) || 0, max = C().peopleSettings.maxTrust;
    if (t) p.trust[d.who] = Math.max(-max, Math.min(max, trust(state, d.who) + t));
  }

  // ---- trust that matters (iteration 39): what each person quietly does for you, or against you ----
  function giveOf(state, id) {
    const S = C().peopleSettings, g = (S.gives || {})[id], t = trust(state, id); if (!g) return null;
    if (g.until && ensure(state).seen[g.until]) return null;   // the person has left
    return t >= S.loyalFrom ? g.loyal : t <= S.hurtFrom ? g.hurt : null;
  }
  // Asked for thousands of times a month, so it is worked out once and again only when a card changes something
  const memo = new WeakMap();
  function effects(state) {
    const p = ensure(state); let m = memo.get(p);
    if (!m) { m = C().people.map(x => giveOf(state, x.id)).filter(Boolean).map(g => g[0]); memo.set(p, m); }
    return m;
  }

  // For the UI: everyone, with their story so far
  function view(state) {
    const p = ensure(state);
    return (C().people || []).map(x => {
      const steps = cards(x.id).filter(d => p.seen[d.id]).map(d => { const [t, c, ok] = p.seen[d.id], ch = d.choices[c]; return { t, id: d.id, title: d.title, label: ch.label, text: ok ? ch.result : (ch.failResult || ch.result) }; }).sort((a, b) => a.t - b.t);
      return { person: x, met: steps.length > 0, trust: trust(state, x.id), gives: giveOf(state, x.id), left: !!((C().peopleSettings.gives || {})[x.id] || {}).until && !!p.seen[C().peopleSettings.gives[x.id].until], steps, more: cards(x.id).some(d => isStory(d) && !p.seen[d.id]) };
    });
  }

  IT.people = { ensure, find, trust, cards, isStory, ready, textOf, chance, note, effects, view };
})(globalThis.IT = globalThis.IT || {});
