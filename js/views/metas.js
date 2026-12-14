// v3.42 «Metas por jugador». El entrenador le pone metas a cada jugador desde su ficha:
//  · De fundamento: llegar a una fase en una habilidad (se cumple sola con las evaluaciones).
//  · De asistencia: llegar a cierto % en un mes (se calcula sola con la lista).
//  · Libre: texto; el entrenador la marca como cumplida.
// Se guardan en los ajustes del grupo (groups.settings.goals); sin SQL. El jugador ve solo las suyas en su Inicio.
import { h, ic, toast, openSheet, confirmSheet, uid, todayStr, fmtDate } from '../util.js';
import { state, settings, saveSettings } from '../store.js';
import { currentRatings, attendanceFor } from '../calc.js';
import { SKILLS, SKILL_BY_ID, PHASES } from '../content/skills.js';
import { field, options, note, sectionTitle } from './ui.js';

const ym = (d = todayStr()) => d.slice(0, 7);
export const monthBounds = (m) => { const [y, mo] = m.split('-').map(Number); const last = new Date(Date.UTC(y, mo, 0)).getUTCDate(); return [`${m}-01`, `${m}-${String(last).padStart(2, '0')}`]; };
export const monthName = (m) => fmtDate(`${m}-15`, { month: 'long', year: 'numeric' });
const TRAINABLE = SKILLS.filter((s) => !s.noRate);

export const goalsOf = (pid) => (Array.isArray(settings().goals?.[pid]) ? settings().goals[pid] : []);
function saveGoals(pid, list) { saveSettings({ goals: { ...(settings().goals || {}), [pid]: list } }); }

// Avance de una meta: { pct 0–100, done, text }.
export function progressOf(g, pid) {
  if (g.kind === 'skill') {
    const cur = Number(currentRatings(pid, state.data.ratings)[g.skill]) || 0, need = Number(g.phase) || 1;
    return { pct: Math.min(100, Math.round((cur / need) * 100)), done: cur >= need, text: cur >= need ? `Ya está en fase ${cur}` : cur ? `Va en fase ${cur} de ${need}` : 'Sin evaluar todavía' };
  }
  if (g.kind === 'asist') {
    const [a, b] = monthBounds(g.month || ym());
    const ss = state.data.sessions.filter((s) => s.session_date >= a && s.session_date <= b);
    const att = attendanceFor(pid, ss, state.data.attendance, settings());
    const over = todayStr() > b, need = Number(g.pct) || 90;
    if (att.pct == null) return { pct: 0, done: false, text: over ? 'No hubo entrenos con lista ese mes' : 'Todavía sin entrenos con lista este mes' };
    return { pct: Math.min(100, Math.round((att.pct / need) * 100)), done: over && att.pct >= need, text: `${over ? 'Terminó' : 'Va'} en ${att.pct}% (meta ${need}%)` };
  }
  return { pct: g.done_at ? 100 : 0, done: !!g.done_at, text: g.done_at ? `Cumplida el ${fmtDate(g.done_at, { day: 'numeric', month: 'short' })}` : 'En progreso' };
}
export const goalTitle = (g) => (g.kind === 'skill' ? `${SKILL_BY_ID[g.skill]?.name || g.skill}: llegar a fase ${g.phase} (${PHASES[g.phase - 1]?.name.toLowerCase() || ''})`
  : g.kind === 'asist' ? `Asistencia de ${monthName(g.month)}: ${g.pct}% o más` : g.text);
// Metas cumplidas en un rango de fechas (para el reporte del mes). Las de fundamento cuentan cuando la evaluación que la cumple cae en el rango.
export function goalsDoneIn(pid, a, b) {
  return goalsOf(pid).filter((g) => {
    if (g.kind === 'libre') return g.done_at && g.done_at >= a && g.done_at <= b;
    if (g.kind === 'asist') return g.month === a.slice(0, 7) && progressOf(g, pid).done;
    const before = Number(currentRatings(pid, state.data.ratings.filter((r) => String(r.rated_at) < a))[g.skill]) || 0;
    const after = Number(currentRatings(pid, state.data.ratings.filter((r) => String(r.rated_at) <= b))[g.skill]) || 0;
    return before < g.phase && after >= g.phase;
  });
}

