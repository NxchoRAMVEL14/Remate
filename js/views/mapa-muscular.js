// v3.44 Mapa muscular: una silueta de frente y de espalda (dibujo de Remate) con los músculos iluminados.
//  · Del día: qué trabaja ese día (fuerte = directo; tenue = de apoyo).
//  · De la semana: series por músculo contra la meta (tu objetivo de Remate Fit) o contra lo que tiene tu plan (gym del equipo).
// Las series de un ejercicio que trabaja un músculo de apoyo cuentan la mitad (igual que «Series por semana» de Remate Fit).
import { h, addDays } from '../util.js';
import { exHits, hitsOf, MUSCLES, SMALL_MUS, SMALL_TARGET } from '../content/fit.js';

const r1 = (x) => Math.round(x * 10) / 10;
export const MAP_MUS = ['pecho', 'espalda', 'hombro', 'trapecio', 'biceps', 'triceps', 'antebrazo', 'abdomen', 'gluteo', 'cuadriceps', 'isquios', 'pantorrilla', 'tibial'];

// Músculos de los ejercicios de un día. Usa el patrón del día si lo trae (Remate Fit), si no, el del ejercicio.
export function dayHits(items = []) {
  const v = {};
  for (const rx of items) {
    const hit = rx.pat && Object.keys(hitsOf(rx.pat)).length ? hitsOf(rx.pat) : exHits(rx.ex);
    for (const [m, w] of Object.entries(hit)) v[m] = (v[m] || 0) + (Number(rx.sets) || 1) * w;
  }
  return v;
}
// Series registradas por músculo. sets: [{ ex, s: [[kg, reps], …] }] de cada registro.
export function loggedHits(setLists = []) {
  const v = {};
  for (const sets of setLists) for (const e of sets || []) {
    const n = (e.s || []).filter((x) => x && (Number(x[1]) > 0 || Number(x[0]) > 0)).length; if (!n) continue;
    for (const [m, w] of Object.entries(exHits(e.ex))) v[m] = (v[m] || 0) + n * w;
  }
  return v;
}
export const inWeekOf = (d, ws) => d >= ws && d <= addDays(ws, 6);

