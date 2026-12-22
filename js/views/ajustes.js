// Ajustes: equipo, días de entrenamiento, apariencia, respaldo, privacidad y cuenta.
import { RULESETS } from '../content/reglamento.js';   // v3.48
import { defaultUnit, setDefaultUnit } from '../peso.js';
import { groupsSection } from './multigrupo.js';
import { h, ic, toast, confirmSheet, openSheet, download, copyText, shareText, fmtDate, newJoinCode, DAYS, DAYS_LONG, plural, THEMES, getTheme, setTheme, getViewPref, setViewPref } from '../util.js';
import { state, group, settings, saveSettings, add, patch, remove, players, sessions, exportBackup, importBackup, refresh, flush, pendingCount, teamReady, equiposReady, teams } from '../store.js';
import { pushSettings } from './avisos.js';
import { fraseField } from './frase.js';
import { disablePush } from '../push.js';
import { statusSheet } from './avisos.js';
import { attendanceFor, doneSessions } from '../calc.js';
import { leave, restartDemo } from '../auth.js';
import { sectionTitle, note, field, options } from './ui.js';
import { aboutSection } from './ayuda.js';
import { DEFAULT_CATS, catsOf, isOpen, bornText, CAT_SOURCES } from '../content/categorias.js';
import { client, isNetworkError } from '../cloud.js';

function attendanceCsv() {
  const done = doneSessions(sessions()), list = players(), st = settings();
  const code = { presente: 'P', retardo: 'R', falta: 'F', justificada: 'J' };
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = ['Jugador', ...done.map((s) => s.session_date), 'Presentes', 'Retardos', 'Faltas', 'Justificadas', 'Asistencia %'];
  const rows = list.map((p) => { const a = attendanceFor(p.id, state.data.sessions, state.data.attendance, st);
    return [p.name, ...a.line.map((l) => (l.status ? code[l.status] : '')), a.presente, a.retardo, a.falta, a.justificada, a.pct ?? '']; });
  return `﻿${[head, ...rows].map((r) => r.map(q).join(',')).join('\r\n')}`;
}

async function signOut(label) {
  try { await disablePush(); } catch { /* sin notificaciones */ }
  let r = await leave();
  if (r.blocked) {
    if (!(await confirmSheet({ title: 'Hay cambios sin enviar', text: `${plural(r.pending, 'cambio no se ha enviado', 'cambios no se han enviado')} a la nube porque no hay internet. Si sales ahora se pierden. ¿Salir de todos modos?`, ok: 'Salir y perderlos', danger: true }))) return;
    r = await leave({ force: true });
  }
  location.hash = ''; location.reload();
}

// v3.35: pantalla para la cancha
const viewPrefField = () => h('div', { class: 'stack', style: { gap: '6px' } },
  [['sol', 'Para la cancha al sol', 'Más contraste: fondo blanco, letras negras y bordes marcados.'], ['grande', 'Letra grande', 'Todo un poco más grande, para leer de lejos.']].map(([k, t, d]) =>
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: getViewPref(k) ? true : null, onchange: (e) => setViewPref(k, e.target.checked) }), h('span', {}, h('strong', {}, ` ${t}`), h('span', { class: 'row-sub', style: { display: 'block' } }, d)))));
// v3.35: revisar instalación (autodiagnóstico)
export function installCheckSection() {
  const out = h('div', { class: 'stack' });
  const run = async (btn) => {
    btn.disabled = true;
    const dg = await import('../diagnostico.js');
    const prog = h('p', { class: 'row-sub', style: { margin: 0 } }, 'Revisando archivos…'); out.replaceChildren(prog);
    try {
      const f = await dg.checkFiles((d, t) => { prog.textContent = `Revisando archivos… ${d} de ${t}`; });
      const v = await dg.checkViews((d, t) => { prog.textContent = `Probando que cada pantalla abra… ${d} de ${t}`; });
      const okAll = !f.missing.length && !f.versionMismatch && !v.broken.length;
      out.replaceChildren(...[
        note(okAll ? `Todo bien: ${f.total} archivos de la versión ${f.appVersion} y ${v.total} módulos abren sin error.` : 'Encontré problemas. Sube estos archivos en su carpeta y vuelve a revisar:', okAll ? 'ok' : 'warn'),
        f.missing.length ? h('ul', { class: 'plain' }, f.missing.map((x) => h('li', {}, h('strong', {}, x.split('/').pop()), h('span', { class: 'row-sub' }, ` → va en ${dg.folderOf(x)}`)))) : null,
        f.versionMismatch ? note(`sw.js dice versión ${f.swVersion} y version.js dice ${f.appVersion}: sube los dos de la misma versión.`, 'warn') : null,
        v.broken.length ? h('ul', { class: 'plain' }, v.broken.map((x) => h('li', {}, h('strong', {}, x.file), h('span', { class: 'row-sub', style: { display: 'block' } }, x.why)))) : null].filter(Boolean));
    } catch (e) { out.replaceChildren(note(`No se pudo revisar: ${e.message || e}. ¿Hay internet?`, 'warn')); }
    btn.disabled = false;
  };
  const btn = h('button', { class: 'btn', type: 'button', onclick: (e) => run(e.currentTarget) }, ic('shield-check', 18), 'Revisar instalación');
  return h('section', { class: 'stack' }, sectionTitle('Revisar instalación'),
    h('p', { class: 'row-sub', style: { margin: 0 } }, 'Después de subir una versión a GitHub: revisa que estén todos los archivos, en su carpeta y de la misma versión. Necesita internet.'), btn, out);
}
const themeField = () => {
  const sel = h('select', { 'aria-label': 'Tema' }, options(Object.entries(THEMES), getTheme()));
  sel.addEventListener('change', () => setTheme(sel.value));
  return field('Apariencia', sel, 'Útil para entrenar de noche o en gimnasios oscuros.');
};
// v3.27: unidad de peso por omisión en el gym (cada ejercicio también se puede cambiar al anotarlo).
const weightField = () => {
  const sel = h('select', { 'aria-label': 'Unidad de peso en el gym' }, options([['kg', 'Kilos (kg)'], ['lb', 'Libras (lb)']], defaultUnit()));
  sel.addEventListener('change', () => { setDefaultUnit(sel.value); toast(sel.value === 'lb' ? 'Los ejercicios nuevos se anotan en libras' : 'Los ejercicios nuevos se anotan en kilos'); });
  return field('Peso en el gym', sel, 'Para los ejercicios que todavía no anotas. En cada ejercicio puedes cambiar entre kilos y libras (útil en máquinas que solo vienen en libras). Remate guarda todo en kilos, así tu progreso no se pierde.');
};

