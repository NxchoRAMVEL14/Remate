// "Más": todo lo que no cabe en la barra de abajo del celular. También aquí vive "Mi perfil de jugador".
import { h, ic, openSheet, toast } from '../util.js';
import { groupChip } from './multigrupo.js';
import { spikes } from './carga.js';
import { unseenVideos } from './tecnica.js';
const spikeCount = () => { try { return spikes().length; } catch { return 0; } };
import { state, pendingClaims, players, myPlayer, saveSettings, getPlayer } from '../store.js';
import { VERSION } from '../version.js';
import { unseenUpdate } from './ayuda.js';
import { field, options, note, brandBand } from './ui.js';
import { playerFormSheet } from './sheets-player.js';

// ---------- perfil de jugador del entrenador ----------
// Entra como jugador con tu propia ficha: a diferencia de la vista previa, aquí sí puedes registrar, pedir retos y estudiar.
export function enterSelf(id = myPlayer()?.id, replace = false) {
  if (!id || !getPlayer(id)) return;
  state.viewAs = id; state.self = true;
  if (replace) location.replace('#/inicio'); else location.hash = '#/inicio';
}
export function leaveSelf(to = '#/mas') {
  state.viewAs = null; state.self = false;
  location.hash = to;
}
export function selfSheet() {
  const me = myPlayer();
  if (me) {
    openSheet({ title: 'Mi perfil de jugador', body: h('div', { class: 'stack' },
      h('p', { style: { margin: 0 } }, `Tu ficha de jugador es «${me.name}». Sales en la lista, en la alineación y en la captura como cualquier jugador.`),
      note('En tu perfil ves tu tarjeta y radar, estudias Teoría con tu propio avance, registras En casa, pides retos y contestas convocatorias. Para volver a entrenador, toca «Volver a entrenador» arriba.')),
    actions: [
      { label: 'Ya no jugar', onClick: () => { saveSettings({ me_player: null }); toast('Listo. Tu ficha sigue en Jugadores por si la quieres borrar.'); } },
      { label: 'Editar mis datos', onClick: () => { setTimeout(() => playerFormSheet(me, { self: true }), 50); } },
      { label: 'Entrar', kind: 'primary', onClick: () => enterSelf(me.id) }] });
    return;
  }
  const list = players();
  const pick = list.length ? h('select', { 'aria-label': 'Tu ficha en la lista' }, options([['', 'Elige tu nombre'], ...list.map((p) => [p.id, p.name])], '')) : null;
  openSheet({ title: 'Mi perfil de jugador', body: h('div', { class: 'stack' },
    h('p', { style: { margin: 0 } }, '¿Juegas con tu equipo, por ejemplo en un torneo mixto? Ten tu propia ficha de jugador: sales en la lista, la alineación y la captura, y tienes tu tarjeta, radar, Teoría con tu avance, En casa y retos.'),
    note('Tu ficha cuenta como un jugador más del grupo (rama, posición, nivel y equipo). Siempre puedes volver a tu vista de entrenador.'),
    pick ? field('Si ya te agregaste a la lista', pick) : null),
  actions: [
    pick ? { label: 'Soy yo', onClick: () => { if (!pick.value) { toast('Elige tu nombre de la lista'); return false; } saveSettings({ me_player: pick.value }); toast('Listo: esa es tu ficha'); setTimeout(() => enterSelf(pick.value), 50); return true; } } : { label: 'Cancelar' },
    { label: 'Crear mi ficha', kind: 'primary', onClick: () => { setTimeout(() => playerFormSheet(null, { self: true, onSaved: (np) => { saveSettings({ me_player: np.id }); setTimeout(() => enterSelf(np.id), 50); } }), 50); } }] });
}

