// v3.48 Buscador general: jugadores, ejercicios, lecciones y glosario, partidos, entrenos, recetas de Remate Fit y las
// pantallas de la app. Todo se busca en el celular (no gasta datos). Sin acentos ni mayúsculas.
import { h, ic, fmtDate } from '../util.js';
import { state, players, myPlayer } from '../store.js';
import { allExercises } from '../content/exercises.js';
import { LESSONS, GLOSSARY } from '../content/teoria.js';
import { RECIPES } from '../content/recetas.js';
import { fitOk } from '../calc.js';
import { empty } from './ui.js';

export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Pantallas: [ruta, nombre, palabras, roles]
const PAGES = [
  ['#/hoy', 'Hoy', 'inicio dia entreno de hoy', 'coach'], ['#/inicio', 'Inicio', 'mi tarjeta rachas reto', 'player'],
  ['#/jugadores', 'Jugadores', 'lista equipo alumnos', 'coach'], ['#/sesiones', 'Entrenos', 'sesiones plan calendario', 'coach'],
  ['#/entrenos', 'Entrenos', 'asistencia calendario', 'player'], ['#/partidos', 'Partidos', 'juegos marcador estadistica', 'all'],
  ['#/fit', 'Remate Fit', 'gym comida menu peso bascula adultos', 'fit'], ['#/reglamento', 'Reglamento', 'reglas fivb 2026 descargar', 'all'],
  ['#/teoria', 'Teoría', 'lecciones quiz examen', 'coach player'], ['#/aprende', 'Aprende', 'fundamentos posiciones', 'all'],
  ['#/ejercicios', 'Ejercicios', 'biblioteca drills', 'all'], ['#/ruta', 'Ruta', 'niveles retos ranking examenes', 'coach player'],
  ['#/gym', 'Gym', 'pesas rutina cargas', 'coach player'], ['#/lesiones', 'Lesiones', 'regreso prevencion', 'coach player'],
  ['#/reportes', 'Reportes', 'familias imprimir whatsapp', 'coach'], ['#/panel', 'Panel del grupo', 'asistencia niveles', 'coach'],
  ['#/pizarra', 'Pizarra', 'jugadas rotaciones dibujar', 'all'], ['#/alineaciones', 'Alineaciones', 'rotaciones titulares', 'coach'],
  ['#/carga', 'Carga semanal', 'esfuerzo rpe', 'coach'], ['#/tecnica', 'Videos de técnica', 'videos revisar', 'coach player'],
  ['#/lab', 'Laboratorio', 'salto vertical coaching', 'coach'], ['#/azar', 'Azar y equipos', 'dado equipos parejos', 'coach'],
  ['#/casa', 'En casa', 'rutinas casa', 'coach player'], ['#/estado', 'Estado de la app', 'sql espacio sincronizar errores', 'coach'],
  ['#/ajustes', 'Ajustes', 'configuracion reglas liga recordatorios', 'all'], ['#/ayuda', 'Ayuda y fuentes', 'como funciona', 'all'],
  ['#/novedades', 'Novedades', 'version cambios', 'all'], ['#/mejoras', 'Mejoras de la app', 'ideas', 'coach'],
];
export function searchIndex() {
  const role = state.role, coach = role === 'coach', me = myPlayer?.() || state.me;
  const canFit = coach || (me && fitOk(me));
  const out = [];
  for (const [href, t, w, roles] of PAGES) {
    if (roles === 'all' || roles.split(' ').includes(role) || (roles === 'fit' && canFit)) out.push({ g: 'Pantallas', icon: 'chevron-right', t, sub: '', href, k: norm(`${t} ${w}`) });
  }
  if (coach) for (const p of players()) out.push({ g: 'Jugadores', icon: 'user', t: p.name, sub: [p.position, p.number ? `#${p.number}` : ''].filter(Boolean).join(' · '), href: `#/jugador/${p.id}`, k: norm(`${p.name} ${p.position || ''} ${p.number || ''}`) });
  for (const e of allExercises(state.data.customEx || [])) out.push({ g: 'Ejercicios', icon: 'target', t: e.name, sub: e.goal || '', href: `#/ejercicio/${e.id}`, k: norm(`${e.name} ${(e.skills || []).join(' ')} ${e.goal || ''}`) });
  if (role !== 'assistant') {
    for (const l of LESSONS) out.push({ g: 'Teoría', icon: 'book-open', t: l.name, sub: l.intro, href: `#/teoria/${l.id}`, k: norm(`${l.name} ${l.intro}`) });
    for (const [w, d] of GLOSSARY) out.push({ g: 'Glosario', icon: 'notebook-pen', t: w, sub: d, href: '#/teoria/glosario', k: norm(`${w} ${d}`) });
  }
  for (const m of state.data.matches || []) out.push({ g: 'Partidos', icon: 'volleyball', t: `vs ${m.rival}`, sub: m.match_date ? fmtDate(m.match_date, { day: 'numeric', month: 'short', year: 'numeric' }) : '', href: `#/partido/${m.id}`, k: norm(`${m.rival} ${m.venue || ''} ${m.match_date || ''}`) });
  if (coach) for (const s of state.data.sessions || []) if (s.title) out.push({ g: 'Entrenos', icon: 'calendar-days', t: s.title, sub: fmtDate(s.session_date, { day: 'numeric', month: 'short' }), href: `#/sesion/${s.id}`, k: norm(`${s.title} ${s.session_date}`) });
  if (canFit) for (const r of RECIPES) out.push({ g: 'Recetas (Remate Fit)', icon: 'chef-hat', t: r.name, sub: '', href: `#/fit/receta/${r.id}`, k: norm(r.name) });
  return out;
}
export function search(q, idx = searchIndex()) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return idx.map((x) => {
    if (!words.every((w) => x.k.includes(w))) return null;
    const tn = norm(x.t);
    return { ...x, s: (tn.startsWith(words[0]) ? 3 : 0) + (words.every((w) => tn.includes(w)) ? 2 : 0) };
  }).filter(Boolean).sort((a, b) => b.s - a.s || a.t.localeCompare(b.t));
}