export default function ajustes(ctx) {
  return ctx.role === 'coach' ? coach(ctx) : ctx.role === 'assistant' ? asistente() : jugador(ctx);
}

// ---------- Equipo de apoyo: asistentes adultos y capitanes ----------
const inviteText = (st) => `Te invito como asistente de ${group()?.name || 'mi equipo'} en Remate (para pasar lista y capturar partidos). Abre ${location.origin}${location.pathname}, elige "Soy asistente", entra o crea tu cuenta con tu correo y escribe el código ${st.invite_code}.`;
function inviteSheet(st) {
  openSheet({ title: `Invitación de ${st.name}`, body: h('div', { class: 'stack' },
    h('div', { class: 'code' }, st.invite_code),
    h('p', { style: { margin: 0 } }, 'Dale este código a tu asistente. Lo usa una sola vez: elige "Soy asistente", entra con su correo y escribe el código.'),
    h('div', { class: 'cluster' }, h('button', { class: 'btn', type: 'button', onclick: () => copyText(st.invite_code) }, ic('copy', 18), 'Copiar código'),
      h('button', { class: 'btn', type: 'button', onclick: () => shareText(inviteText(st)) }, ic('share-2', 18), 'Compartir invitación'))),
    actions: [{ label: 'Listo', kind: 'primary' }] });
}
import { roleSheet, roleOf, funcName, myStaff } from './ayudantes.js';   // v3.41
function newStaffSheet() {
  const name = h('input', { type: 'text', maxlength: 60, placeholder: 'Por ejemplo: Profe Luis' });
  openSheet({ title: 'Invitar asistente', body: h('div', { class: 'stack' }, field('Nombre del asistente', name),
    note('Empieza con la función «Lista y partidos». Después de crear la invitación, toca «Función» para que también pueda dar el entreno o ser tu suplente. No verá notas privadas, evaluaciones, reportes ni tu laboratorio.')),
    actions: [{ label: 'Cancelar' }, { label: 'Crear invitación', kind: 'primary', onClick: () => {
      if (!name.value.trim()) { toast('Escribe su nombre'); return false; }
      const st = add('staff', { group_id: group()?.id, name: name.value.trim() });
      setTimeout(() => inviteSheet(st), 50); return true;
    } }] });
}
// Elegir capitanes desde aquí (también se puede en la ficha de cada jugador).
function captainsSheet() {
  const sel = new Set(players().filter((p) => p.captain).map((p) => p.id));
  const count = h('span', { class: 'chip ball' }, `${sel.size} capitanes`);
  const list = h('div', { class: 'rows roster-pick' }, players().map((p) => h('label', { class: 'row check-row' },
    h('span', { class: 'row-main' }, h('strong', {}, p.name), h('span', { class: 'row-sub' }, p.user_id ? 'Ya entra a Remate con su código' : 'Todavía no usa su código')),
    h('input', { type: 'checkbox', checked: sel.has(p.id) ? true : null, 'aria-label': `Capitán: ${p.name}`, onchange: (e) => { if (e.target.checked) sel.add(p.id); else sel.delete(p.id); count.textContent = `${sel.size} capitanes`; } }))));
  openSheet({ title: 'Capitanes', body: h('div', { class: 'stack' }, count, list,
    note('El capitán entra con su mismo código y además puede pasar lista y capturar partidos. No ve notas, evaluaciones de otros, reportes ni tu laboratorio.')),
    actions: [{ label: 'Cancelar' }, { label: 'Guardar', kind: 'primary', onClick: () => {
      let n = 0;
      for (const p of players()) { const want = sel.has(p.id); if (!!p.captain !== want) { patch('players', p.id, { captain: want }); n++; } }
      toast(n ? 'Capitanes guardados' : 'Sin cambios'); return true; } }] });
}
// ---------- Equipos del grupo (v3.5): por ejemplo «CETAC A» y «CETAC B» ----------
const newTeamId = () => `t${Math.random().toString(36).slice(2, 7)}`;
function teamsSection() {
  const list = teams(), g = group();
  const save = (next) => { saveSettings({ teams: next }); toast('Equipos guardados'); };
  const ro = !equiposReady();
  return h('section', { class: 'stack' }, sectionTitle('Equipos'),
    ro ? note('Para separar en equipos, corre en Supabase el sql/instalar.sql de la versión 3.5 (SQL Editor → pega todo → Run). No borra nada.', 'bad') : null,
    h('p', { style: { margin: 0 } }, list.length > 1
      ? 'Cada partido es de uno de tus equipos. Cada jugador tiene un equipo principal y puede jugar también en otros (por ejemplo varonil y mixto): lo eliges en su ficha. Los que no tienen equipo quedan en el primero de la lista.'
      : 'Si tu escuela juega con más de un equipo (por ejemplo A y B), sepáralos aquí. Mientras tengas uno solo, todo funciona igual que antes.'),
    list.length ? h('div', { class: 'rows' }, list.map((t, i) => h('div', { class: 'row team-row' },
      h('input', { type: 'text', maxlength: 40, value: t.name, 'aria-label': `Nombre del equipo ${i + 1}`, disabled: ro ? true : null,
        onchange: (e) => { const v = e.target.value.trim(); if (v) save(list.map((x) => (x.id === t.id ? { ...x, name: v } : x))); } }),
      h('select', { 'aria-label': 'Rama', disabled: ro ? true : null, onchange: (e) => save(list.map((x) => (x.id === t.id ? { ...x, branch: e.target.value } : x))) },
        options([['X', 'Mixto'], ['F', 'Femenil'], ['M', 'Varonil']], t.branch || 'X')),
      list.length > 1 && !ro ? h('button', { class: 'iconbtn', type: 'button', 'aria-label': `Quitar ${t.name}`, onclick: async () => {
        if (!(await confirmSheet({ title: `¿Quitar ${t.name}?`, text: i === 0 ? 'Sus jugadores y partidos pasarán al siguiente equipo de la lista.' : `Sus jugadores y partidos pasarán a ${list[0].name}.`, ok: 'Quitar', danger: true }))) return;
        save(list.filter((x) => x.id !== t.id)); } }, ic('trash-2', 16)) : null))) : null,
    ro ? null : h('div', { class: 'cluster' },
      list.length ? h('button', { class: 'btn', type: 'button', onclick: () => save([...list, { id: newTeamId(), name: `${g?.name || 'Equipo'} ${String.fromCharCode(65 + list.length)}`, branch: 'X' }]) }, ic('plus', 18), 'Agregar equipo')
        : h('button', { class: 'btn', type: 'button', onclick: () => save([{ id: newTeamId(), name: `${g?.name || 'Equipo'} A`, branch: 'X' }, { id: newTeamId(), name: `${g?.name || 'Equipo'} B`, branch: 'X' }]) }, ic('users', 18), 'Separar en equipos A y B')));
}
function supportSection() {
  const staff = state.data.staff.slice().sort((a, b) => a.name.localeCompare(b.name, 'es'));
  const caps = players().filter((p) => p.captain);
  return h('section', { class: 'stack' }, sectionTitle('Equipo de apoyo'),
    !teamReady() ? note('Para tener asistentes y capitanes, corre en Supabase el instalar.sql de esta versión.', 'warn') : null,
    h('p', { style: { margin: 0 } }, 'Ayudantes que te apoyan: a cada asistente le eliges su función (pasar lista y partidos, dar el entreno cuando no puedas, o suplente). Nunca ven notas privadas, evaluaciones, reportes ni tu laboratorio.'),
    h('h3', {}, 'Capitanes'),
    caps.length ? h('div', { class: 'rows' }, caps.map((p) => h('a', { class: 'row', href: `#/jugador/${p.id}` }, h('span', { class: 'row-main' }, h('strong', {}, p.name), h('span', { class: 'row-sub' }, 'Entra con su mismo código')), ic('chevron-right', 18))))
      : h('p', { class: 'row-sub', style: { margin: 0 } }, 'Ninguno todavía.'),
    h('div', { class: 'cluster' }, h('button', { class: 'btn', type: 'button', disabled: teamReady() ? null : true, onclick: captainsSheet }, ic('shield', 18), 'Elegir capitanes')),
    h('h3', {}, 'Asistentes adultos'),
    staff.length ? h('div', { class: 'rows' }, staff.map((st) => h('div', { class: 'row', style: { flexWrap: 'wrap' } },
      h('span', { class: 'row-main', style: { flex: '1 1 180px' } }, h('strong', {}, st.name),
        h('span', { class: 'row-sub' }, !st.active ? 'Sin acceso' : st.user_id ? `Activo desde el ${fmtDate(String(st.joined_at || st.created_at).slice(0, 10), { day: 'numeric', month: 'short' })}` : `Invitación pendiente: ${st.invite_code}`),
        h('span', { class: 'chip info', style: { marginTop: '4px', alignSelf: 'flex-start' } }, funcName(roleOf(st)))),
      h('span', { class: 'row-end', style: { marginLeft: 'auto' } },
        h('button', { class: 'btn sm primary', type: 'button', onclick: () => roleSheet(st) }, ic('settings', 16), 'Función'),
        st.active && !st.user_id ? h('button', { class: 'btn sm', type: 'button', onclick: () => inviteSheet(st) }, 'Invitación') : null,
        h('button', { class: 'btn sm', type: 'button', onclick: () => { patch('staff', st.id, { active: !st.active }); toast(st.active ? 'Acceso quitado' : 'Acceso devuelto'); } }, st.active ? 'Quitar acceso' : 'Devolver acceso'),
        h('button', { class: 'btn sm', type: 'button', title: 'Genera un código nuevo; el celular anterior pierde el acceso', onclick: async () => {
          if (!(await confirmSheet({ title: '¿Código nuevo?', text: `${st.name} tendrá que volver a entrar con el código nuevo.`, ok: 'Generar' }))) return;
          patch('staff', st.id, { invite_code: newJoinCode(), user_id: null, joined_at: null, active: true }); setTimeout(() => inviteSheet(state.data.staff.find((x) => x.id === st.id)), 50);
        } }, 'Código nuevo'),
        h('button', { class: 'iconbtn', type: 'button', 'aria-label': `Quitar a ${st.name}`, onclick: async () => { if (await confirmSheet({ title: `¿Quitar a ${st.name}?`, text: 'Pierde el acceso. Lo que capturó se queda.', ok: 'Quitar', danger: true })) remove('staff', st.id); } }, ic('trash-2', 16))))))
      : h('p', { class: 'row-sub', style: { margin: 0 } }, 'Ninguno todavía.'),
    h('div', { class: 'cluster' }, h('button', { class: 'btn', type: 'button', disabled: teamReady() ? null : true, onclick: newStaffSheet }, ic('user-plus', 18), 'Invitar asistente')));
}