// v3.48: Más por secciones y con favoritos fijados (la estrella de cada tarjeta). Se guardan en este celular.
const PIN_KEY = () => `remate.mas.pins.${state.user?.id || 'demo'}`;
export function pins() { try { const v = JSON.parse(localStorage.getItem(PIN_KEY()) || 'null'); return Array.isArray(v) ? v : ['#/fit']; } catch { return ['#/fit']; } }
export function togglePin(href) { const p = pins(); const n = p.includes(href) ? p.filter((x) => x !== href) : [...p, href]; try { localStorage.setItem(PIN_KEY(), JSON.stringify(n)); } catch { /* sin espacio */ } return n; }

export default function mas(ctx) {
  const claims = pendingClaims().length;
  const ideasPending = state.data.ideas.filter((x) => ['idea', 'lista'].includes(x.status)).length;
  const me = myPlayer();
  // [sección, href, icono, título, texto, badge]
  const ALL = [
    ['Entrenar', '#/fit', 'dumbbell', 'Remate Fit', 'Zona de adultos: gym, comida y recetas, peso, medidas y pasos. Solo mayores de 18 que tú actives.'],
    ['Mi equipo', '#/perfiles', 'target', 'Conocer a mis jugadores', 'Su posición ideal, mente en la cancha, por qué juegan, su rol y cómo corregirlos. Y lo que opinan de tus entrenos.'],
    ['Mi equipo', '#/lesiones', 'heart-pulse', 'Lesiones', 'Quién está lesionado, su regreso en 5 fases y ejercicios de prevención por zona.'],
    ['Mi equipo', '#/panel', 'chart-column', 'Panel del grupo', 'Asistencia por semana, a quién atender, lo que más le falta al grupo y sus niveles.'],
    ['Mi equipo', '#/carga', 'activity', 'Carga semanal', 'Qué tan pesado fue cada entreno para cada jugador y quién subió mucho esta semana.', spikeCount() ? `${spikeCount()} subieron` : null],
    ['Mi equipo', '#/reportes', 'file-text', 'Reportes', 'Por jugador, del grupo y para las familias (en palabras sencillas, para imprimir o mandar por WhatsApp).'],
    ['Mi equipo', '#/azar', 'dice-5', 'Azar y equipos', 'El dado para elegir a alguien, equipos parejos de 6 vs 6 o 5 vs 5, cascaritas y duelos de 1 vs 1.'],
    ['Entrenar', '#/ejercicios', 'book-open', 'Ejercicios', 'La biblioteca con diagramas, progresiones y tus ejercicios propios.'],
    ['Entrenar', '#/ruta', 'flag', 'Ruta', 'Los 6 niveles, exámenes, retos (con los de la semana) y el ranking.', claims ? `${claims} por revisar` : null],
    ['Entrenar', '#/casa', 'house', 'En casa', 'Rutinas opcionales para tus jugadores y quién está entrenando en casa.'],
    ['Entrenar', '#/gym', 'dumbbell', 'Gym', 'Rutinas de pesas según lo que quieren lograr, quién va al gym y sus cargas.'],
    ['Aprender', '#/reglamento', 'scale', 'Reglamento', 'Las reglas oficiales vigentes para descargar y lo que cambió en 2026 (techo, recepción, doble contacto, 8 cambios).', 'Nuevo 2026'],
    ['Aprender', '#/teoria', 'notebook-pen', 'Teoría', 'Lecciones, quizzes, repaso general y tus errores. Para tus jugadores y para ti.'],
    ['Aprender', '#/aprende', 'graduation-cap', 'Aprende', 'Teoría y práctica juntas, por fundamento (saque, remate…) o por posición (central, líbero…).'],
    ['Video y pizarra', '#/tecnica', 'video', 'Videos de técnica', 'Los videos que te mandan tus jugadores para revisar su técnica.', unseenVideos() ? `${unseenVideos()} sin ver` : null],
    ['Video y pizarra', '#/comparar', 'video', 'Video lado a lado', 'Dos videos juntos (antes y después, o junto a un ejemplo), sincronizados en el momento clave y en cámara lenta.'],
    ['Video y pizarra', '#/video', 'video', 'Video con dibujos', 'Analiza un video de tu celular (por ejemplo, el partido): cámara lenta, cuadro por cuadro y dibujar encima. No sube nada.'],
    ['Video y pizarra', '#/pizarra', 'move', 'Pizarra', 'Una cancha para acomodar a tu equipo y al rival, dibujar flechas, rotar y guardar jugadas.'],
    ['Para ti', '#/yo', 'user-check', 'Mi perfil de jugador', me ? `Entra como ${me.name}: tu tarjeta, radar, Teoría, En casa y retos.` : 'Si juegas con ellos (por ejemplo en un equipo mixto), ten tu propia ficha.'],
    ['Para ti', '#/lab', 'zap', 'Laboratorio', 'Tu salto vertical, tu visión de juego y tu coaching. Solo tú lo ves.'],
    ['Para ti', '#/mejoras', 'lightbulb', 'Mejoras de la app', 'Tu lista privada de cambios e ideas para Remate.', ideasPending ? `${ideasPending} pendientes` : null],
    ['La app', '#/buscar', 'search', 'Buscar', 'Encuentra un jugador, ejercicio, regla, lección, rival o pantalla.'],
    ['La app', '#/estado', 'gauge', 'Estado de la app', 'Si todo está al día: SQL, espacio, cambios por enviar y carga rápida.'],
    ['La app', '#/ajustes', 'settings', 'Ajustes', 'Equipo, días de entrenamiento, reglas de tu liga, respaldo y cuenta.'],
    ['La app', '#/ayuda', 'circle-help', 'Ayuda y fuentes', 'Cómo funciona Remate y de dónde viene la información.'],
    ['La app', '#/novedades', 'sparkles', 'Novedades', `Qué cambió en cada versión. Estás en la ${VERSION}.`, unseenUpdate() ? 'Nuevo' : null],
  ];
  const pinned = pins();
  const rerender = () => { const el = document.querySelector('.page.mas'); if (el) el.replaceWith(body()); };
  const item = ([, href, icon, title, text, badge]) => {
    const on = pinned.includes(href);
    return h('div', { class: 'labcard-wrap' },
      h('a', { class: 'labcard', href },
        h('span', { class: 'lc-ic' }, ic(icon, 26)), h('span', { class: 'lc-t' }, h('strong', {}, title), h('span', {}, text)), badge ? h('span', { class: 'chip ball' }, badge) : null, ic('chevron-right', 20)),
      h('button', { type: 'button', class: `pin${on ? ' on' : ''}`, 'aria-pressed': on ? 'true' : 'false', 'aria-label': on ? `Quitar ${title} de fijados` : `Fijar ${title} arriba`, title: on ? 'Quitar de fijados' : 'Fijar arriba',
        onclick: (e) => { e.preventDefault(); const n = togglePin(href); pinned.splice(0, pinned.length, ...n); toast(n.includes(href) ? `${title} fijado arriba` : `${title} ya no está fijado`); rerender(); } }, ic('star', 18)));
  };
  const SECS = ['Mi equipo', 'Entrenar', 'Aprender', 'Video y pizarra', 'Para ti', 'La app'];
  const body = () => {
    const fav = pinned.map((href) => ALL.find((x) => x[1] === href)).filter(Boolean);
    return h('div', { class: 'page mas' }, brandBand(), state.role === 'coach' ? groupChip() : null,
      h('a', { class: 'mas-search', href: '#/buscar' }, ic('search', 18), h('span', {}, 'Buscar en Remate')),
      fav.length ? h('section', { class: 'mas-sec' }, h('h3', { class: 'section-title' }, 'Fijados'), h('div', { class: 'labcards' }, fav.map(item))) : null,
      SECS.map((sec) => { const xs = ALL.filter((x) => x[0] === sec && !pinned.includes(x[1])); return xs.length ? h('section', { class: 'mas-sec' }, h('h3', { class: 'section-title' }, sec), h('div', { class: 'labcards' }, xs.map(item))) : null; }),
      h('p', { class: 'row-sub', style: { textAlign: 'center' } }, `Remate v${VERSION} · Toca la estrella para fijar una tarjeta arriba.`));
  };
  return { title: 'Más', el: body() };
}