export function goalSheet(p, g = null) {
  const kind = h('select', { 'aria-label': 'Tipo de meta' }, options([['skill', 'De un fundamento (se cumple con la evaluación)'], ['asist', 'De asistencia del mes'], ['libre', 'Libre (tú la marcas)']], g?.kind || 'skill'));
  const cur = currentRatings(p.id, state.data.ratings);
  const skill = h('select', {}, options(TRAINABLE.map((s) => [s.id, `${s.name}${cur[s.id] ? ` (va en fase ${cur[s.id]})` : ''}`]), g?.skill || TRAINABLE[0]?.id));
  const phase = h('select', {}, options(PHASES.map((x, i) => [String(i + 1), `Fase ${i + 1}: ${x.name}`]), String(g?.phase || 2)));
  const month = h('input', { type: 'month', value: g?.month || ym() });
  const pct = h('input', { type: 'number', min: 50, max: 100, step: 5, inputmode: 'numeric', value: g?.pct || 90 });
  const text = h('input', { type: 'text', maxlength: 120, value: g?.text || '', placeholder: 'Por ejemplo: meter 8 de 10 saques en el entreno' });
  const due = h('input', { type: 'date', value: g?.due || '' });
  const boxes = { skill: h('div', { class: 'stack' }, field('Fundamento', skill), field('Fase a la que debe llegar', phase)),
    asist: h('div', { class: 'stack' }, field('Mes', month), field('Asistencia mínima (%)', pct)),
    libre: h('div', { class: 'stack' }, field('Meta', text)) };
  const show = () => Object.entries(boxes).forEach(([k, el]) => { el.hidden = kind.value !== k; });
  kind.addEventListener('change', show); show();
  openSheet({
    title: g ? 'Editar meta' : `Nueva meta para ${p.name.split(' ')[0]}`,
    body: h('div', { class: 'stack' }, field('Tipo', kind), ...Object.values(boxes), field('Fecha límite (opcional)', due),
      note('El jugador ve sus metas en su Inicio. No pongas nada privado: para eso están tus notas.')),
    actions: [{ label: 'Cancelar' }, { label: 'Guardar meta', kind: 'primary', onClick: () => {
      const k = kind.value;
      if (k === 'libre' && !text.value.trim()) { toast('Escribe la meta'); return false; }
      const row = { id: g?.id || uid(), kind: k, created: g?.created || todayStr(), due: due.value || null, done_at: g?.done_at || null,
        ...(k === 'skill' ? { skill: skill.value, phase: Number(phase.value) } : k === 'asist' ? { month: month.value || ym(), pct: Math.min(100, Math.max(50, Number(pct.value) || 90)) } : { text: text.value.trim() }) };
      const list = goalsOf(p.id); saveGoals(p.id, g ? list.map((x) => (x.id === g.id ? row : x)) : [...list, row]);
      toast('Meta guardada'); return true;
    } }],
  });
}

function goalRow(p, g, coach) {
  const pr = progressOf(g, p.id), late = !pr.done && g.due && g.due < todayStr();
  return h('div', { class: `goal-card ${pr.done ? 'done' : ''}` },
    h('div', { class: 'split' }, h('strong', {}, goalTitle(g)), pr.done ? h('span', { class: 'chip ok' }, ic('check', 14), 'Cumplida') : late ? h('span', { class: 'chip warn' }, 'Venció') : null),
    h('div', { class: 'goal-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pr.pct), 'aria-label': goalTitle(g) }, h('span', { style: { width: `${pr.pct}%` } })),
    h('span', { class: 'row-sub' }, [pr.text, g.due ? `fecha límite: ${fmtDate(g.due, { day: 'numeric', month: 'short' })}` : null].filter(Boolean).join(' · ')),
    coach ? h('div', { class: 'cluster' },
      g.kind === 'libre' ? h('button', { class: 'btn sm', type: 'button', onclick: () => { saveGoals(p.id, goalsOf(p.id).map((x) => (x.id === g.id ? { ...x, done_at: x.done_at ? null : todayStr() } : x))); toast(g.done_at ? 'Meta reabierta' : '¡Meta cumplida!'); } },
        ic(g.done_at ? 'rotate-ccw' : 'check', 14), g.done_at ? 'Reabrir' : 'Marcar cumplida') : null,
      h('button', { class: 'btn sm ghost', type: 'button', onclick: () => goalSheet(p, g) }, ic('pencil', 14), 'Editar'),
      h('button', { class: 'btn sm ghost', type: 'button', 'aria-label': 'Borrar meta', onclick: async () => {
        if (!(await confirmSheet({ title: 'Borrar meta', text: goalTitle(g), ok: 'Borrar', danger: true }))) return;
        saveGoals(p.id, goalsOf(p.id).filter((x) => x.id !== g.id)); toast('Meta borrada');
      } }, ic('trash-2', 14))) : null);
}
// Sección para la ficha (coach) o el Inicio (jugador).
export function goalsSection(p, { coach = false } = {}) {
  const list = goalsOf(p.id);
  const active = list.filter((g) => !progressOf(g, p.id).done), done = list.filter((g) => progressOf(g, p.id).done);
  if (!coach && !list.length) return null;
  return h('section', { class: 'stack' },
    sectionTitle(coach ? 'Metas' : 'Mis metas', coach ? h('button', { class: 'btn sm', type: 'button', onclick: () => goalSheet(p) }, ic('plus', 14), 'Meta') : h('span', { class: 'chip' }, `${done.length} de ${list.length}`)),
    !list.length ? h('p', { class: 'row-sub', style: { margin: 0 } }, 'Sin metas. Ponle 1 o 2 metas cortas: un fundamento, su asistencia del mes o algo concreto del entreno.') : null,
    ...active.map((g) => goalRow(p, g, coach)), ...done.slice(-4).map((g) => goalRow(p, g, coach)));
}
