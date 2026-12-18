/* =====================================================================
   CHARTS - tiny home-made SVG charts (no library, works offline)
   lineChart({ labels, series: [{name, values, color, dash}], yFormat,
               refLine: {value, label}, height })
   ===================================================================== */
(function (IT) {
  'use strict';
  const esc = s => IT.fmt.esc(s);

  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  }

  function lineChart(o) {
    const W = o.width || 640, H = o.height || 220, padL = 56, padR = 12, padT = 12, padB = 28;
    const labels = o.labels || [], n = labels.length;
    if (!n) return '<div class="chart-empty">No data yet. Play a few months first.</div>';
    const all = [];
    o.series.forEach(s => s.values.forEach(v => { if (isFinite(v)) all.push(v); }));
    if (o.refLine) all.push(o.refLine.value);
    let lo = Math.min(0, ...all), hi = niceMax(Math.max(...all, 0) * 1.05);
    if (o.yMax != null) hi = Math.min(hi, o.yMax);
    if (lo < 0) lo = -niceMax(-lo);
    const x = i => padL + (n === 1 ? (W - padL - padR) / 2 : i * (W - padL - padR) / (n - 1));
    const y = v => padT + (hi - Math.max(lo, Math.min(hi, v))) * (H - padT - padB) / (hi - lo || 1);
    const fmt = o.yFormat || (v => v);
    let svg = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || 'chart')}" preserveAspectRatio="xMidYMid meet">`;
    for (let k = 0; k <= 4; k++) {
      const v = lo + (hi - lo) * k / 4, yy = y(v);
      svg += `<line class="grid" x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}"/><text class="axis" x="${padL - 6}" y="${yy + 4}" text-anchor="end">${esc(fmt(v))}</text>`;
    }
    const step = Math.max(1, Math.ceil(n / 8));
    labels.forEach((l, i) => { if (i % step === 0 || i === n - 1) svg += `<text class="axis" x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(l)}</text>`; });
    if (o.refLine) {
      const yy = y(o.refLine.value);
      svg += `<line class="ref" x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}"/><text class="ref-label" x="${W - padR}" y="${yy - 4}" text-anchor="end">${esc(o.refLine.label || '')}</text>`;
    }
    o.series.forEach(s => {
      const pts = s.values.map((v, i) => isFinite(v) ? `${x(i).toFixed(1)},${y(v).toFixed(1)}` : null).filter(Boolean);
      svg += `<polyline fill="none" stroke="${s.color}" stroke-width="${s.width || 2.25}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''} points="${pts.join(' ')}"/>`;
      if (n <= 16) s.values.forEach((v, i) => { if (isFinite(v)) svg += `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${s.color}"><title>${esc(s.name + ' ' + labels[i] + ': ' + fmt(v))}</title></circle>`; });
    });
    svg += '</svg>';
    const legend = '<div class="legend">' + o.series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('') + '</div>';
    return `<div class="chart-wrap">${legend}${svg}</div>`;
  }

  // Small sparkline for KPI cards
  function spark(values, color) {
    const v = values.filter(isFinite); if (v.length < 2) return '';
    const W = 100, H = 28, lo = Math.min(...v), hi = Math.max(...v), r = hi - lo || 1;
    const pts = v.map((x, i) => `${(i * W / (v.length - 1)).toFixed(1)},${(H - 2 - (x - lo) * (H - 4) / r).toFixed(1)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="${color || 'currentColor'}" stroke-width="1.6" points="${pts}"/></svg>`;
  }

  IT.charts = { lineChart, spark };
})(globalThis.IT = globalThis.IT || {});
