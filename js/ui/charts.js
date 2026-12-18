/* =====================================================================
   CHARTS - tiny home-made SVG charts (no library, works offline)
   lineChart({ labels, series: [{name, values, color, dash}], yFormat,
               refLine: {value, label}, height })
   ===================================================================== */
(function (IT) {
  'use strict';
  const esc = s => IT.fmt.esc(s);

  // Round numbers for the axis: steps of 1, 2, 2.5 or 5 x 10^n
  function niceStep(range, ticks) {
    const raw = range / ticks, p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  }

  function lineChart(o) {
    const W = o.width || 560, H = o.height || 220, padL = 70, padR = 14, padT = 14, padB = 28;
    const labels = o.labels || [], n = labels.length;
    if (!n) return '<div class="chart-empty">No data yet. Play a few months first.</div>';
    if (n < 2) return '<div class="chart-empty">One month so far. Play another month to see the trend.</div>';
    const all = [];
    o.series.forEach(s => s.values.forEach(v => { if (isFinite(v)) all.push(v); }));
    if (o.refLine) all.push(o.refLine.value);
    let top = Math.max(...all, 0), bot = Math.min(0, ...all);
    if (o.yMax != null) top = Math.min(top, o.yMax);
    if (top === bot) top = bot + 1;
    const step = niceStep(top - bot, 4);
    const lo = Math.floor(bot / step) * step, hi = Math.ceil(top / step) * step;
    const x = i => padL + (n === 1 ? (W - padL - padR) / 2 : i * (W - padL - padR) / (n - 1));
    const y = v => padT + (hi - Math.max(lo, Math.min(hi, v))) * (H - padT - padB) / (hi - lo || 1);
    const fmt = o.yFormat || (v => v);
    let svg = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || 'chart')}" preserveAspectRatio="xMidYMid meet">`;
    for (let v = lo; v <= hi + step / 2; v += step) {
      const yy = y(v);
      svg += `<line class="grid" x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}"/><text class="axis" x="${padL - 8}" y="${yy + 4}" text-anchor="end">${esc(fmt(v))}</text>`;
    }
    // x labels: evenly spaced, never closer than ~70px, last label only if it fits
    const every = Math.max(1, Math.ceil(n / Math.floor((W - padL - padR) / 70)));
    let lastX = -1e9;
    labels.forEach((l, i) => {
      if (i % every !== 0 && i !== n - 1) return;
      if (x(i) - lastX < 60) return;
      lastX = x(i);
      svg += `<text class="axis" x="${x(i)}" y="${H - 8}" text-anchor="${i === n - 1 && n > 1 ? 'end' : 'middle'}">${esc(l)}</text>`;
    });
    if (o.refLine) {
      const yy = y(o.refLine.value);
      svg += `<line class="ref" x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}"/><text class="ref-label" x="${W - padR}" y="${yy - 5}" text-anchor="end">${esc(o.refLine.label || '')}</text>`;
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

  // Horizontal bars in plain HTML: rows = [{label, value, note}], ref = reference value (e.g. 1 for 100%)
  function hbars(rows, o) {
    o = o || {};
    if (!rows.length) return '<div class="chart-empty">No data yet.</div>';
    const max = Math.max(o.max || 0, ...rows.map(r => r.value), o.ref || 0) * 1.05 || 1;
    const fmt = o.format || (v => v);
    const refPos = o.ref != null ? (o.ref / max * 100) : null;
    return '<div class="hbars">' + rows.map(r => {
      const w = Math.max(0, r.value) / max * 100;
      const cls = o.classify ? o.classify(r.value) : '';
      return `<div class="hbar-row"><span class="hbar-label">${esc(r.label)}</span>
        <span class="hbar-track">${refPos != null ? `<i class="hbar-ref" style="left:${refPos}%"></i>` : ''}<span class="hbar-fill ${cls}" style="width:${w}%"></span></span>
        <span class="hbar-val ${cls}">${esc(fmt(r.value))}</span>${r.note ? `<span class="hbar-note muted small">${esc(r.note)}</span>` : ''}</div>`;
    }).join('') + (o.refLabel ? `<div class="hbar-foot muted small">Dashed line: ${esc(o.refLabel)}</div>` : '') + '</div>';
  }

  // Mini column chart for a handful of values (e.g. 4 quarters)
  function columns(items, o) {
    o = o || {};
    const max = Math.max(...items.map(i => i.value), o.ref || 0) * 1.1 || 1;
    const fmt = o.format || (v => v);
    return `<div class="cols">${o.ref != null ? `<i class="cols-ref" style="bottom:${o.ref / max * 100}%"><span>${esc(o.refLabel || '')}</span></i>` : ''}` + items.map(i => {
      const cls = o.classify ? o.classify(i.value) : '';
      return `<div class="col"><span class="col-val ${cls}">${esc(fmt(i.value))}</span><span class="col-bar ${cls}" style="height:${Math.max(2, i.value / max * 100)}%"></span><span class="col-label">${esc(i.label)}</span></div>`;
    }).join('') + '</div>';
  }

  IT.charts = { lineChart, spark, hbars, columns };
})(globalThis.IT = globalThis.IT || {});