// v3.13: categorías por edad (las de la liga o asociación donde juegas).
function categoriesSection() {
  const y = new Date().getFullYear();
  const list = catsOf(settings()).map((c) => ({ ...c }));
  const box = h('div', { class: 'stack' });
  const num = (v, on) => h('input', { type: 'number', min: 5, max: 80, inputmode: 'numeric', value: v ?? '', placeholder: '—', onchange: (e) => on(e.target.value === '' ? null : Number(e.target.value)) });
  const paint = () => box.replaceChildren(
    h('div', { class: 'rows' }, list.map((c, i) => h('div', { class: 'row cat-row' },
      h('input', { type: 'text', maxlength: 30, value: c.name, 'aria-label': 'Nombre de la categoría', oninput: (e) => { c.name = e.target.value; } }),
      h('label', { class: 'cat-age' }, h('span', {}, 'de'), num(c.min, (v) => { c.min = v; paint(); })),
      h('label', { class: 'cat-age' }, h('span', {}, 'a'), num(c.max, (v) => { c.max = v; paint(); })),
      h('span', { class: 'row-sub cat-born' }, bornText({ ...c, min: c.min ?? null, max: c.max ?? null }, y)),
      h('button', { type: 'button', class: 'iconbtn', 'aria-label': `Quitar ${c.name}`, onclick: () => { list.splice(i, 1); paint(); } }, ic('x', 16))))),
    h('div', { class: 'cluster' },
      list.length < 12 ? h('button', { type: 'button', class: 'btn sm', onclick: () => { list.push({ id: `c${Date.now().toString(36)}`, name: '', min: null, max: null }); paint(); } }, ic('plus', 16), 'Categoría') : null,
      h('button', { type: 'button', class: 'btn sm primary', onclick: () => {
        const clean = list.map((c) => ({ ...c, name: (c.name || '').trim() })).filter((c) => c.name);
        if (!clean.length) { toast('Deja al menos una categoría'); return; }
        saveSettings({ categories: clean }); toast('Categorías guardadas');
      } }, ic('check', 16), 'Guardar'),
      h('button', { type: 'button', class: 'btn sm ghost', onclick: () => { list.splice(0, list.length, ...DEFAULT_CATS.map((c) => ({ ...c }))); paint(); } }, 'Volver a las de CONADE')));
  paint();
  return h('section', { class: 'stack' }, sectionTitle('Categorías por edad'),
    h('p', { style: { margin: 0 } }, `Cuenta la edad que el jugador cumple en el año de la competencia (en ${y}: ${y} menos su año de nacimiento). Las de base son las de los Juegos Nacionales CONADE 2026; cámbialas a las de tu liga o asociación. Deja la edad vacía para «cualquier edad» (por ejemplo, Libre).`),
    box,
    h('details', {}, h('summary', {}, 'De dónde salen'), h('ul', { class: 'plain' }, CAT_SOURCES.map(([t, u]) => h('li', {}, h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, t))))));
}

