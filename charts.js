// Graphiques SVG, équivalents des macros de macros.html (mêmes classes CSS).
import { esc, fmt, pyRound } from './lib.js';

// Barres verticales : taux de victoire (%) par catégorie
export function pctBars(items, caption = '') {
  const W = 560, H = 210, top = 22, bottom = 40, left = 34;
  const n = items.length, slot = (W - left) / n, bw = Math.min(slot * 0.5, 46), ph = H - top - bottom;
  const grid = [0, 50, 100].map(g => { const y = top + ph * (1 - g / 100);
    return `<line class="grid" x1="${left}" x2="${W}" y1="${y}" y2="${y}"/><text class="ax" x="${left - 6}" y="${y + 4}" text-anchor="end">${g}</text>`; }).join('');
  const marks = items.map((it, i) => {
    const cx = left + slot * (i + 0.5);
    let bar;
    if (it.n) {
      const h = Math.max(ph * it.pct / 100, 2);
      bar = `<path class="bar" d="M${cx - bw / 2},${top + ph} V${top + ph - h + 4} q0,-4 4,-4 H${cx + bw / 2 - 4} q4,0 4,4 V${top + ph} Z"/>
        <text class="val" x="${cx}" y="${top + ph - h - 6}" text-anchor="middle">${pyRound(it.pct)} %</text>`;
    } else bar = `<text class="ax" x="${cx}" y="${top + ph - 6}" text-anchor="middle">–</text>`;
    return `<g class="mark"><rect class="hit" x="${cx - slot / 2}" y="${top}" width="${slot}" height="${ph}"/>${bar}
      <text class="ax" x="${cx}" y="${H - 22}" text-anchor="middle">${esc(it.label)}</text>
      <text class="ax sub" x="${cx}" y="${H - 8}" text-anchor="middle">${it.wins}/${it.n}</text>
      <title>${esc(it.label)} : ${it.wins} victoire(s) sur ${it.n}${it.n ? ` (${fmt.pct1(it.pct)})` : ''}</title></g>`;
  }).join('');
  return `<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(caption)}">${grid}${marks}
    <line class="base" x1="${left}" x2="${W}" y1="${top + ph}" y2="${top + ph}"/></svg>
    ${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`;
}

// Courbe : évolution des points classement ([date, points], ...)
export function pointsLine(hist) {
  const W = 560, H = 180, top = 16, bottom = 28, left = 44, right = 16;
  const vals = hist.map(h => h[1]);
  const lo = Math.min(...vals) - 20, hi = Math.max(...vals) + 20, n = hist.length, ph = H - top - bottom, pw = W - left - right;
  const X = i => left + (n > 1 ? pw * i / (n - 1) : pw / 2), Y = v => top + ph * (1 - (v - lo) / (hi - lo));
  const grid = [lo, (lo + hi) / 2, hi].map(g => `<line class="grid" x1="${left}" x2="${W - right}" y1="${Y(g)}" y2="${Y(g)}"/>
    <text class="ax" x="${left - 6}" y="${Y(g) + 4}" text-anchor="end">${pyRound(g)}</text>`).join('');
  const pts = hist.map(([, v], i) => `${X(i)},${Y(v)}`).join(' ');
  const dots = hist.map(([date, v], i) => `<g class="mark"><circle class="hit" cx="${X(i)}" cy="${Y(v)}" r="12"/><circle class="dot" cx="${X(i)}" cy="${Y(v)}" r="4"/>
    <title>${fmt.date(date)} : ${v} points</title></g>${i === 0 || i === n - 1 ? `<text class="ax" x="${X(i)}" y="${H - 8}" text-anchor="middle">${fmt.date(date)}</text>` : ''}`).join('');
  return `<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution des points">${grid}<polyline class="line" points="${pts}"/>${dots}</svg></figure>`;
}

// Colonnes empilées V / N / D par journée
export function vndChart(items, jhref) {
  const W = 760, H = 230, top = 16, bottom = 34, left = 30, n = items.length;
  if (!n) return '';
  const mx = Math.max(...items.map(i => i.total), 1), slot = (W - left) / n, bw = Math.min(slot * 0.46, 54), ph = H - top - bottom;
  const step = mx > 10 ? 5 : 2;
  let grid = '';
  for (let g = 0; g <= mx; g += step) { const y = top + ph * (1 - g / mx);
    grid += `<line class="grid" x1="${left}" x2="${W}" y1="${y}" y2="${y}"/><text class="ax" x="${left - 6}" y="${y + 4}" text-anchor="end">${g}</text>`; }
  const cols = items.map((it, i) => {
    const cx = left + slot * (i + 0.5), x0 = cx - bw / 2;
    let y = top + ph, segs = '';
    for (const k of ['V', 'N', 'D']) {
      if (!it[k]) continue;
      const h = ph * it[k] / mx;
      const isTop = k === 'D' || (k === 'N' && !it.D) || (k === 'V' && !it.N && !it.D);
      const hh = h - (isTop ? 0 : 2);
      segs += isTop && hh > 4
        ? `<path class="seg-${k}" d="M${x0},${y} V${y - hh + 4} q0,-4 4,-4 H${x0 + bw - 4} q4,0 4,4 V${y} Z"/>`
        : `<rect class="seg-${k}" x="${x0}" y="${y - hh}" width="${bw}" height="${Math.max(hh, 1)}"/>`;
      if (h >= 14) segs += `<text class="seg-lbl" x="${cx}" y="${y - h / 2 + 4}" text-anchor="middle">${it[k]}</text>`;
      y -= h;
    }
    return `<a href="${jhref(it.slug)}"><g class="mark"><rect class="hit" x="${cx - slot / 2}" y="${top}" width="${slot}" height="${ph}"/>${segs}
      <text class="ax" x="${cx}" y="${H - 18}" text-anchor="middle">J${it.journee}</text>
      <text class="ax sub" x="${cx}" y="${H - 5}" text-anchor="middle">${fmt.date(it.date)}</text>
      <title>J${it.journee} (${fmt.date(it.date)}) : ${it.V} victoire(s), ${it.N} nul(s), ${it.D} défaite(s)</title></g></a>`;
  }).join('');
  return `<div class="legend"><span><i class="sw-V"></i>Victoires</span><span><i class="sw-N"></i>Nuls</span><span><i class="sw-D"></i>Défaites</span></div>
  <figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Victoires, nuls et défaites des équipes du club par journée">${grid}${cols}
    <line class="base" x1="${left}" x2="${W}" y1="${top + ph}" y2="${top + ph}"/></svg></figure>
  <details class="tableview"><summary>Voir les données</summary>
  <table class="list"><thead><tr><th>Journée</th><th>Date</th><th class="num">V</th><th class="num">N</th><th class="num">D</th></tr></thead><tbody>
  ${items.map(it => `<tr><td>J${it.journee}</td><td>${fmt.date(it.date)}</td><td class="num">${it.V}</td><td class="num">${it.N}</td><td class="num">${it.D}</td></tr>`).join('')}
  </tbody></table></details>`;
}
