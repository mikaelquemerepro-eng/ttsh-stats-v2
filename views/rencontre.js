// Feuille d'une rencontre (sans numéro de licence).
import { esc, fmt, sets } from '../lib.js';
import { empty } from './joueur.js';

export const needs = route => route.phase ? [`data/${route.saison}/matchs-p${route.phase}.json`] : [];
const match = ctx => ctx.extra.length ? ctx.extra[0].matches[ctx.route.id] : null;
export const title = ctx => { const s = match(ctx); return s ? `${s.team_a} – ${s.team_x}` : 'Rencontre'; };

export function render(ctx) {
  const s = match(ctx);
  if (!s) return empty(ctx, "Cette rencontre n'appartient pas à cette période.");
  const corr = s.corrections.length;
  const side = (k, title) => `<section class="card"><h2>${esc(title)}</h2><table class="list"><tbody>
    ${s.players.filter(p => p.side === k).map(p => `<tr><td class="muted">${esc(p.letter)}</td>
      <td>${p.absent ? '<span class="muted">Absent</span>' : p.id ? `<a href="${ctx.href({ page: 'joueur', id: p.id, q: {} })}">${esc(p.name)}</a>` : esc(p.name)}
        ${p.mute ? '<span class="tag" title="Muté">M</span>' : ''}</td>
      <td class="num">${p.points || ''}</td></tr>`).join('')}
    </tbody></table></section>`;
  const names = l => l.map(esc).join(' / ');
  return `${s.my_teams.length ? `<p class="crumb"><a href="${ctx.href({ page: 'equipe', id: s.my_teams[0].id, q: {} })}">← ${esc(s.my_teams[0].name)}</a></p>` : ''}
  <section class="card">
    <div class="scoreboard"><div class="sb-team">${esc(s.team_a)}</div>
      <div class="sb-score">${s.total_a} <span>–</span> ${s.total_x}</div>
      <div class="sb-team right">${esc(s.team_x)}</div></div>
    ${corr ? '<p class="center"><a class="pill warn" href="" data-goto="corrections">✎ Feuille corrigée à la main par rapport au PDF</a></p>' : ''}
    <p class="muted center">${esc(s.division)} · ${esc(s.poule)} · phase ${s.phase}, journée ${s.journee} · ${fmt.date(s.date)} ${esc(s.heure)} à ${esc(s.lieu)} · JA : ${esc(s.juge_arbitre)}</p>
  </section>
  <div class="grid2">${side('A', s.team_a)}${side('X', s.team_x)}</div>
  <section class="card flush"><table class="list">
    <thead><tr><th>#</th><th>${esc(s.team_a)}</th><th>${esc(s.team_x)}</th><th>Manches</th><th class="num sm-hide">Résultat</th></tr></thead>
    <tbody>${s.parties.map(p => {
      const ma = p.sets.filter(([a, b]) => a > b).length, mx = p.sets.filter(([a, b]) => b > a).length;
      return `<tr class="${p.double ? 'dbl' : ''}"><td class="muted">${p.numero}</td>
        <td class="${p.score[0] > p.score[1] ? 'strong' : ''}">${names(p.a)}</td>
        <td class="${p.score[1] > p.score[0] ? 'strong' : ''}">${names(p.x)}</td>
        <td class="sets-cell">${p.forfait ? '<span class="tag">forfait</span>' : ''}${sets(p.sets)}</td>
        <td class="num sm-hide" title="Manches gagnées – perdues (point de la partie : ${p.score[0]}–${p.score[1]})">${ma} – ${mx}</td></tr>`; }).join('')}
    </tbody></table></section>
  <div id="corrections">${corr ? `<section class="card corr"><h2>✎ Corrections manuelles</h2>
    <p class="small muted">Cette feuille a été modifiée par rapport au PDF.</p>
    <ol class="corr-list">${[...s.corrections].reverse().map(h => `<li><span class="muted small">${fmt.date(h.date.slice(0, 10))} à ${h.date.slice(11, 16)}</span> — <strong>${esc(h.motif)}</strong>
      <ul>${h.changements.map(c => `<li>${esc(c)}</li>`).join('')}</ul></li>`).join('')}</ol></section>` : ''}</div>`;
}

export function bind(root) {
  const a = root.querySelector('[data-goto]');
  if (a) a.addEventListener('click', e => { e.preventDefault(); document.getElementById(a.dataset.goto).scrollIntoView({ behavior: 'smooth' }); });
}