// ---------- el dibujo ----------
// Cada figura mide 100 × 200. Zonas: [músculo, forma]. Las formas son elipses (e) o trazos (p).
const E = (cx, cy, rx, ry, rot = 0) => ({ e: [cx, cy, rx, ry, rot] });
const P = (d) => ({ p: d });
const FRONT = [
  ['hombro', E(29, 43, 8, 7, -20)], ['hombro', E(71, 43, 8, 7, 20)],
  ['pecho', P('M50 41 C44 39 36 40 33 46 C33 53 38 57 45 57 C48 57 50 55 50 52 Z')], ['pecho', P('M50 41 C56 39 64 40 67 46 C67 53 62 57 55 57 C52 57 50 55 50 52 Z')],
  ['biceps', E(24, 60, 5, 10, 12)], ['biceps', E(76, 60, 5, 10, -12)],
  ['antebrazo', E(19, 83, 4.5, 11, 12)], ['antebrazo', E(81, 83, 4.5, 11, -12)],
  ['abdomen', P('M42 60 Q50 58 58 60 L57 86 Q50 92 43 86 Z')],
  ['cuadriceps', P('M37 100 C33 112 34 128 39 140 C42 142 46 140 47 136 C49 124 48 108 47 100 Z')], ['cuadriceps', P('M63 100 C67 112 66 128 61 140 C58 142 54 140 53 136 C51 124 52 108 53 100 Z')],
  ['tibial', E(41.5, 162, 3.5, 13, 3)], ['tibial', E(58.5, 162, 3.5, 13, -3)],
];
const BACK = [
  ['trapecio', P('M50 27 L41 36 L35 41 L50 56 L65 41 L59 36 Z')],
  ['hombro', E(29, 43, 8, 7, -20)], ['hombro', E(71, 43, 8, 7, 20)],
  ['espalda', P('M35 45 C34 56 38 70 47 80 L50 82 L53 80 C62 70 66 56 65 45 L50 58 Z')],
  ['triceps', E(24, 60, 5, 10, 12)], ['triceps', E(76, 60, 5, 10, -12)],
  ['antebrazo', E(19, 83, 4.5, 11, 12)], ['antebrazo', E(81, 83, 4.5, 11, -12)],
  ['gluteo', E(42.5, 99, 8, 8)], ['gluteo', E(57.5, 99, 8, 8)],
  ['isquios', E(41.5, 124, 6, 15, 3)], ['isquios', E(58.5, 124, 6, 15, -3)],
  ['pantorrilla', E(41.5, 158, 5, 12, 3)], ['pantorrilla', E(58.5, 158, 5, 12, -3)],
];
// Silueta: cabeza, cuello, tronco, brazos y piernas.
const BODY = [
  '<circle cx="50" cy="15" r="10"/>', '<rect x="45" y="22" width="10" height="10" rx="3"/>',
  '<path d="M30 34 Q50 28 70 34 Q78 38 77 48 L66 60 L64 92 Q50 98 36 92 L34 60 L23 48 Q22 38 30 34 Z"/>',
  '<path d="M24 40 Q17 44 17 56 L13 92 Q15 97 20 96 L26 70 L31 52 Z"/>', '<path d="M76 40 Q83 44 83 56 L87 92 Q85 97 80 96 L74 70 L69 52 Z"/>',
  '<circle cx="15.5" cy="99" r="4"/>', '<circle cx="84.5" cy="99" r="4"/>',
  '<path d="M36 90 Q34 104 35 120 L37 176 Q38 184 44 184 L47 182 L49 104 L50 100 L51 104 L53 182 L56 184 Q62 184 63 176 L65 120 Q66 104 64 90 Z"/>',
  '<ellipse cx="42" cy="188" rx="6" ry="3"/>', '<ellipse cx="58" cy="188" rx="6" ry="3"/>',
];
const shape = (s, cls, m) => (s.e
  ? `<ellipse class="${cls}" data-m="${m}" cx="${s.e[0]}" cy="${s.e[1]}" rx="${s.e[2]}" ry="${s.e[3]}" transform="rotate(${s.e[4]} ${s.e[0]} ${s.e[1]})"/>`
  : `<path class="${cls}" data-m="${m}" d="${s.p}"/>`);

// level(m) → '' (no se trabaja), 'd2' (tenue), 'd1' (fuerte), 'low', 'ok', 'hi'.
function figure(zones, level, dx, label) {
  return `<g transform="translate(${dx} 0)"><g class="mm-body">${BODY.join('')}</g>${zones.map(([m, s]) => shape(s, `mm-z ${level(m) ? `mm-${level(m)}` : ''}`, m)).join('')}`
    + `<text x="50" y="199" text-anchor="middle" class="mm-t">${label}</text></g>`;
}
export function bodySvg(level, title) {
  return `<svg viewBox="0 0 210 202" class="mm-svg" role="img" aria-label="${title}">${figure(FRONT, level, 0, 'Frente')}${figure(BACK, level, 110, 'Espalda')}</svg>`;
}
const key = (cls, text) => h('span', { class: 'mm-key' }, h('i', { class: `mm-${cls}` }), text);

// Mapa del día: lo que trabaja una lista de ejercicios.
export function dayMap(items, { title = 'Músculos que trabajas' } = {}) {
  const v = dayHits(items);
  const lvl = (m) => { const direct = items.some((rx) => ((rx.pat && hitsOf(rx.pat)[m]) || exHits(rx.ex)[m]) === 1); return direct ? 'd1' : v[m] ? 'd2' : ''; };
  const main = MAP_MUS.filter((m) => lvl(m) === 'd1').map((m) => MUSCLES[m]);
  return h('figure', { class: 'mm', style: { margin: 0 } },
    h('div', { html: bodySvg(lvl, `${title}: ${main.join(', ') || 'ninguno'}`) }),
    h('figcaption', { class: 'mm-legend' }, key('d1', 'Directo'), key('d2', 'De apoyo')),
    main.length ? h('p', { class: 'row-sub', style: { margin: 0 } }, `Directo: ${main.join(', ')}.`) : null);
}

