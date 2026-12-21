// Accueil : bilan du club, évolution par journée, derniers résultats, points FFTT, meilleures perfs.
import { esc, fmt, cls, res, sets, plink, tlink, mhref, jhref } from '../lib.js';
import { vndChart } from '../charts.js';

export const title = () => 'Accueil';

export function render(ctx) {
  const o = ctx.data.accueil;
  const local = ctx.index.local;
  const hero = `<div class="hero">
    <img class="hero-logo" src="ttsh-logo.webp" alt="Logo du club" width="76" height="76">
    <div class="hero-txt"><p class="eyebrow">Club</p><h1>${esc(o.club || 'Aucune donnée')}</h1>
      ${o.last ? `<p class="muted">Dernière journée chargée : phase ${o.last.phase}, journée ${o.last.journee} (${fmt.date(o.last.date)})</p>` : ''}</div>
    ${o.warnings && local ? `<a class="pill warn" href="${esc(ctx.index.admin_url)}">${o.warnings} feuille(s) à vérifier</a>` : ''}
  </div>`;
  if (!o.rencontres) return hero + `<div class="card empty">Aucune feuille importée. ${local ? `Ouvrez le <a href="${esc(ctx.index.admin_url)}">back-office</a> pour déposer des PDF.` : ''}</div>`;
  const gainRow = p => `<tr><td>${plink(ctx, p)}</td><td class="num ${cls(p.fftt)}">${fmt.signed(p.fftt)}</td></tr>`;
  return hero + `
  <section class="tiles">
    <div class="tile"><span class="k">Rencontres</span><span class="v">${o.rencontres}</span><span class="s">${o.V} V · ${o.N} N · ${o.D} D</span></div>
    <div class="tile"><span class="k">Parties individuelles</span><span class="v">${o.singles}</span><span class="s">${o.wins} gagnées (simples et doubles, hors forfaits)</span></div>
    <div class="tile"><span class="k">Taux de victoire</span><span class="v">${fmt.pct(o.pct)}</span><span class="s">toutes équipes</span></div>
    <div class="tile"><span class="k">Joueurs alignés</span><span class="v">${o.players}</span><span class="s">dans ${o.teams} équipe(s)</span></div>
  </section>
  <section class="card"><h2>Évolution par journée</h2>${vndChart(o.evolution, slug => jhref(ctx, slug))}</section>
  <div class="grid2">
  <section class="card">
    <h2>Résultats de la dernière journée ${o.last ? `<a class="small" href="${jhref(ctx, `${o.last.phase}-${o.last.journee}`)}">détail →</a>` : ''}</h2>
    <table class="list"><thead><tr><th>Équipe</th><th class="sm-hide">Division</th><th>Adversaire</th><th class="num">Score</th><th></th></tr></thead><tbody>
    ${o.last_results.map(r => `<tr><td>${tlink(ctx, r.team)}</td>
      <td class="muted sm-hide" title="${esc(r.division)}">${esc(r.division_name)}</td>
      <td>${esc(r.opp)} <span class="muted small">${r.home ? 'dom.' : 'ext.'}</span></td>
      <td class="num nowrap"><a href="${mhref(ctx, r.match, r.phase)}">${r.score[0]} – ${r.score[1]}</a></td><td>${res(r.res)}</td></tr>`).join('')}
    </tbody></table>
  </section>
  <section class="card">
    <h2>Points FFTT estimés</h2>
    <p class="muted small">Somme des gains/pertes estimés en simple sur les rencontres chargées.</p>
    <table class="list"><tbody>${o.top_gain.map(gainRow).join('')}
    ${o.flop_gain.length ? `<tr class="sep"><td colspan="2">Plus fortes baisses</td></tr>${o.flop_gain.map(gainRow).join('')}` : ''}
    </tbody></table>
  </section>
  </div>
  <section class="card">
    <h2>Meilleures perfs</h2>
    <p class="muted small">Victoires contre un adversaire mieux classé, triées par écart de points.</p>
    <table class="list"><thead><tr><th>Joueur</th><th class="num">Pts</th><th>Adversaire</th><th class="num">Pts</th><th class="num">Écart</th><th class="sm-hide">Manches</th><th class="sm-hide">Équipe</th></tr></thead><tbody>
    ${o.perfs.length ? o.perfs.map(s => `<tr><td>${plink(ctx, s.player)}</td><td class="num">${s.player_pts}</td>
      <td>${esc(s.opp)} <span class="muted small sm-hide">${esc(s.opp_club)}</span></td><td class="num">${s.opp_pts}</td>
      <td class="num pos">+${s.ecart}</td><td class="nowrap sm-hide">${sets(s.sets)}</td><td class="muted sm-hide" title="${esc(s.team.name)}">${esc(s.team.short)}</td></tr>`).join('')
      : '<tr><td colspan="7" class="muted">Aucune perf.</td></tr>'}
    </tbody></table>
  </section>`;
}