function asistente() {
  return { title: 'Ajustes', el: h('div', { class: 'page' },
    h('section', { class: 'stack' }, sectionTitle('Pantalla'), themeField(), viewPrefField(), weightField(), fraseField()),
    offlineSection(), installCheckSection(),
    h('section', { class: 'stack' }, sectionTitle('Notificaciones'), pushSettings()),
    aboutSection(),
    h('section', { class: 'stack' }, sectionTitle('Cuenta'),
      h('p', { style: { margin: 0 } }, `Tu función: ${funcName(roleOf(myStaff()))}. `, `Entraste como asistente${state.email ? ` (${state.email})` : ''} de ${group()?.name || 'tu equipo'}. Lo que puedes hacer lo elige tu entrenador; nunca ves datos privados de los jugadores.`),
      h('div', { class: 'cluster' }, h('button', { class: 'btn', type: 'button', onclick: () => signOut() }, ic('log-out', 18), 'Cerrar sesión'),
        h('a', { class: 'btn ghost', href: '#/ayuda' }, ic('circle-help', 18), 'Ayuda')))) };
}

function coach() {
  const g = group(), st = settings();
  const name = h('input', { type: 'text', maxlength: 60, value: g?.name || '', onchange: (e) => { if (g && e.target.value.trim()) { patch('groups', g.id, { name: e.target.value.trim() }); toast('Guardado'); } } });
  const days = h('div', { class: 'daypick', role: 'group', 'aria-label': 'Días de entrenamiento' }, [1, 2, 3, 4, 5, 6, 0].map((d) =>
    h('label', {}, h('input', { type: 'checkbox', checked: (st.days || []).includes(d) ? true : null, 'aria-label': DAYS_LONG[d],
      onchange: () => { saveSettings({ days: [...days.querySelectorAll('input')].map((i, k) => (i.checked ? [1, 2, 3, 4, 5, 6, 0][k] : null)).filter((x) => x !== null) }); toast('Días guardados'); } }), h('span', {}, DAYS[d]))));
  const start = h('input', { type: 'time', value: st.start, onchange: (e) => { if (e.target.value) { saveSettings({ start: e.target.value }); toast('Guardado'); } } });
  const mins = h('input', { type: 'number', min: 20, max: 240, step: 5, inputmode: 'numeric', value: st.minutes, onchange: (e) => { saveSettings({ minutes: Math.min(240, Math.max(20, Number(e.target.value) || 90)) }); toast('Guardado'); } });
  const late = h('input', { type: 'number', min: 0, max: 10, inputmode: 'numeric', value: st.late_per_absence, onchange: (e) => { saveSettings({ late_per_absence: Math.min(10, Math.max(0, Number(e.target.value) || 0)) }); toast('Guardado'); } });
  const season = h('input', { type: 'text', maxlength: 40, value: st.season || '', placeholder: 'Por ejemplo: Ago 2026 a Ene 2027', onchange: (e) => { saveSettings({ season: e.target.value.trim() }); toast('Guardado'); } });
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { importBackup(await f.text()); toast('Respaldo restaurado'); } catch (err) { toast(err.message || 'No se pudo restaurar'); }
    e.target.value = ''; } });

  const el = h('div', { class: 'page' },
    // v3.23.1: el entrenador también activa las notificaciones en su celular (antes solo jugadores y ayudantes)
    h('section', { class: 'stack' }, sectionTitle('Notificaciones en este celular'), pushSettings()),
    groupsSection(),
    h('section', { class: 'stack' }, sectionTitle('Tu equipo'),
      field('Nombre del equipo', name), field('Temporada', season, 'Aparece en reportes y en tu ayuda memoria. Es opcional.')),
    h('section', { class: 'stack' }, sectionTitle('Entrenamientos'),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Días de entrenamiento'), days),
      h('div', { class: 'grid' }, field('Hora de inicio', start), field('Duración (min)', mins)),
      field('Retardos que cuentan como 1 falta', late, 'Pon 0 para que los retardos nunca se conviertan en faltas. Las faltas justificadas no restan.'),
      field('Lista con QR: tolerancia (minutos)', h('input', { type: 'number', min: 0, max: 60, inputmode: 'numeric', value: st.checkin_late ?? 10, onchange: (e) => { saveSettings({ checkin_late: Math.min(60, Math.max(0, Math.round(Number(e.target.value)) || 0)) }); toast('Guardado'); } }),
        'Quien escanea el QR después de la hora de inicio más estos minutos queda con retardo.'),
      field('¿Quién puede abrir la lista con QR?', h('select', { onchange: async (e) => {
        const v = e.target.value, prev = settings().qr_helpers || 'no';
        // Para los ayudantes hace falta el SQL de la 3.8: se revisa antes de guardar.
        if (v !== 'no' && state.mode === 'cloud') {
          try {
            const c = await client();
            const { error } = await c.rpc('can_open_qr', { p_session: '00000000-0000-0000-0000-000000000000' });
            if (error) throw error;
          } catch (err) {
            e.target.value = prev;
            toast(isNetworkError(err) ? 'Sin internet. Conéctate y vuelve a intentarlo.' : 'Primero corre en Supabase el bloque «v3.8» de sql/instalar.sql.');
            return;
          }
        }
        saveSettings({ qr_helpers: v }); toast('Guardado');
      } },
        options([['no', 'Solo yo'], ['asistente', 'Yo y mis asistentes adultos'], ['todos', 'Yo, mis asistentes y los capitanes']], st.qr_helpers || 'no')),
        'Un capitán es alumno: con el QR en su celular podría pasarle el código a alguien que no llegó. Necesita el SQL de la versión 3.8.'),
      // v3.9: recordatorios automáticos (los manda la función «recordatorios» de Supabase cada 15 minutos).
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.reminders !== false ? true : null, onchange: (e) => { saveSettings({ reminders: e.target.checked }); toast(e.target.checked ? 'Recordatorios activados' : 'Recordatorios apagados'); } }),
        h('span', {}, 'Recordatorio automático al celular de tus jugadores: antes de cada entreno publicado y de cada partido (si el partido no tiene hora, a las 8:00 de ese día).')),
      field('Recordatorio del entreno y del partido', h('select', { onchange: (e) => { saveSettings({ reminder_hours: Number(e.target.value) }); toast('Guardado'); } },
        options([['1', '1 hora antes'], ['2', '2 horas antes'], ['3', '3 horas antes'], ['4', '4 horas antes']], String(st.reminder_hours || 2))),
        'Solo llega a quien activó las notificaciones (en iPhone, con la app instalada). Necesita la función «recordatorios» en Supabase: ver LEEME.'),
      // v3.21: avisos automáticos nuevos (misma función «recordatorios»)
      ...[['reminders_gym', 'Recordatorio de gym a cada jugador con rutina, en sus días de gym a las 4 pm (si ese día aún no registra su sesión).'],
        ['reminders_faltas', 'Aviso amable al jugador que faltó sin justificar a los 2 últimos entrenos: «¡Te extrañamos!» y cuándo es el próximo.'],
        ['reminders_resumen', 'Resumen del lunes para ti (8 am): entrenos y asistencia de la semana pasada, y lo que viene esta semana.'],
        ['reminders_retos', 'Reto de la semana (v3.48): el lunes a las 9 am, aviso a tus jugadores de que hay reto nuevo.'],
        ['reminders_mes', 'Revisión del mes de Remate Fit (v3.48): el día 1 a las 8 am, aviso a los adultos con Remate Fit (y a ti) para pesarse y leer su báscula.']].map(([k, txt]) =>
        h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st[k] !== false ? true : null, onchange: (e) => { saveSettings({ [k]: e.target.checked }); toast(e.target.checked ? 'Activado' : 'Apagado'); } }), h('span', {}, txt))),
      h('button', { type: 'button', class: 'btn ghost', style: { alignSelf: 'flex-start' }, onclick: () => statusSheet() }, ic('list-checks', 18), 'Estado de las notificaciones'),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.warmup_prev !== false ? true : null, onchange: (e) => { saveSettings({ warmup_prev: e.target.checked }); toast(e.target.checked ? 'Calentamiento preventivo activado' : 'Calentamiento preventivo desactivado'); } }),
        h('span', {}, 'Empezar cada entrenamiento con el calentamiento preventivo (tobillo, rodilla y hombro). Se turnan las versiones A, B y C por semana.')),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.gym_players !== false ? true : null, onchange: (e) => { saveSettings({ gym_players: e.target.checked }); toast(e.target.checked ? 'Tus jugadores ya ven Gym' : 'Gym oculto para tus jugadores'); } }),
        h('span', {}, 'Mostrar Gym a mis jugadores: rutinas de pesas según su objetivo, registro de cargas y consejos para llegar bien al entreno.')),
      // v3.48: reglas de mi liga (cambios por set en los partidos y aviso en Teoría y Reglamento)
      field('Reglas de mi liga', h('select', { onchange: (e) => { saveSettings({ rules: e.target.value }); toast(e.target.value === 'anteriores' ? 'Reglas anteriores: 6 cambios por set' : 'Reglas FIVB 2026: 8 cambios por set'); } },
        options(Object.entries(RULESETS).map(([k, r]) => [k, `${r.name} · ${r.subs} cambios`]), st.rules || 'fivb2026')),
        'Cambia el límite de cambios en la captura de partidos y el aviso de Teoría. Pregunta a tu liga cuál usa antes de cada torneo.'),
      field('Pruebas físicas cada (semanas)', h('input', { type: 'number', min: 4, max: 26, inputmode: 'numeric', value: st.tests_every || 10, onchange: (e) => { saveSettings({ tests_every: Math.min(26, Math.max(4, Number(e.target.value) || 10)) }); toast('Guardado'); } }), 'Cada cuánto te recuerdo en Hoy medir salto, velocidad de 10 m y plancha. 8 a 13 semanas son 2 a 3 meses.')),
    teamsSection(),
    categoriesSection(),
    supportSection(),
    h('section', { class: 'stack' }, sectionTitle('Pantalla'), themeField(), viewPrefField(), weightField(), fraseField()),
    offlineSection(), installCheckSection(),
    h('section', { class: 'stack' }, sectionTitle('Tus datos'),
      state.mode === 'cloud' ? h('p', { style: { margin: 0 } }, pendingCount() ? `${plural(pendingCount(), 'cambio espera', 'cambios esperan')} conexión para enviarse.` : state.online ? 'Todo está guardado en la nube.' : 'Sin internet: los cambios se guardan en este celular y se envían al volver la conexión.') : note('Modo demo: los datos son de ejemplo y viven solo en este navegador. Para usar Remate con tus jugadores, conéctalo a Supabase (el LEEME explica cómo).', 'warn'),
      h('div', { class: 'cluster' },
        h('button', { class: 'btn', type: 'button', onclick: () => { download(`remate-asistencia-${new Date().toISOString().slice(0, 10)}.csv`, attendanceCsv(), 'text/csv;charset=utf-8'); toast('Asistencia descargada'); } }, ic('download', 18), 'Descargar asistencia (Excel)'),
        h('button', { class: 'btn', type: 'button', onclick: () => { download(`remate-respaldo-${new Date().toISOString().slice(0, 10)}.json`, exportBackup()); toast('Respaldo descargado'); } }, ic('download', 18), 'Descargar respaldo'),
        state.mode === 'cloud' ? h('button', { class: 'btn', type: 'button', onclick: async () => { toast((await refresh()) ? 'Datos actualizados' : 'No se pudo actualizar'); } }, ic('refresh-cw', 18), 'Actualizar ahora') : null,
        state.mode === 'demo' ? [h('button', { class: 'btn', type: 'button', onclick: () => file.click() }, ic('upload', 18), 'Restaurar respaldo'), file,
          h('button', { class: 'btn danger', type: 'button', onclick: async () => { if (await confirmSheet({ title: '¿Reiniciar el demo?', text: 'Vuelven los datos de ejemplo y se pierde lo que hayas cambiado.', ok: 'Reiniciar', danger: true })) { restartDemo(); toast('Demo reiniciado'); } } }, ic('refresh-cw', 18), 'Reiniciar demo')] : null)),
    h('section', { class: 'stack' }, sectionTitle('Privacidad con menores de edad'),
      h('p', { style: { margin: 0 } }, 'Remate guarda solo lo necesario: nombre o apodo, rama, posición, mano de ataque, estatura, número de playera, evaluaciones, asistencia y tus notas. No pide teléfono, domicilio, fotos ni apellidos completos.'),
      h('ul', { class: 'plain' },
        h('li', {}, 'Antes de dar de alta a un menor de edad, pide autorización por escrito a su madre, padre o tutor y marca la casilla en su ficha.'),
        h('li', {}, 'Cada jugador solo ve lo suyo: su tarjeta, su asistencia y los entrenamientos que publiques. Tus notas privadas nunca se muestran.'),
        h('li', {}, 'Si cambia de celular o se comparte su código, genera uno nuevo en su ficha: el celular anterior pierde el acceso.'),
        h('li', {}, 'Puedes eliminar a un jugador en cualquier momento; se borra todo su historial.'))),
    aboutSection(),
    h('section', { class: 'stack' }, sectionTitle('Cuenta'),
      state.mode === 'demo' ? h('p', { style: { margin: 0 } }, 'Estás en modo demo, sin cuenta.') : h('p', { style: { margin: 0 } }, `Entraste como ${state.email || 'entrenador'}.`),
      h('div', { class: 'cluster' }, h('button', { class: 'btn', type: 'button', onclick: () => signOut() }, ic('log-out', 18), state.mode === 'demo' ? 'Salir del demo' : 'Cerrar sesión'),
        h('a', { class: 'btn ghost', href: '#/ayuda' }, ic('circle-help', 18), 'Ayuda y fuentes'))));
  return { title: 'Ajustes', back: null, el };
}

