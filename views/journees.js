// Journées : vue « toutes journées » (bilan, podium de la saison, équipes) ou une journée (podium, rencontres).
import { esc, fmt, cls, res, plink, jlab, jhref, mhref } from '../lib.js';

export const title = ctx => {
  const j = current(ctx);
  return j ? jlab(ctx, j.phase, j.journee, true) : 'Toutes journées';
};

const current = ctx => ctx.route.page === 'journee' ? ctx.data.journees.list.find(x => x.slug === ctx.route.id) || null : null;

function podium(ctx, list, rule) {
  return `<ol class="podium">${list.map((p, i) => `<li class="${i === 0 ? 'mvp' : ''}">
    <span class="rank">${i + 1}</span>
    <span class="who"><span>${plink(ctx, p)}${i === 0 ? ' <span class="tag good">MVP</span>' : ''}</span>
      <small class="muted">${p.points || '–'} pts · ${esc(p.teams.join(', '))}</small></span>
    <span class="num">${fmt.half(p.v)} V – ${fmt.half(p.d)} D</span>
    <span class="num ${cls(p.perf)}" title="Perf : écarts des perfs − écarts des contre-perfs">${fmt.perf(p.perf)}</span>
  </li>`).join('')}</ol><p class="muted small">${rule}</p>`;
}

export function render(ctx) {
  const J = ctx.data.journees;
  if (ctx.route.page === 'journee' && !current(ctx)) {          // journée absente de la période choisie
    location.replace(jhref(ctx, null));
    return '';
  }
  const j = current(ctx);
  const head = `<div class="hero"><div><p class="eyebrow">${esc(ctx.data.club.name)}${j ? ` · phase ${j.phase}` : ''}</p>
    <h1>${j ? `${jlab(ctx, j.phase, j.journee, true)} <span class="muted h-sub">${fmt.date(j.date)}</span>` : 'Toutes journées'}</h1></div></div>`;
  if (!J.list.length) return head + '<div class="card empty">Aucune journée importée.</div>';
  const b = j ? J.views[j.slug] : J.season;
  const chips = `<nav class="chips">
    <a href="${jhref(ctx, null)}" class="${j ? '' : 'on'}">Toutes<small>journées</small></a>
    ${J.list.map(x => `<a href="${jhref(ctx, x.slug)}" class="${j && x.slug === j.slug ? 'on' : ''}">${jlab(ctx, x.phase, x.journee)}<small>${fmt.date(x.date)}</small></a>`).join('')}
  </nav>`;
  const tiles = `<section class="tiles">
    <div class="tile"><span class="k">Rencontres</span><span class="v">${b.rencontres}</span>
      <span class="s">${j ? 'équipes du club' : `${b.journees} journée(s), ${b.teams} équipes`}</span></div>
    <div class="tile"><span class="k">Victoires</span><span class="v">${b.V}</span><span class="s">${res('V')}</span></div>
    <div class="tile"><span class="k">Nuls</span><span class="v">${b.N}</span><span class="s">${res('N')}</span></div>
    <div class="tile"><span class="k">Défaites</span><span class="v">${b.D}</span><span class="s">${res('D')}</span></div>
  </section>`;
  const pod = `<section class="card"><h2>${j ? 'Podium de la journée' : 'Podium de la saison'}</h2>
    ${podium(ctx, b.podium, 'Classement : victoires (un double = ½), puis matchs joués, puis perf.' + (j ? '' : ' Minimum 3 matchs.'))}</section>`;
  let cards;
  if (j) {
    cards = b.cards.map(c => `<a class="mcard res-border-${c.res}" href="${mhref(ctx, c.match, c.phase)}">
      <div class="mc-head"><span class="strong" title="${esc(c.team.name)}">${esc(c.team.short)}</span>${res(c.res)}</div>
      <div class="mc-score">${c.score[0]} <span>–</span> ${c.score[1]}</div>
      <div class="mc-opp">${c.home ? 'contre' : 'chez'} ${esc(c.opp)}</div>
      <div class="mc-meta">
        <span title="Joueurs alignés">👥 ${c.players[0]} vs ${c.players[1]}</span>
        <span title="Parties jouées (hors forfaits) / prévues">🎯 ${c.played}/${c.total}</span>
        <span title="Manches jouées gagnées – perdues">🏓 ${c.sets[0]}–${c.sets[1]}</span>
      </div>
      <div class="mc-div muted small" title="${esc(c.division)}">${esc(c.division_name)} · ${esc(c.poule)}</div>
    </a>`).join('');
  } else {
    const bySlug = Object.fromEntries(ctx.data.equipes.cards.map(t => [t.slug, t]));
    cards = b.team_order.map(s => bySlug[s]).filter(Boolean).map(t => { const diff = t.pour - t.contre;
      return `<a class="mcard" href="${ctx.href({ page: 'equipe', id: t.slug, q: {} })}">
      <div class="mc-head"><span class="strong" title="${esc(t.name)}">${esc(t.short)}</span><span class="pill">${t.pts} pts</span></div>
      <div class="mc-score">${t.V}<span>V</span> ${t.N}<span>N</span> ${t.D}<span>D</span></div>
      <div class="mc-opp">${t.form.map(res).join('')}</div>
      <div class="mc-meta"><span title="Parties gagnées – perdues">🎯 ${t.pour}–${t.contre}</span><span class="${cls(diff)}">${fmt.int(diff)}</span></div>
      <div class="mc-div muted small" title="${esc(t.division)}">${esc(t.division_name)} · ${esc(t.poule)}</div>
    </a>`; }).join('');
  }
  return head + chips + tiles + pod + `<section class="cards">${cards}</section>`;
}
