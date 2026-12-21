// Onglet Équipes : chiffres clés, cartes par équipe (au plus 3 colonnes) ou tableau ; « Tous » = tous les clubs.
import { esc, fmt, res, vbar, jlab } from '../lib.js';

export const title = () => 'Équipes';

const teamLink = (ctx, t, label) =>
  t.mine ? `<a href="${ctx.href({ page: 'equipe', id: t.slug, q: {} })}" title="${esc(t.name)}">${esc(label ?? t.short)}</a>`
         : `<span title="${esc(t.name)}">${esc(label ?? t.short)}</span>`;

function tiles(ctx, x) {
  const best = x.best ? `<div class="tile"><span class="k">Meilleur bilan</span>
      <span class="v"><a href="${ctx.href({ page: 'equipe', id: x.best.slug, q: {} })}">${esc(x.best.short)}</a></span>
      <span class="s">${x.best.V} V · ${x.best.N} N · ${x.best.D} D · ${esc(x.best.division_name)}</span></div>` : '';
  let fourth = '';
  if (x.up.length || x.down.length) {
    const up = x.up.length ? `<span class="pos">↑ ${x.up.length}</span>` : '';
    const down = x.down.length ? `<span class="neg">↓ ${x.down.length}</span>` : '';
    const txt = [x.up.length ? `${x.up.join(', ')} ${x.up.length > 1 ? 'montent' : 'monte'}` : '',
                 x.down.length ? `${x.down.join(', ')} ${x.down.length > 1 ? 'descendent' : 'descend'}` : ''].filter(Boolean).join(' · ');
    fourth = `<div class="tile"><span class="k">Entre les phases</span><span class="v">${[up, down].filter(Boolean).join(' · ')}</span>
      <span class="s">${esc(txt)}</span></div>`;
  } else if (x.unbeaten.length) {
    fourth = `<div class="tile"><span class="k">Invaincues</span><span class="v">${x.unbeaten.length}</span>
      <span class="s">${esc(x.unbeaten.join(', '))}</span></div>`;
  } else if (x.best_diff) {
    fourth = `<div class="tile"><span class="k">Meilleure différence de parties</span>
      <span class="v"><a href="${ctx.href({ page: 'equipe', id: x.best_diff.slug, q: {} })}">${esc(x.best_diff.short)}</a></span>
      <span class="s">${fmt.int(x.best_diff.diff)} (${x.best_diff.pour}–${x.best_diff.contre})</span></div>`;
  }
  return `<section class="tiles">
    <div class="tile"><span class="k">Équipes engagées</span><span class="v">${x.teams}</span>
      <span class="s">${x.feminines ? `dont ${fmt.plural(x.feminines, 'féminine')} · ` : ''}${x.rencontres} rencontres</span></div>
    <div class="tile"><span class="k">Bilan des rencontres</span><span class="v">${fmt.pct(x.pct)}</span>
      <span class="s">de victoires · ${x.V} V · ${x.N} N · ${x.D} D</span>${vbar(x.V, x.N, x.D)}</div>
    ${best}${fourth}
  </section>`;
}