function jugador(ctx) {
  const me = ctx.me;
  if (ctx.self) return { title: 'Ajustes', el: h('div', { class: 'page' },
    h('section', { class: 'stack' }, sectionTitle('Pantalla'), themeField(), viewPrefField(), weightField(), fraseField()),
    offlineSection(), installCheckSection(),
    h('section', { class: 'stack' }, sectionTitle('Tu perfil de jugador'),
      h('p', { style: { margin: 0 } }, `Estás usando Remate con tu ficha de jugador (${me.name}). Lo que registres aquí (En casa, retos, convocatorias y Teoría) cuenta como de ese jugador.`),
      h('div', { class: 'cluster' }, h('button', { class: 'btn', type: 'button', onclick: () => import('./sheets-player.js').then((m) => m.playerFormSheet(me, { self: true })) }, ic('pencil', 18), 'Editar mis datos'),
        h('button', { class: 'btn primary', type: 'button', onclick: () => import('./mas.js').then((m) => m.leaveSelf('#/ajustes')) }, ic('undo-2', 18), 'Volver a entrenador'))),
    aboutSection()) };
  return { title: 'Ajustes', el: h('div', { class: 'page' },
    h('section', { class: 'stack' }, sectionTitle('Pantalla'), themeField(), viewPrefField(), weightField(), fraseField()),
    offlineSection(), installCheckSection(),
    ctx.readonly ? null : h('section', { class: 'stack' }, sectionTitle('Notificaciones'), pushSettings()),
    h('section', { class: 'stack' }, sectionTitle('Tu información'),
      h('p', { style: { margin: 0 } }, `Tu entrenador guarda tu nombre o apodo${me ? ` (${me.name})` : ''}, tu posición, tus evaluaciones y tu asistencia. No guarda teléfono, domicilio ni fotos. Solo tú y tu entrenador ven tu avance. Si quieres que se corrija o se borre algo, pídeselo a tu entrenador.`)),
    aboutSection(),
    ctx.readonly ? note('Vista previa: aquí no se cierra la sesión del jugador.', 'warn') : h('section', { class: 'stack' }, sectionTitle('Este celular'),
      h('p', { style: { margin: 0 } }, 'Si sales, vas a necesitar tu código otra vez para volver a entrar.'),
      h('div', { class: 'cluster' }, h('button', { class: 'btn', type: 'button', onclick: async () => { if (await confirmSheet({ title: '¿Salir de Remate en este celular?', text: 'Para volver a entrar necesitarás tu código.', ok: 'Salir', danger: true })) signOut(); } }, ic('log-out', 18), 'Salir'),
        h('a', { class: 'btn ghost', href: '#/ayuda' }, ic('circle-help', 18), 'Ayuda')))) };
}


