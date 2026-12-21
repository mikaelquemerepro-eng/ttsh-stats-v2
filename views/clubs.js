// Clubs adverses : bilan des équipes du club face à chaque club.
import { esc, fmt, cls } from '../lib.js';

export const title = () => 'Clubs adverses';

export function render(ctx) {
  return `<div class="hero"><div><p class="eyebrow">${esc(ctx.data.club.name)}</p><h1>Bilan face aux clubs adverses</h1>
    <p class="muted">Toutes équipes confondues, sur les rencontres importées.</p></div></div>
  <section class="card flush"><table class="list sortable">
    <thead><tr><th class="stick">Club</th><th class="num">Rencontres</th><th class="num">V</th><th class="num">N</th><th class="num">D</th>
      <th class="num">Parties</th><th class="num">Diff.</th><th class="num">Joueurs adverses</th></tr></thead>
    <tbody>${ctx.data.clubs.map(c => { const diff = c.pour - c.contre;
      return `<tr><td class="stick">${esc(c.club)}</td><td class="num">${c.rencontres}</td><td class="num">${c.V}</td><td class="num">${c.N}</td><td class="num">${c.D}</td>
        <td class="num">${c.pour}–${c.contre}</td><td class="num ${cls(diff)}" data-v="${diff}">${fmt.int(diff)}</td><td class="num">${c.players}</td></tr>`; }).join('')}
    </tbody></table></section>`;
}