function card(ctx, t) {
  const diff = t.pour - t.contre;
  const phases = [...new Set(t.results.map(r => r.phase))];
  const move = t.move ? `<span class="pill ${t.move > 0 ? 'ok' : 'bad'}" title="${esc(t.phases.map(p => `Phase ${p.phase} : ${p.division}`).join(' → '))}">${t.move > 0 ? '↑ monte' : '↓ descend'}</span>` : '';
  const results = phases.map(ph => `<div class="tc-phase">${phases.length > 1 ? `<span class="tc-sep">P${ph}</span>` : ''}${
    t.results.filter(r => r.phase === ph).map(r => `<span class="tc-res" title="${esc(`${jlab(ctx, r.phase, r.journee)} · ${fmt.date(r.date)} · ${r.home ? 'reçoit' : 'chez'} ${r.opp} · ${r.score[0]}–${r.score[1]}`)}">${res(r.res)}<small>J${r.journee}</small></span>`).join('')
  }</div>`).join('');
  return `<a class="tcard" href="${ctx.href({ page: 'equipe', id: t.slug, q: {} })}">
    <div class="tc-head"><span class="tc-name">${esc(t.short)}</span>
      <span class="tc-div" title="${esc(t.division)}">${esc(t.division_name)} · ${esc(t.poule)}</span>${move}</div>
    <div class="tc-main">
      <div class="tc-score">${t.V}<span>V</span> ${t.N}<span>N</span> ${t.D}<span>D</span></div>
      <div class="tc-pts"><strong>${t.pts}</strong><span>pts</span></div>
    </div>
    ${vbar(t.V, t.N, t.D)}
    <div class="tc-results">${results}</div>
    <div class="tc-row"><span class="muted">Parties</span>
      <span title="Parties gagnées – perdues">${t.pour}–${t.contre} <span class="${diff > 0 ? 'pos' : diff < 0 ? 'neg' : ''}">${fmt.int(diff)}</span></span></div>
    <div class="tc-foot">
      <span title="Joueurs alignés et moyenne de leurs points">👥 ${fmt.plural(t.players, 'joueur')}${t.avg_points ? ` · ⌀ ${t.avg_points} pts` : ''}</span>
      ${t.top ? `<span class="tc-top" title="Meilleur pourcentage de victoires (au moins 3 matchs)">★ ${esc(t.top.name)} <span class="muted">${fmt.pct(t.top.pct)}</span></span>` : ''}
    </div>
  </a>`;
}

function table(ctx, rows) {
  return `<section class="card flush"><table class="list sortable">
    <thead><tr><th class="stick">Équipe</th><th>Division</th><th class="sm-hide">Poule</th><th class="num">J</th><th class="num">V</th><th class="num">N</th>
      <th class="num">D</th><th class="num">Pts</th><th class="num">Parties</th><th class="num">Diff.</th><th>Forme</th></tr></thead>
    <tbody>${rows.map((t, i) => {
      const diff = t.pour - t.contre;
      return `<tr>
        <td class="stick nowrap" data-v="${String(i + 1).padStart(4, '0')}">${teamLink(ctx, t)}</td>
        <td title="${esc(t.division)}">${esc(t.division_name)}</td><td class="muted sm-hide">${esc(t.poule)}</td>
        <td class="num">${t.J}</td><td class="num">${t.V}</td><td class="num">${t.N}</td><td class="num">${t.D}</td>
        <td class="num strong">${t.pts}</td><td class="num">${t.pour}–${t.contre}</td>
        <td class="num ${diff > 0 ? 'pos' : diff < 0 ? 'neg' : ''}" data-v="${diff}">${fmt.int(diff)}</td>
        <td>${t.form.map(res).join('')}</td></tr>`;
    }).join('')}</tbody></table></section>`;
}

export function render(ctx) {
  const e = ctx.data.equipes;
  const tous = ctx.route.q.tous === '1';
  const vue = tous || ctx.route.q.vue === 'tableau' ? 'tableau' : 'cartes';
  const seg = (items) => `<div class="seg">${items.map(([label, q, on]) => `<a href="${ctx.href({ q })}" class="${on ? 'on' : ''}">${label}</a>`).join('')}</div>`;
  return `<div class="hero">
    <div><p class="eyebrow">${tous ? 'Tous les clubs' : esc(ctx.data.club.name)}</p><h1>Équipes</h1>
      <p class="muted">Bilan calculé sur les feuilles importées (victoire 3 pts, nul 2, défaite 1).</p></div>
    <div class="hero-tools">
      ${tous ? '' : seg([['Cartes', {}, vue === 'cartes'], ['Tableau', { vue: 'tableau' }, vue === 'tableau']])}
      ${seg([['Mon club', {}, !tous], ['Tous', { tous: 1 }, tous]])}
    </div>
  </div>
  ${tous ? '' : tiles(ctx, e.tiles)}
  ${vue === 'cartes' ? `<div class="tcards">${e.cards.map(t => card(ctx, t)).join('')}</div>`
                     : table(ctx, tous ? e.all : e.all.filter(t => t.mine))}`;
}