// ---------- Usar sin internet (v3.23) ----------
async function swAsk(type) {
  const reg = await navigator.serviceWorker?.getRegistration?.().catch(() => null);
  const sw = reg?.active; if (!sw) return null;
  return new Promise((res) => { const ch = new MessageChannel(); const t = setTimeout(() => res(null), type === 'precache' ? 60000 : 8000); ch.port1.onmessage = (e) => { clearTimeout(t); res(e.data); }; sw.postMessage({ type }, [ch.port2]); });
}
const ago = (iso) => { if (!iso) return 'nunca'; const m = Math.round((Date.now() - Date.parse(iso)) / 60000); return m < 1 ? 'hace un momento' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };
export function offlineSection() {
  const box = h('div', { class: 'stack' });
  const paint = async (st = null) => {
    st ??= await swAsk('status');
    const pend = pendingCount();
    const appOk = st && st.ok >= st.total;
    box.replaceChildren(
      h('div', { class: 'rows' },
        h('div', { class: 'row' }, h('span', { class: `chip ${appOk ? 'ok' : st ? 'warn' : 'bad'}` }, appOk ? '✓' : st ? '…' : '✗'),
          h('span', { class: 'row-main' }, h('strong', {}, appOk ? 'La app completa está en este celular' : st ? `La app está a medias: ${st.ok} de ${st.total} archivos` : 'Este navegador no guardó la app'),
            h('span', { class: 'row-sub' }, appOk ? 'Todas las pantallas abren sin internet.' : st ? 'Toca «Descargar todo» con internet.' : 'Abre Remate con internet (en iPhone, instalada en la pantalla de inicio).'))),
        h('div', { class: 'row' }, h('span', { class: `chip ${state.mode !== 'cloud' || state.syncedAt ? 'ok' : 'warn'}` }, state.mode !== 'cloud' || state.syncedAt ? '✓' : '…'),
          h('span', { class: 'row-main' }, h('strong', {}, state.mode !== 'cloud' ? 'Modo demo: todo vive en este celular' : `Datos al día ${ago(state.syncedAt)}`),
            h('span', { class: 'row-sub' }, state.mode !== 'cloud' ? 'No se sube nada a la nube.' : 'Sin internet ves lo último que bajó y puedes pasar lista, capturar partidos y registrar; se sube solo al volver la señal.'))),
        h('div', { class: 'row' }, h('span', { class: `chip ${pend ? 'warn' : 'ok'}` }, pend ? String(pend) : '✓'),
          h('span', { class: 'row-main' }, h('strong', {}, pend ? `${pend} ${pend === 1 ? 'cambio' : 'cambios'} por subir` : 'Nada pendiente por subir'),
            h('span', { class: 'row-sub' }, !state.online ? 'Ahora estás sin internet.' : pend ? 'Se suben solos; si quieres, súbelos ya.' : 'Todo lo que hiciste ya está en la nube.')))),
      h('div', { class: 'cluster' },
        pend && state.online ? h('button', { class: 'btn sm primary', type: 'button', onclick: async (e) => { e.currentTarget.disabled = true; await flush(); toast(pendingCount() ? 'Algunos cambios no se pudieron subir' : 'Todo subido'); paint(); } }, ic('upload', 16), 'Subir ahora') : null,
        h('button', { class: 'btn sm', type: 'button', onclick: async (e) => { if (!navigator.onLine) { toast('Necesitas internet para descargar'); return; } e.currentTarget.disabled = true; toast('Descargando la app…'); const r = await swAsk('precache'); toast(r ? (r.ok >= r.total ? 'Listo: la app completa está guardada' : `Se guardaron ${r.ok} de ${r.total}`) : 'No se pudo: abre la app con internet'); paint(r); } }, ic('download', 16), 'Descargar todo')),
      h('p', { class: 'row-sub', style: { margin: 0 } }, 'Sin internet no funcionan: entrar por primera vez, videos de técnica, notificaciones, el lector de carteles ni el calendario del celular.'));
  };
  box.append(h('p', { class: 'row-sub', style: { margin: 0 } }, 'Revisando…'));
  paint();
  return h('section', { class: 'stack' }, sectionTitle('Usar sin internet'), box);
}
