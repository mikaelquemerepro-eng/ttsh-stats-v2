// Site des statistiques : appli d'une seule page, données JSON (data/index.json, data/<saison>/<période>.json).
// Mêmes classes CSS que le site Flask (style.css). Adresses : #/<saison>/<p1|p2|saison>/<page>[/<id>][?options]
import { esc, fmt, res } from './lib.js';
import * as accueil from './views/accueil.js';
import * as journees from './views/journees.js';
import * as joueurs from './views/joueurs.js';
import * as joueur from './views/joueur.js';
import * as equipes from './views/equipes.js';
import * as equipe from './views/equipe.js';
import * as clubs from './views/clubs.js';
import * as rencontre from './views/rencontre.js';

const VIEWS = { accueil, journees, journee: journees, joueurs, joueur, equipes, equipe, clubs, rencontre };
const NAV = [
  ['accueil', 'Accueil'], ['journees', 'Journées'], ['joueurs', 'Joueurs'], ['equipes', 'Équipes'], ['clubs', 'Clubs adverses', 'Clubs'],
];
const DEFAULT_PAGE = 'accueil';

const cache = new Map();
async function getJSON(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(path, { cache: 'no-cache' }).then(r => {
      if (!r.ok) throw new Error(`${path} : ${r.status}`);
      return r.json();
    }).catch(e => { cache.delete(path); throw e; }));
  }
  return cache.get(path);
}

// --- adresses ---------------------------------------------------------------------------------
function parseHash(index) {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  const cur = index.current;
  let [saison, per, page, ...rest] = parts;
  const season = index.seasons.find(s => s.id === saison) || index.seasons.find(s => cur && s.id === cur.saison) || index.seasons[0];
  saison = season.id;
  const phases = season.phases.map(p => p.n);
  if (!(per === 'saison' || (per && /^p\d+$/.test(per) && phases.includes(+per.slice(1))))) {
    per = cur && cur.saison === saison ? `p${cur.phase}` : `p${phases[phases.length - 1]}`;
  }
  return { saison, per, phase: per === 'saison' ? null : +per.slice(1), season, page: page || DEFAULT_PAGE,
           id: rest.join('/') || null, q: Object.fromEntries(new URLSearchParams(query)) };
}

export function href(route, changes = {}) {
  const r = { ...route, ...changes };
  const q = new URLSearchParams(Object.entries(r.q || {}).filter(([, v]) => v !== null && v !== undefined && v !== ''));
  return `#/${r.saison}/${r.per}/${r.page}${r.id ? '/' + encodeURIComponent(r.id) : ''}${q.toString() ? '?' + q : ''}`;
}

// --- cadre : en-tête et barre de période ------------------------------------------------------
function renderTop(index, route) {
  const navPage = { equipe: 'equipes', joueur: 'joueurs', journee: 'journees', rencontre: 'journees' }[route.page] || route.page;
  const statusPill = s => ({
    en_cours: '<span class="pill ok">● En cours</span>',
    ouverte: '<span class="pill warn" title="Période en cours de saisie : ses données peuvent encore changer">✎ Ouverte, en cours de saisie</span>',
    figee: '<span class="pill" title="Période verrouillée : ses données ne changent plus">🔒 Figée</span>',
  }[s] || '');
  const s = route.season;
  const cur = index.current;
  const phaseIcon = p => p.status === 'en_cours' ? ' <span class="dot-live"></span>' : p.status === 'ouverte' ? ' <span class="lock">✎</span>' : ' <span class="lock">🔒</span>';
  const period = route.phase ? s.phases.find(p => p.n === route.phase) : null;
  const seasonStatus = !route.phase && s.status === 'en_cours'
    ? '<span class="pill ok" title="Saison de la phase courante">● Saison en cours</span>' : statusPill(period ? period.status : s.status);
  document.getElementById('top').innerHTML = `
  <div class="wrap top-in">
    <a class="brand" href="${href(route, { page: DEFAULT_PAGE, id: null, q: {} })}"><img class="logo" src="ttsh-logo.webp" alt="" width="30" height="30">Stats TT</a>
    <nav>${NAV.map(([p, l, s]) => `<a href="${href(route, { page: p, id: null, q: {} })}" class="${p === navPage ? 'on' : ''}">${s ? `<span class="lg">${l}</span><span class="sm">${s}</span>` : l}</a>`).join('')}</nav>
    <div class="theme" role="group" aria-label="Thème">
      <button type="button" data-t="light" title="Thème clair" aria-label="Thème clair">☀</button>
      <button type="button" data-t="auto" title="Thème automatique (selon le système)" aria-label="Thème automatique">◐</button>
      <button type="button" data-t="dark" title="Thème sombre" aria-label="Thème sombre">☾</button>
    </div>
    ${index.local && index.admin_url ? `<a class="switch" href="${esc(index.admin_url)}">Back-office →</a>` : ''}
    ${index.autre ? `<a class="switch" href="${esc(index.autre.href)}" title="Même données, ancien affichage">${esc(index.autre.label)}</a>` : ''}
  </div>
  <div class="scopebar"><div class="wrap scope-in">
    <div class="scope-season">
      <span class="scope-lbl">Saison</span>
      ${index.seasons.length > 1 ? `<label class="selpill"><select aria-label="Saison" id="season-select">
        ${index.seasons.map(x => `<option value="${esc(x.id)}" ${x.id === s.id ? 'selected' : ''}>${esc(x.id)}${x.status === 'figee' ? ' 🔒' : ''}</option>`).join('')}
      </select></label>` : `<strong class="scope-one">${esc(s.id)}</strong>`}
    </div>
    <div class="seg scope-seg" role="group" aria-label="Phase">
      ${s.phases.map(p => `<a href="${href(route, { per: 'p' + p.n, ...samePage(route) })}" class="${p.n === route.phase ? 'on' : ''}"
         title="${p.status === 'en_cours' ? 'Phase en cours' : p.status === 'ouverte' ? 'Phase ouverte : données encore modifiables' : 'Phase close, données figées'}">Phase ${p.n}${phaseIcon(p)}</a>`).join('')}
      <a href="${href(route, { per: 'saison', ...samePage(route) })}" class="${route.phase ? '' : 'on'}">Saison entière</a>
    </div>
    ${seasonStatus}
  </div></div>`;
  const sel = document.getElementById('season-select');
  if (sel) sel.addEventListener('change', () => {
    const ns = index.seasons.find(x => x.id === sel.value);
    const per = cur && cur.saison === ns.id ? `p${cur.phase}` : 'saison';
    location.hash = href(route, { saison: ns.id, per, ...samePage(route) });
  });
  bindTheme();
}

