// Petits outils d'affichage, équivalents des filtres et macros Jinja du site Flask.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ESC[c]);

// Arrondi comme Python (une moitié exacte va au chiffre pair : 76,5 → 76), pour afficher les mêmes valeurs
export function pyRound(v, nd = 0) {
  const k = 10 ** nd, x = v * k, f = Math.floor(x);
  const r = Math.abs(x - f - 0.5) < 1e-9 ? (f % 2 === 0 ? f : f + 1) : Math.round(x);
  return r / k;
}
const comma = s => String(s).replace('.', ',');
const isNum = v => v !== null && v !== undefined;

export const fmt = {
  pct: v => isNum(v) ? `${pyRound(v)} %` : '–',
  pct1: v => isNum(v) ? `${comma(v % 1 ? v.toFixed(1) : v.toFixed(0))} %` : '–',
  half: v => isNum(v) ? comma(v % 1 ? v.toFixed(1) : v.toFixed(0)) : '–',
  signed: v => {
    if (!isNum(v)) return '–';
    v = pyRound(v, 1);
    const s = (v >= 0 ? '+' : '-') + (v % 1 ? Math.abs(v).toFixed(1).replace(/0+$/, '').replace(/\.$/, '') : Math.abs(v).toFixed(0));
    return comma(s);
  },
  perf: v => !v ? '0' : (v > 0 ? '+' : '') + v,
  int: v => (v < 0 ? '-' : '+') + Math.abs(v),   // '%+d'
  date: iso => iso && iso.length === 10 ? iso.split('-').reverse().join('/') : (iso || ''),
  plural: (n, word, pl = word + 's') => `${n} ${n > 1 ? pl : word}`,
};
export const cls = v => (v || 0) > 0 ? 'pos' : (v || 0) < 0 ? 'neg' : '';

const RES_TITLE = { V: 'Victoire', N: 'Nul', D: 'Défaite' };
export const res = r => `<span class="res res-${r}" title="${RES_TITLE[r]}">${r}</span>`;
export const wl = win => `<span class="res res-${win ? 'V' : 'D'}">${win ? 'V' : 'D'}</span>`;
export const sets = list => `<span class="sets">${list.map(([a, b]) => `<span class="${a > b ? 'sw' : 'sl'}">${a}-${b}</span>`).join('')}</span>`;

// Barre de répartition victoires / nuls / défaites
export const vbar = (V, N, D) => {
  const n = V + N + D;
  if (!n) return '';
  return `<span class="vbar" aria-hidden="true"><i class="bv" style="width:${100 * V / n}%"></i><i class="bn" style="width:${100 * N / n}%"></i><i class="bd" style="width:${100 * D / n}%"></i></span>`;
};

// Libellé d'une journée : « J3 », ou « P2 · J3 » en vue saison entière avec plusieurs phases
export const jlab = (ctx, phase, journee, long = false) => {
  const withPhase = !ctx.route.phase && ctx.route.season.phases.length > 1;
  if (long) return withPhase ? `Phase ${phase} · journée ${journee}` : `Journée ${journee}`;
  return withPhase ? `P${phase} · J${journee}` : `J${journee}`;
};

// Liens vers les fiches (joueurs et équipes du club seulement), les journées et les rencontres
export const plink = (ctx, p) => p && p.id ? `<a href="${ctx.href({ page: 'joueur', id: p.id, q: {} })}">${esc(p.name)}</a>` : esc(p ? p.name : '');
export const tlink = (ctx, t) => t.id ? `<a href="${ctx.href({ page: 'equipe', id: t.id, q: {} })}" title="${esc(t.name)}">${esc(t.short)}</a>`
                                      : `<span title="${esc(t.name)}">${esc(t.short)}</span>`;
export const mhref = (ctx, match, phase) => ctx.href({ per: `p${phase}`, page: 'rencontre', id: match, q: {} });
export const jhref = (ctx, slug) => slug ? ctx.href({ page: 'journee', id: slug, q: {} }) : ctx.href({ page: 'journees', id: null, q: {} });

// Tableau compact (colonnes + lignes) → objets
export const rows = (t, list) => list.map(r => Object.fromEntries(t.cols.map((c, i) => [c, c === 'club' ? t.clubs[r[i]] : r[i]])));
