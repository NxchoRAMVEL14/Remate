// v3.48 Estado de la app (entrenador): versión, conexión, cambios por enviar, SQL que falta, espacio de los perfiles de
// Remate Fit, carga rápida y notificaciones. Para encontrar a tiempo lo que antes fallaba en silencio.
import { h, ic, toast, fmtDate } from '../util.js';
import { state, refresh, pendingCount, fitMax, jsonBytes, labReady, casaReady, teamReady, torneosReady, equiposReady, gymReady,
  sql37Ready, sql39Ready, sql311Ready, sql313Ready, sql323Ready, sql326Ready, players } from '../store.js';
import { VERSION } from '../version.js';
import { note } from './ui.js';

const row = (ok, title, sub) => h('div', { class: 'row' },
  h('span', { class: `chip ${ok === true ? 'ok' : ok === false ? 'warn' : ''}`, style: { minWidth: '2.2rem', textAlign: 'center' } }, ok === true ? 'Bien' : ok === false ? 'Falta' : '—'),
  h('span', { class: 'row-main' }, h('strong', {}, title), sub ? h('span', { class: 'row-sub' }, sub) : null));
const bar = (used, max) => h('span', { class: 'fit-bar', style: { width: '100%' } }, h('i', { style: { width: `${Math.min(100, (used / max) * 100)}%`, background: used / max > 0.85 ? 'var(--warn)' : null } }));

export default function estado() {
  const cloud = state.mode === 'cloud';
  const sql = [
    [labReady(), 'Partidos y laboratorio (fase 2)'], [casaReady(), 'En casa y mejoras (fase 3)'], [teamReady(), 'Ayudantes, convocatoria y avisos (fase 4)'],
    [torneosReady(), 'Torneos (v3.3)'], [equiposReady(), 'Equipos (v3.8)'], [gymReady(), 'Gym (v3.6)'], [sql37Ready(), 'SQL v3.7'], [sql39Ready(), 'Carga y videos (v3.9)'],
    [sql311Ready(), 'Remate Fit (v3.11)'], [sql313Ready(), 'Hora de los partidos (v3.13)'], [sql323Ready(), 'Lesiones (v3.23)'], [sql326Ready(), 'Conocer a mis jugadores (v3.26)'],
    [!cloud || (state.fitMax || 8000) > 8000, 'Espacio de Remate Fit (v3.46.1)'], [!cloud || !!state.sync348, 'Carga rápida (v3.48)'],
  ];
  const missing = sql.filter(([ok]) => !ok);
  const max = fitMax();
  const profs = (state.data.fitProfiles || []).map((r) => ({ name: players().find((p) => p.id === r.player_id)?.name || 'Jugador', bytes: jsonBytes(r.data || {}) })).sort((a, b) => b.bytes - a.bytes);
  let cache = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); cache += (localStorage.getItem(k) || '').length; } } catch { /* sin acceso */ }
  const ls = state.lastSync;
  const el = h('div', { class: 'page stack' },
    h('section', { class: 'panel stack' }, h('h2', { style: { margin: 0 } }, `Remate v${VERSION}`),
      h('div', { class: 'rows' },
        row(cloud ? state.online : null, cloud ? (state.online ? 'Conectado a la nube' : 'Sin internet') : 'Modo demo (sin nube)'),
        row(pendingCount() === 0, pendingCount() ? `${pendingCount()} cambios por enviar` : 'Todo enviado', pendingCount() ? 'No cierres sesión hasta que se envíen.' : ''),
        row(!state.lastError, state.lastError ? 'Último error' : 'Sin errores', state.lastError || ''),
        cloud ? row(!!state.sync348, 'Carga rápida', ls ? `Última actualización ${fmtDate(new Date(ls.at).toISOString().slice(0, 10), { day: 'numeric', month: 'short' })} ${new Date(ls.at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}: ${ls.quick} tablas solo con cambios, ${ls.full} completas.` : 'Se ve en la próxima actualización.') : null,
        row(null, 'Guardado en este celular', `${Math.round(cache / 1024)} KB (datos para abrir sin internet).`)),
      cloud ? h('div', { class: 'cluster' },
        h('button', { type: 'button', class: 'btn sm', onclick: async () => { state.forceFull = true; toast('Descargando todo…'); await refresh(); toast('Listo: todo al día'); location.hash = '#/estado'; } }, ic('refresh-cw', 16), 'Descargar todo de nuevo'),
        h('button', { type: 'button', class: 'btn sm ghost', onclick: async () => { try { const r = await navigator.serviceWorker?.getRegistration(); await r?.update(); toast('Revisé si hay versión nueva'); } catch { toast('No pude revisar'); } } }, ic('download', 16), 'Buscar versión nueva')) : null),
    h('section', { class: 'panel stack' }, h('h3', { style: { margin: 0 } }, 'SQL de Supabase'),
      missing.length ? note(`Faltan ${missing.length}: córrelos en Supabase (sql/instalar.sql los trae todos; se pueden correr más de una vez).`, 'warn') : note('Todo el SQL está al día.'),
      h('div', { class: 'rows' }, sql.map(([ok, t]) => row(ok, t)))),
    h('section', { class: 'panel stack' }, h('h3', { style: { margin: 0 } }, 'Espacio de Remate Fit'),
      h('p', { class: 'row-sub', style: { margin: 0 } }, `Cada perfil puede guardar hasta ${max.toLocaleString('es-MX')} bytes (datos, rutina personalizada, menú y revisión del mes).`),
      profs.length ? h('div', { class: 'stack', style: { gap: '6px' } }, profs.slice(0, 8).map((p) => h('div', { class: 'fit-score-bar' }, h('span', {}, p.name), bar(p.bytes, max), h('strong', { style: { textAlign: 'right' } }, `${Math.round((p.bytes / max) * 100)}%`))))
        : h('p', { class: 'row-sub', style: { margin: 0 } }, 'Nadie usa Remate Fit todavía.')),
    h('a', { class: 'btn ghost', href: '#/ajustes' }, ic('bell', 18), 'Notificaciones y recordatorios: Ajustes → Estado de las notificaciones'));
  return { title: 'Estado de la app', back: '#/mas', el };
}
