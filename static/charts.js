/* Çevrimdışı SVG grafikleri: çizgi (hover ipucu), sütun, sparkline. */
const C = {
  fmt(v, nd = 2) { if (v == null) return "-"; let s = (+v).toFixed(nd); if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, ""); return s.replace(".", ","); },
  esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
  css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); },
};

/* opts: {labels:[], series:[{name,values,color,dash,main}], height, invert, min, max, fmt, ticks, valueLabels, tipExtra(i)->html} */
function lineChart(el, o) {
  const W = Math.max(320, el.clientWidth || 720), H = o.height || 260, pl = 40, pr = 18, pt = 22, pb = 34;
  const n = o.labels.length, iw = W - pl - pr, ih = H - pt - pb;
  const all = o.series.flatMap(s => s.values.filter(v => v != null));
  if (!all.length) { el.innerHTML = '<div class="empty">Veri yok</div>'; return; }
  let lo = o.min ?? Math.min(...all), hi = o.max ?? Math.max(...all);
  if (o.min == null) { const pad = (hi - lo) * .15 || 2; lo -= pad; if (!o.invert) hi += pad * .6; }
  let step = niceStep((hi - lo) / 5 || 1);
  if (o.int) step = Math.max(1, Math.ceil(step));
  hi = Math.ceil(hi / step) * step; lo = o.min ?? Math.floor(lo / step) * step;
  if (o.nonneg && Math.min(...all) >= 0 && lo < 0) lo = 0;
  if (hi === lo) hi = lo + step;
  const X = i => pl + (n > 1 ? iw * i / (n - 1) : iw / 2);
  const Y = v => o.invert ? pt + (v - lo) / (hi - lo) * ih : pt + ih - (v - lo) / (hi - lo) * ih;
  const f = o.fmt || (v => C.fmt(v));
  let g = "";
  for (let v = lo; v <= hi + 1e-9; v += step) {
    g += `<line class="gl" x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl - 8}" y="${Y(v) + 4}" text-anchor="end">${f(v)}</text>`;
  }
  const maxLab = Math.max(1, Math.floor(iw / 70));
  const every = Math.ceil(n / maxLab);
  o.labels.forEach((l, i) => { if (i % every === 0 || i === n - 1) g += `<text x="${X(i)}" y="${H - 10}" text-anchor="middle">${C.esc(l)}</text>`; });
  let body = "";
  o.series.forEach((s, si) => {
    const col = s.color;
    let d = "", pen = false;
    s.values.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? "L" : "M") + X(i) + " " + Y(v); pen = true; });
    body += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${s.main ? 2.6 : 1.8}" ${s.dash ? 'stroke-dasharray="5 5"' : ""} stroke-linejoin="round" stroke-linecap="round"/>`;
    s.values.forEach((v, i) => {
      if (v == null) return;
      body += s.main
        ? `<circle cx="${X(i)}" cy="${Y(v)}" r="5" fill="var(--surface)" stroke="${col}" stroke-width="2.4"/>`
        : `<circle cx="${X(i)}" cy="${Y(v)}" r="3.2" fill="${col}" stroke="var(--surface)" stroke-width="1.5"/>`;
      if (s.main && o.valueLabels !== false && (n <= 12)) body += `<text x="${X(i)}" y="${Y(v) - 11}" text-anchor="middle" style="fill:var(--ink);font-weight:600;font-size:12px">${f(v)}</text>`;
    });
  });
  el.classList.add("chart");
  el.innerHTML = `<div class="legend">${o.series.map(s => `<span><i class="${s.dash ? "dash" : ""}" style="background:${s.color}"></i>${C.esc(s.name)}</span>`).join("")}</div>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${C.esc(o.title || "Çizgi grafik")}">${g}<line class="ax" x1="${pl}" x2="${W - pr}" y1="${pt + ih}" y2="${pt + ih}"/>${body}
    <line id="cx" y1="${pt}" y2="${pt + ih}" stroke="var(--grey)" stroke-width="1" style="display:none"/>
    <rect class="hit" x="${pl - 10}" y="${pt - 10}" width="${iw + 20}" height="${ih + 20}" fill="transparent"/></svg><div class="tip" style="display:none"></div>`;
  const svg = el.querySelector("svg"), tip = el.querySelector(".tip"), cx = el.querySelector("#cx");
  const move = e => {
    const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W;
    let i = n > 1 ? Math.round((x - pl) / iw * (n - 1)) : 0; i = Math.max(0, Math.min(n - 1, i));
    cx.setAttribute("x1", X(i)); cx.setAttribute("x2", X(i)); cx.style.display = "";
    tip.style.display = "";
    tip.innerHTML = `<b>${C.esc(o.tipTitle ? o.tipTitle(i) : o.labels[i])}</b>` +
      o.series.filter(s => s.values[i] != null).map(s => `<div><i style="background:${s.color}"></i>${C.esc(s.name)}: ${f(s.values[i])}</div>`).join("") + (o.tipExtra ? o.tipExtra(i) : "");
    const ys = o.series.map(s => s.values[i]).filter(v => v != null).map(Y);
    const topY = Math.min(...ys);
    tip.style.left = (X(i) / W * r.width) + "px"; tip.style.top = (topY / H * r.height + svg.offsetTop) + "px";
  };
  svg.addEventListener("mousemove", move); svg.addEventListener("touchstart", e => move(e.touches[0]), { passive: true });
  svg.addEventListener("mouseleave", () => { tip.style.display = "none"; cx.style.display = "none"; });
}
function niceStep(raw) { const p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }

