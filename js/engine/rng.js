/* =====================================================================
   RNG - seeded random numbers
   Analogy: a deck of cards shuffled from a known starting order.
   Same seed => same cards in the same order => the exact same game.
   The current position in the deck (state.rng) is stored in the save,
   so a loaded game continues exactly where it left off.
   ===================================================================== */
(function (IT) {
  'use strict';

  // mulberry32: tiny, fast, good enough for games. Works on a 32-bit integer.
  function next(state) {
    let t = (state.rng = (state.rng + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; // 0 <= x < 1
  }

  function int(state, n) { return Math.floor(next(state) * n); }

  function pick(state, arr) { return arr[int(state, arr.length)]; }

  // Pick an index using weights (bigger weight = more likely)
  function weighted(state, weights) {
    let total = 0;
    for (let i = 0; i < weights.length; i++) total += weights[i];
    let r = next(state) * total;
    for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r < 0) return i; }
    return weights.length - 1;
  }

  // Standard normal (bell curve), Box-Muller
  function normal(state) {
    let u = 0; while (u === 0) u = next(state);
    const v = next(state);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  // Poisson: "how many claims this month" when on average lambda happen
  function poisson(state, lambda) {
    if (!(lambda > 0)) return 0;
    if (lambda < 30) {
      const L = Math.exp(-lambda); let k = 0, p = 1;
      do { k++; p *= next(state); } while (p > L);
      return k - 1;
    }
    // large lambda: bell-curve approximation
    return Math.max(0, Math.round(lambda + Math.sqrt(lambda) * normal(state)));
  }

  // Binomial: "how many of n customers renew" when each renews with chance p
  function binomial(state, n, p) {
    if (n <= 0 || p <= 0) return 0;
    if (p >= 1) return n;
    if (n < 40) { let k = 0; for (let i = 0; i < n; i++) if (next(state) < p) k++; return k; }
    const mean = n * p, sd = Math.sqrt(n * p * (1 - p));
    return Math.min(n, Math.max(0, Math.round(mean + sd * normal(state))));
  }

  // Lognormal with a given mean and coefficient of variation (spread)
  function lognormal(state, mean, cv) {
    const s2 = Math.log(1 + cv * cv);
    const mu = Math.log(mean) - s2 / 2;
    return Math.exp(mu + Math.sqrt(s2) * normal(state));
  }

  // Pareto: heavy-tailed, for rare huge claims
  function pareto(state, min, alpha) {
    let u = 0; while (u === 0) u = next(state);
    return min / Math.pow(u, 1 / alpha);
  }

  // Geometric number of months with the given mean (0 allowed)
  function geometric(state, mean) {
    if (!(mean > 0)) return 0;
    const p = 1 / (1 + mean);
    let k = 0; while (next(state) > p && k < 600) k++;
    return k;
  }

  // Turn any text or number into a 32-bit seed
  function seedFrom(value) {
    const s = String(value); let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }

  IT.rng = { next, int, pick, weighted, normal, poisson, binomial, lognormal, pareto, geometric, seedFrom };
})(globalThis.IT = globalThis.IT || {});
