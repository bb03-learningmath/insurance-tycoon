/* =====================================================================
   EVERY RM 100 - the picture of a price or a quarter (iterations 42-43):
   how much of each RM 100 of premium goes to claims, how much to costs,
   and what is left. The bar runs to RM 130, so when claims and costs
   take more than the customer paid, they stick out past the black line.
   ===================================================================== */
(function (IT) {
  'use strict';
  const SCALE = 1.3, w = v => Math.max(0, Math.min(100, v / SCALE * 100)), n = v => Math.round(v * 100);
  const INK = '#161616', FILL = { good: '#5fd08a', warn: '#ffd23f', rich: '#ffd23f', bad: '#ff7a66' };
  const MOUTH = { happy: 'M13 25 Q20 32 27 25', flat: 'M13 27 H27', sad: 'M13 29 Q20 22 27 29' };

  function mood(m, cls, size) {
    return `<svg class="mood" viewBox="0 0 40 40" width="${size || 44}" height="${size || 44}" aria-hidden="true"><circle cx="20" cy="20" r="17.5" fill="${FILL[cls]}" stroke="${INK}" stroke-width="2.6"/><circle cx="14" cy="16" r="2.3" fill="${INK}"/><circle cx="26" cy="16" r="2.3" fill="${INK}"/><path d="${MOUTH[m]}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  }

  // o: { claims, costs (shares of premium), costName, leftName, aim: show the 60-70 target, last: an earlier claims share, lastName }
  function bar(o) {
    const cl = Math.max(0, o.claims), ex = Math.max(0, o.costs), left = 1 - cl - ex, rest = 100 - n(cl) - n(ex);   // the parts always add up to RM 100
    const words = `Of every RM 100: about RM ${n(cl)} claims, RM ${n(ex)} ${o.costName}, ${rest >= 0 ? 'RM ' + rest + ' ' + o.leftName : 'RM ' + -rest + ' short'}.${o.aim ? ' Aim for RM 60 to 70 of claims.' : ''}${o.last != null ? ` ${o.lastName}: RM ${n(o.last)} of claims.` : ''}`;
    const seg = (c, from, v, t) => { const a = w(from), b = w(from + v); return b - a < 0.3 ? '' : `<span class="mb ${c}" style="left:${a.toFixed(2)}%;width:${(b - a).toFixed(2)}%">${b - a > 7 ? t : ''}</span>`; };
    const x = o.last == null ? 0 : w(Math.min(o.last, SCALE - 0.02));
    return `<div class="money-bar" role="img" aria-label="${words}">
        ${seg('claims', 0, cl, n(cl))}${seg('costs', cl, ex, n(ex))}${left > 0 ? seg('left', cl + ex, left, rest) : ''}
        ${o.aim ? `<span class="mb-band" style="left:${w(0.6)}%;width:${w(0.7) - w(0.6)}%"><i>aim</i></span>` : ''}
        <span class="mb-end" style="left:${w(1)}%"></span>
        ${o.last != null ? `<span class="mb-last ${o.last > 0.8 ? 'bad' : ''} ${x > 80 ? 'edge' : ''}" style="left:${x.toFixed(2)}%"><i>${o.lastName.toLowerCase()} ${n(o.last)}</i></span>` : ''}
      </div>${rest < 0 ? `<div class="mb-short">RM ${-rest} short on every RM 100</div>` : ''}`;
  }
  const key = (costName, leftName) => `<span class="key-item"><span class="k claims"></span>claims</span> <span class="key-item"><span class="k costs"></span>${costName}</span> <span class="key-item"><span class="k left"></span>${leftName}</span>`;

  IT.ui.hundred = { bar, mood, key };
})(globalThis.IT = globalThis.IT || {});