// changement de période : même page, mais une fiche (équipe, match…) ne suit pas forcément
function samePage(route) {
  const lists = { equipe: 'equipes', joueur: 'joueurs', rencontre: 'journees', journee: 'journees' };
  return lists[route.page] ? { page: lists[route.page], id: null, q: {} } : { q: { ...route.q, j: null } };
}

function bindTheme() {
  const btns = document.querySelectorAll('.theme button');
  const show = () => { const t = localStorage.getItem('tt-theme') || 'auto'; btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); };
  btns.forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.t;
    if (t === 'auto') { localStorage.removeItem('tt-theme'); delete document.documentElement.dataset.theme; }
    else { localStorage.setItem('tt-theme', t); document.documentElement.dataset.theme = t; }
    show();
  }));
  show();
}

// Tri des tableaux : clic sur un en-tête .sortable
function bindSortable(root) {
  root.querySelectorAll('table.sortable th').forEach((th, i) => {
    th.addEventListener('click', () => {
      const tb = th.closest('table').tBodies[0];
      const asc = th.dataset.dir !== 'asc';
      th.closest('tr').querySelectorAll('th').forEach(h => delete h.dataset.dir);
      th.dataset.dir = asc ? 'asc' : 'desc';
      const val = td => { const v = td.dataset.v ?? td.textContent.trim(); const n = parseFloat(v.replace(',', '.').replace(/[^\d.+-]/g, '')); return isNaN(n) ? v.toLowerCase() : n; };
      [...tb.rows].sort((a, b) => { const x = val(a.cells[i]), y = val(b.cells[i]); return (x > y ? 1 : x < y ? -1 : 0) * (asc ? 1 : -1); })
        .forEach(r => tb.appendChild(r));
    });
  });
}

function notFound(route) {
  return `<div class="card empty">Page inconnue : « ${esc(route.page)} ». <a href="${href(route, { page: DEFAULT_PAGE, id: null, q: {} })}">Retour à l'accueil</a>.</div>`;
}

// --- rendu ------------------------------------------------------------------------------------
let index = null, seq = 0;

// Pied de page : version du site et date de l'export des données.
function showVersion(index) {
  const el = document.getElementById('version-info');
  if (!el || !index.generated) return;
  const [d, t] = index.generated.split('T');
  el.textContent = ` · version ${index.version || '?'} · données mises à jour le ${d.split('-').reverse().join('/')} à ${t.slice(0, 5)}`;
}
async function render() {
  const mine = ++seq;
  const main = document.getElementById('main');
  try {
    if (!index) { index = await getJSON('data/index.json'); showVersion(index); }
    const route = parseHash(index);
    renderTop(index, route);
    const view = VIEWS[route.page];
    if (!view) { main.innerHTML = notFound(route); return; }
    const [data, ...extra] = await Promise.all([`data/${route.saison}/${route.per}.json`,
      ...(view.needs ? view.needs(route) : [])].map(getJSON));
    if (mine !== seq) return;   // adresse changée pendant le chargement
    const ctx = { index, route, data, extra, href: changes => href(route, changes) };
    main.innerHTML = view.render(ctx);
    document.title = `${view.title ? view.title(ctx) : 'Statistiques'} · Statistiques TT`;
    bindSortable(main);
    if (view.bind) view.bind(main, ctx);
    // bandeau de journées qui défile (petits écrans) : amener la journée choisie dans le champ
    main.querySelectorAll('.chips').forEach(c => {
      const on = c.querySelector('a.on');
      if (on && c.scrollWidth > c.clientWidth) c.scrollLeft = on.offsetLeft - c.offsetLeft - (c.clientWidth - on.offsetWidth) / 2;
    });
  } catch (e) {
    main.innerHTML = `<div class="card alert"><h2>Données indisponibles</h2><p>${esc(e.message)}</p></div>`;
    console.error(e);
  }
}

window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
render();