export default function buscar(ctx) {
  const ui = ctx.ui;
  const idx = searchIndex();
  const list = h('div', { class: 'stack' });
  const paint = () => {
    const res = search(ui.q || '', idx);
    if (!(ui.q || '').trim()) { list.replaceChildren(h('p', { class: 'row-sub' }, 'Escribe un nombre, un ejercicio, una regla, un rival...')); return; }
    if (!res.length) { list.replaceChildren(empty('Sin resultados', 'Prueba con otra palabra o con menos letras.')); return; }
    const groups = [...new Set(res.map((r) => r.g))];
    list.replaceChildren(...groups.map((g) => h('section', { class: 'stack' }, h('h3', { class: 'section-title', style: { margin: 0 } }, g),
      h('div', { class: 'rows' }, res.filter((r) => r.g === g).slice(0, 8).map((r) => h('a', { class: 'row', href: r.href },
        h('span', { class: 'lc-ic sm', 'aria-hidden': 'true' }, ic(r.icon, 18)),
        h('span', { class: 'row-main' }, h('strong', {}, r.t), r.sub ? h('span', { class: 'row-sub' }, String(r.sub).slice(0, 90)) : null), ic('chevron-right', 18)))))));
  };
  const input = h('input', { type: 'search', class: 'search-big', placeholder: 'Buscar en Remate', 'aria-label': 'Buscar en Remate', value: ui.q || '', autofocus: true,
    oninput: (e) => { ui.q = e.target.value; paint(); } });
  paint();
  setTimeout(() => input.focus(), 50);
  return { title: 'Buscar', el: h('div', { class: 'page stack' }, input, list) };
}