// Mapa de la semana: series de cada músculo contra su meta. target(m) → [mínimo, máximo] o null (músculo que no cuenta).
export function weekMap(vals, target, { title = 'Series por músculo' } = {}) {
  const lvl = (m) => { const t = target(m), x = vals[m] || 0; if (!t || !x) return ''; return x < t[0] ? 'low' : x > t[1] ? 'hi' : 'ok'; };
  return h('figure', { class: 'mm', style: { margin: 0 } },
    h('div', { html: bodySvg(lvl, title) }),
    h('figcaption', { class: 'mm-legend' }, key('low', 'Te faltan'), key('ok', 'En tu rango'), key('hi', 'Arriba del rango')));
}
// Lista de músculos con barra (la misma forma que «Series por semana» de Remate Fit).
export function volList(vals, target, { all = false } = {}) {
  const ms = MAP_MUS.filter((m) => !(m === 'abdomen' && !target(m)) && (all || (vals[m] || 0) > 0 || (target(m) && !SMALL_MUS.has(m))));
  return h('div', { class: 'fit-vol' }, ms.map((m) => {
    const t = target(m), x = r1(vals[m] || 0);
    return h('div', { class: `fit-vol-row ${t ? (x >= t[0] ? 'ok' : x > 0 ? 'low' : 'none') : x > 0 ? 'ok' : 'none'}` },
      h('span', {}, MUSCLES[m]), h('span', { class: 'fit-bar' }, h('i', { style: { width: `${Math.min(100, t ? (x / t[1]) * 100 : x ? 100 : 0)}%` } })),
      h('strong', {}, String(x)));
  }));
}
// Meta de cada músculo para Remate Fit (abdomen no cuenta: lo trabajas en casi todo).
// v3.44: en tus zonas de enfoque el máximo sube 6 series (para que las series de más no salgan como «arriba del rango»).
export const fitTarget = (range, focusMus = []) => (m) => (m === 'abdomen' ? null : SMALL_MUS.has(m) ? SMALL_TARGET : focusMus.includes(m) ? [range[0], range[1] + 6] : range);
// Meta según un plan (gym del equipo): «en rango» = lo que tiene tu plan esa semana.
export const planTarget = (planned) => (m) => (planned[m] ? [r1(planned[m] * 0.8), r1(planned[m] * 1.25)] : null);

// Tarjeta con dos vistas: el plan y lo que llevas esta semana.
export function weekMapCard({ planned, logged, target, ui, title = 'Tu semana por músculo', note: extra = null }) {
  const view = ui.mmView === 'llevas' ? 'llevas' : 'plan';
  const body = h('div', { class: 'stack' });
  const seg = h('div', { class: 'seg', role: 'tablist', 'aria-label': 'Qué semana ver' }, [['plan', 'Tu plan'], ['llevas', 'Lo que llevas']].map(([k, t]) =>
    h('button', { type: 'button', role: 'tab', 'aria-selected': view === k ? 'true' : 'false', onclick: () => { ui.mmView = k; paint(k); seg.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-selected', String(['plan', 'llevas'][i] === k))); } }, t)));
  const paint = (k) => {
    const v = k === 'plan' ? planned : logged;
    const none = k === 'llevas' && !Object.values(v).some((x) => x > 0);
    body.replaceChildren(...[weekMap(v, target, { title: `${title}: ${k === 'plan' ? 'tu plan' : 'lo que llevas'}` }),
      none ? h('p', { class: 'row-sub', style: { margin: 0 } }, 'Esta semana todavía no registras gym. Cuando registres un día, aquí se iluminan los músculos que ya trabajaste.') : null,
      volList(v, target),
      h('p', { class: 'row-sub', style: { margin: 0 } }, k === 'plan' ? 'Series que trae tu rutina en una semana completa.' : 'Series que registraste de lunes a hoy. Las de un músculo de apoyo cuentan la mitad.')].filter(Boolean));
  };
  paint(view);
  return h('section', { class: 'panel stack' }, h('h3', { style: { margin: 0 } }, title), extra, seg, body);
}
