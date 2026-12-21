// Fiche d'un joueur du club sur la période.
import { esc, fmt, cls, wl, sets, plink, tlink, mhref } from '../lib.js';
import { pctBars, pointsLine } from '../charts.js';

export const needs = route => [`data/${route.saison}/${route.per}-joueurs.json`];
export const title = ctx => (ctx.extra[0].players[ctx.route.id] || {}).name || 'Joueur';

export const empty = (ctx, what) => `<div class="card empty">${what} Choisissez une autre saison ou phase ci-dessus, ou revenez à
  <a href="${ctx.href({ page: 'joueurs', id: null, q: {} })}">la liste des joueurs</a> / <a href="${ctx.href({ page: 'equipes', id: null, q: {} })}">des équipes</a>.</div>`;

export function render(ctx) {
  const p = ctx.extra[0].players[ctx.route.id];
  if (!p) return empty(ctx, "Ce joueur n'a pas joué sur cette période.");
  const dates = new Set(p.points_hist.map(h => h[0]));
  return `<div class="hero">
    <div><p class="eyebrow">${esc(p.club)}</p><h1>${esc(p.name)}</h1>
      <p class="muted">${p.teams.map(t => tlink(ctx, t)).join(', ')}</p></div>
    <div class="bignum"><span>${p.points || '–'}</span><small>points</small></div>
  </div>
  <section class="tiles">
    <div class="tile"><span class="k">Matchs (double = ½)</span><span class="v">${fmt.half(p.v)}–${fmt.half(p.d)}</span><span class="s">${fmt.pct1(p.pct)} de victoires sur ${fmt.half(p.m)}</span></div>
    <div class="tile"><span class="k">Simples · doubles</span><span class="v">${p.s_wins}–${p.s_losses}</span><span class="s">doubles : ${p.doubles_won}/${p.doubles} gagnés</span></div>
    <div class="tile"><span class="k">Manches</span><span class="v">${p.sets_won}–${p.sets_lost}</span><span class="s">${fmt.pct(p.sets_pct)} · ${p.belles ? `${p.belles_won}/${p.belles} belles` : 'aucune belle'}</span></div>
    <div class="tile"><span class="k">Perf</span><span class="v ${cls(p.perf)}">${fmt.perf(p.perf)}</span>
      <span class="s">${p.perfs} perf(s), ${p.contres} contre(s)${p.best_perf ? ` · meilleure +${p.best_perf}` : ''}</span></div>
    <div class="tile"><span class="k">Points FFTT estimés</span><span class="v ${cls(p.fftt)}">${fmt.signed(p.fftt)}</span><span class="s">sur ${p.s_matches} simple(s)</span></div>
  </section>
  <div class="grid2">
  <section class="card"><h2>Victoires selon l'écart de points</h2>
    ${pctBars(p.buckets, "Écart = points de l'adversaire − points du joueur. Sous chaque barre : victoires / parties.")}</section>
  <section class="card"><h2>Évolution des points</h2>
    ${p.points_hist.length > 1 && dates.size > 1 ? pointsLine(p.points_hist)
      : '<p class="empty">Une seule journée chargée pour ce joueur : la courbe apparaîtra avec les prochaines feuilles.</p>'}
    <h3>Doubles</h3>
    ${p.doubles_list.length ? `<table class="list"><tbody>${p.doubles_list.map(x => `<tr><td class="muted">${fmt.date(x.date)}</td>
      <td>${esc(x.partners.join(', '))}</td><td class="muted">contre ${esc(x.opps.join(' / '))}</td><td>${wl(x.win)}</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">Aucun double.</p>'}
  </section>
  </div>
  <section class="card flush"><h2 class="pad">Parties de simple</h2>
    <table class="list sortable">
      <thead><tr><th class="stick">Date</th><th class="sm-hide">Division</th><th>Adversaire</th><th class="sm-hide">Club</th><th class="num">Pts adv.</th><th class="num">Écart</th>
        <th></th><th>Manches</th><th class="num">Pts FFTT</th></tr></thead>
      <tbody>${p.singles.map(s => `<tr>
        <td class="stick" data-v="${s.date}"><a href="${mhref(ctx, s.match, s.phase)}">${fmt.date(s.date)}</a></td>
        <td class="muted sm-hide">${esc(s.division_code)}</td>
        <td class="nowrap-sm">${plink(ctx, s.opp)}${s.perf ? ' <span class="tag good">perf</span>' : s.contre ? ' <span class="tag bad">contre</span>' : ''}</td>
        <td class="muted small sm-hide">${esc(s.opp_club)}</td>
        <td class="num">${s.opp_pts || '–'}</td>
        <td class="num" data-v="${s.ecart || 0}">${s.ecart !== null ? fmt.int(s.ecart) : '–'}</td>
        <td>${wl(s.win)}</td><td class="nowrap">${sets(s.sets)}</td>
        <td class="num ${cls(s.fftt)}" data-v="${s.fftt || 0}">${fmt.signed(s.fftt)}</td></tr>`).join('')}
      </tbody></table></section>`;
}
