/* =====================================================================
   FORMAT - turning numbers into friendly text (RM 1.2m, 85%, Mar 2027)
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = {};
  F.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  F.num = n => Math.round(n).toLocaleString('en-MY');
  // RM with sensible rounding: RM 950, RM 12.4k, RM 3.25m
  F.rm = (n, exact) => {
    if (n == null || !isFinite(n)) return 'RM -';
    const neg = n < 0, a = Math.abs(n);
    let s;
    if (exact || a < 10000) s = Math.round(a).toLocaleString('en-MY');
    else if (a < 1e6) s = (a / 1e3).toFixed(a < 1e5 ? 1 : 0) + 'k';
    else if (a >= 1e9) s = (a / 1e9).toFixed(a < 1e10 ? 2 : 1) + 'bn';
    else s = (a / 1e6).toFixed(a < 1e7 ? 2 : 1) + 'm';
    return (neg ? '-' : '') + 'RM ' + s;
  };
  // Short money for chart axes: RM 5m, RM 12.5m, RM 250k
  F.rmAxis = n => { const a = Math.abs(n), sg = n < 0 ? '-' : ''; if (a >= 1e9) return sg + 'RM ' + +(a / 1e9).toFixed(2) + 'bn'; if (a >= 1e6) return sg + 'RM ' + +(a / 1e6).toFixed(2) + 'm'; if (a >= 1e3) return sg + 'RM ' + +(a / 1e3).toFixed(1) + 'k'; return sg + 'RM ' + Math.round(a); };
  F.pct = (x, d) => (x == null || !isFinite(x)) ? '-' : (x * 100).toFixed(d == null ? 0 : d) + '%';
  // A combined ratio, where 100% is the line between profit and loss: 99.7% must not read as "100%"
  F.cr = x => F.pct(x, x !== 1 && F.pct(x) === '100%' ? (Math.abs(x - 1) < 0.0005 ? 2 : 1) : 0);
  F.month = t => IT.reports.monthLabel(t);
  F.monthShort = t => { const l = IT.reports.monthLabel(t); return l.slice(0, 4) + "'" + l.slice(-2); }; // Feb '38
  // 1 claim, 2 claims
  F.n = (n, one, many) => F.num(n) + ' ' + (Math.round(n) === 1 ? one : many || one + 's');
  F.signed = n => (n > 0 ? '+' : '') + F.num(n);
  F.claimNo = id => 'CLM-' + String(id).padStart(6, '0');
  IT.fmt = F;
})(globalThis.IT = globalThis.IT || {});