/* Yığılmış D/Y/B sütunları: groups [{label, d,y,b}] */
function stackChart(el, groups) {
  const W = Math.max(320, el.clientWidth || 720), H = 200, pl = 34, pr = 10, pt = 14, pb = 30, iw = W - pl - pr, ih = H - pt - pb, n = groups.length;
  const max = Math.max(80, ...groups.map(g => g.d + g.y + g.b));
  const bw = Math.min(54, iw / n * .56), Y = v => pt + ih - v / max * ih;
  const cols = { d: "var(--green)", y: "var(--red)", b: "var(--grey)" };
  let s = "";
  [0, 20, 40, 60, 80].forEach(v => s += `<line class="gl" x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl - 7}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`);
  groups.forEach((g, i) => {
    const x = pl + iw * (i + .5) / n - bw / 2; let acc = 0;
    ["d", "y", "b"].forEach(k => {
      const h = g[k] / max * ih; if (!h) return;
      s += `<rect x="${x}" y="${Y(acc + g[k])}" width="${bw}" height="${Math.max(0, h - 2)}" rx="3" fill="${cols[k]}"><title>${g.label}: ${{ d: "Doğru", y: "Yanlış", b: "Boş" }[k]} ${g[k]}</title></rect>`;
      if (h > 16) s += `<text x="${x + bw / 2}" y="${Y(acc + g[k]) + h / 2 + 4}" text-anchor="middle" style="fill:#fff;font-weight:600">${g[k]}</text>`;
      acc += g[k];
    });
    s += `<text x="${x + bw / 2}" y="${H - 10}" text-anchor="middle">${C.esc(g.label)}</text>`;
  });
  el.classList.add("chart");
  el.innerHTML = `<div class="legend"><span><i style="background:var(--green)"></i>Doğru</span><span><i style="background:var(--red)"></i>Yanlış</span><span><i style="background:var(--grey)"></i>Boş</span></div><svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
}

/* Yatay karşılaştırma çubukları: rows [{label, value, max, color}] */
function hbars(el, rows, fmt) {
  fmt = fmt || (v => C.fmt(v));
  el.innerHTML = rows.map(r => `<div style="display:grid;grid-template-columns:110px 1fr 56px;gap:10px;align-items:center;margin:7px 0"><span class="mute">${C.esc(r.label)}</span><div class="bar-in"><i style="width:${Math.max(0, Math.min(100, r.value / r.max * 100))}%;background:${r.color || "var(--blue)"}"></i></div><b class="num">${fmt(r.value)}</b></div>`).join("");
}

function spark(vals, w = 92, h = 26) {
  const v = vals.filter(x => x != null);
  if (v.length < 2) return v.length ? `<svg width="${w}" height="${h}"><circle cx="${w / 2}" cy="${h / 2}" r="3" fill="var(--blue)"/></svg>` : "";
  const lo = Math.min(...v), hi = Math.max(...v), rg = hi - lo || 1, n = vals.length;
  let d = "", pen = false, last = null;
  vals.forEach((x, i) => { if (x == null) return; const px = 3 + (w - 6) * i / (n - 1), py = h - 4 - (x - lo) / rg * (h - 8); d += (pen ? "L" : "M") + px.toFixed(1) + " " + py.toFixed(1); pen = true; last = [px, py]; });
  return `<svg width="${w}" height="${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="var(--blue)" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="3" fill="var(--blue)"/></svg>`;
}
