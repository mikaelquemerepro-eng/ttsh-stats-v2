// Fiche d'une équipe du club sur la période.
import { esc, fmt, cls, res, plink, jlab, mhref } from '../lib.js';
import { empty } from './joueur.js';

const team = ctx => ctx.data.equipes.cards.find(t => t.slug === ctx.route.id);
export const title = ctx => (team(ctx) || {}).name || 'Équipe';

export function render(ctx) {
  const t = team(ctx);
  if (!t || !t.J) return empty(ctx, "Cette équipe n'a pas joué sur cette période.");
  return `<div class="hero">
    <div><p class="eyebrow" title="${esc(t.division)}">${esc(t.division_name)} · ${esc(t.poule)}</p>
    <h1>${esc(t.short)}</h1>${t.short !== t.name ? `<p class="muted">${esc(t.name)}</p>` : ''}</div>
    <div class="bignum"><span>${t.pts}</span><small>points</small></div>
  </div>
  <section class="tiles">
    <div class="tile"><span class="k">Rencontres</span><span class="v">${t.J}</span><span class="s">${t.V} V · ${t.N} N · ${t.D} D</span></div>
    <div class="tile"><span class="k">Parties</span><span class="v">${t.pour}–${t.contre}</span><span class="s">gagnées – perdues</span></div>
    <div class="tile"><span class="k">Joueurs utilisés</span><span class="v">${t.roster.length}</span><span class="s">simples et doubles</span></div>
  </section>
  <div class="grid2">
  <section class="card"><h2>Rencontres</h2>
    <table class="list"><tbody>${t.results.map(r => `<tr><td class="muted">${jlab(ctx, r.phase, r.journee)} · ${fmt.date(r.date)}</td>
      <td>${esc(r.opp)} <span class="muted small">${r.home ? 'dom.' : 'ext.'}</span></td>
      <td class="num nowrap">${r.rencontre ? `<a href="${mhref(ctx, r.rencontre, r.phase)}">${r.score[0]} – ${r.score[1]}</a>` : `${r.score[0]} – ${r.score[1]}`}</td>
      <td>${res(r.res)}</td></tr>`).join('')}</tbody></table>
  </section>
  <section class="card"><h2>Rendement des joueurs</h2>
    <table class="list sortable">
      <thead><tr><th class="stick">Joueur</th><th class="num">Points</th><th class="num">Renc.</th><th class="num">V–D</th><th class="num">% V</th><th class="num">Perf</th><th class="num">Pts FFTT</th></tr></thead>
      <tbody>${t.roster.map(p => `<tr><td class="stick nowrap">${plink(ctx, p)}</td><td class="num">${p.points || '–'}</td><td class="num">${p.rencontres}</td>
        <td class="num" data-v="${p.v}">${fmt.half(p.v)}–${fmt.half(p.d)}</td>
        <td class="num" data-v="${p.pct || 0}">${fmt.pct(p.pct)}</td>
        <td class="num ${cls(p.perf)}" data-v="${p.perf}">${fmt.perf(p.perf)}</td>
        <td class="num ${cls(p.fftt)}" data-v="${p.fftt || 0}">${fmt.signed(p.fftt)}</td></tr>`).join('')}
      </tbody></table>
  </section>
  </div>`;
}
