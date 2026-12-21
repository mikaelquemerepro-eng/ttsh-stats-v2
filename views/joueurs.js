// Joueurs : tableau (mon club / tous), filtre par journée et nombre minimum de matchs.
import { esc, fmt, cls, rows, plink, jlab } from '../lib.js';

export const title = () => 'Joueurs';

function state(ctx) {
  const t = ctx.data.joueurs;
  const tous = ctx.route.q.tous === '1';
  const j = ctx.data.journees.list.find(x => x.slug === ctx.route.q.j) || null;
  const def = j ? 0 : 3;
  const min = ctx.route.q.min !== undefined && !isNaN(parseFloat(ctx.route.q.min)) ? parseFloat(ctx.route.q.min) : def;
  const all = rows(t, j ? (t.by_journee[j.slug] || []) : t.all).filter(p => tous || p.mine);
  return { tous, j, min, all };
}

const pick = (all, min) => all.filter(p => p.m >= Math.max(min, 0.5));

function bodyRows(ctx, list, tous) {
  if (!list.length) return '<tr><td colspan="13" class="muted">Aucun joueur ne correspond au filtre.</td></tr>';
  return list.map((p, i) => `<tr>
    <td class="num muted sm-hide">${i + 1}</td>
    <td class="stick nowrap">${plink(ctx, p)}${p.mute ? ' <span class="tag" title="Muté">M</span>' : ''}</td>
    ${tous ? `<td class="muted">${esc(p.club)}</td>` : ''}
    <td class="muted small sm-hide">${esc(p.teams.join(', '))}</td>
    <td class="num">${p.points || '–'}</td>
    <td class="num" data-v="${p.m}">${fmt.half(p.m)}</td>
    <td class="num" data-v="${p.v}">${fmt.half(p.v)}</td><td class="num" data-v="${p.d}">${fmt.half(p.d)}</td>
    <td class="num" data-v="${p.pct ?? -1}">${fmt.pct1(p.pct)}</td>
    <td class="num" data-v="${p.sets_won - p.sets_lost}">${p.sets_won}-${p.sets_lost}</td>
    <td class="num sm-hide" data-v="${p.sets_pct || 0}">${fmt.pct(p.sets_pct)}</td>
    <td class="num ${cls(p.perf)}" data-v="${p.perf}">${fmt.perf(p.perf)}</td>
    <td class="num ${cls(p.fftt)}" data-v="${p.fftt || 0}">${fmt.signed(p.fftt)}</td>
  </tr>`).join('');
}

const countText = (ctx, n, min, j) =>
  `${n} joueur(s)${min ? ` avec au moins ${fmt.half(min)} match(s)` : ''} · ${j ? `${jlab(ctx, j.phase, j.journee, true).toLowerCase()} (${fmt.date(j.date)})` : 'toutes journées'}. Cliquez sur un en-tête pour trier.`;

export function render(ctx) {
  const { tous, j, min, all } = state(ctx);
  const list = pick(all, min);
  const q = (extra) => ({ tous: tous ? 1 : null, j: j ? j.slug : null, ...extra });
  return `<div class="hero">
    <div><p class="eyebrow">${tous ? 'Tous les clubs' : esc(ctx.data.club.name)}</p><h1>Joueurs</h1>
      <p class="muted" id="pl-count">${countText(ctx, list.length, min, j)}</p></div>
    <div class="seg">
      <a href="${ctx.href({ q: { j: j ? j.slug : null } })}" class="${tous ? '' : 'on'}">Mon club</a>
      <a href="${ctx.href({ q: { tous: 1, j: j ? j.slug : null } })}" class="${tous ? 'on' : ''}">Tous</a>
    </div>
  </div>
  <form class="filters" onsubmit="return false">
    <nav class="chips">
      <a href="${ctx.href({ q: { tous: tous ? 1 : null } })}" class="${j ? '' : 'on'}">Toutes<small>journées</small></a>
      ${ctx.data.journees.list.map(x => `<a href="${ctx.href({ q: { j: x.slug, tous: tous ? 1 : null } })}" class="${j && x.slug === j.slug ? 'on' : ''}">${jlab(ctx, x.phase, x.journee)}<small>${fmt.date(x.date)}</small></a>`).join('')}
    </nav>
    <label class="small muted">Minimum de matchs
      <input type="number" id="pl-min" value="${fmt.half(min).replace(',', '.')}" min="0" step="0.5" style="width:64px"></label>
  </form>
  <section class="card flush"><table class="list sortable">
    <thead><tr>
      <th class="num sm-hide">#</th><th class="stick">Joueur</th>${tous ? '<th>Club</th>' : ''}<th class="sm-hide">Équipe(s)</th><th class="num">Points</th>
      <th class="num" title="Un double compte pour ½ match">Matchs</th><th class="num">V</th><th class="num">D</th><th class="num">% V</th>
      <th class="num">Manches</th><th class="num sm-hide">% manches</th>
      <th class="num" title="Écarts de points des perfs − écarts des contre-perfs">Perf</th>
      <th class="num" title="Estimation des points classement (barème FFTT)">Pts FFTT</th>
    </tr></thead>
    <tbody id="pl-body">${bodyRows(ctx, list, tous)}</tbody>
  </table></section>
  <p class="muted small">Matchs, V et D : un double compte pour ½. Manches : simples et doubles. Perf : somme des écarts de points gagnés sur les perfs (victoire contre mieux classé) moins ceux des contre-perfs. Pts FFTT : estimation au barème officiel, simples uniquement.</p>`;
}

// Le minimum de matchs filtre sur place (sans recharger), et reste dans l'adresse pour pouvoir la partager
export function bind(root, ctx) {
  const { tous, j, all } = state(ctx);
  const inp = root.querySelector('#pl-min');
  inp.addEventListener('input', () => {
    const min = parseFloat(String(inp.value).replace(',', '.')) || 0;
    const list = pick(all, min);
    root.querySelector('#pl-body').innerHTML = bodyRows(ctx, list, tous);
    root.querySelector('#pl-count').innerHTML = countText(ctx, list.length, min, j);
    history.replaceState(null, '', ctx.href({ q: { ...ctx.route.q, min: String(min) } }));
  });
}
