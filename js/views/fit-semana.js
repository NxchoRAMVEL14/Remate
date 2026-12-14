// v3.43 «Fit»: tu semana en Remate Fit.
//  · Calentamiento de pierna: en los días con 2 o más ejercicios de pierna, o con saltos.
//  · Carga total de la semana: la carga de siempre (esfuerzo × minutos de entrenos y gym del equipo, v3.9) MÁS tu gym de Remate Fit.
//  · Saltos de la semana (estimado): ejercicios de remate y bloqueo de tus entrenos, partidos y ejercicios de salto del gym.
// Son estimados para darte una idea y platicarlo con tu entrenador; no son una medición ni predicen lesiones.
import { h, fmtDate, todayStr, addDays } from '../util.js';
import { state } from '../store.js';
import { weekStart } from '../lab-calc.js';
import { FIT_BY_ID } from '../content/fit.js';
import { LEG_WARMUP } from '../content/gym.js';
import { getExercise } from '../content/exercises.js';
import { weeklyLoads, loadFlag, loadChart, fmtLoad } from './carga.js';
import { splitOf, groupOf } from './grupos.js';
import { note } from './ui.js';

// ---------- Calentamiento de pierna ----------
const LEG = new Set(['rodilla', 'cadera', 'gluteo', 'unipodal', 'isquios', 'pantorrilla', 'aductor', 'salto', 'lateral', 'aterrizaje']);   // patrones de pierna (content/gym.js)
const isJump = (ex) => !!ex && (ex.unit === 'saltos' || ex.pat === 'salto' || ex.pat === 'aterrizaje' || ex.pat === 'lateral');
export function isLegDay(day) {
  const exs = (day?.items || []).map((rx) => FIT_BY_ID[rx.ex]).filter(Boolean);
  return exs.some(isJump) || exs.filter((e) => LEG.has(e.pat)).length >= 2;
}
export const legWarmupBox = () => h('details', { class: 'gx-sub' }, h('summary', {}, h('strong', {}, 'Calentamiento de pierna, 10 min')),
  h('ol', { class: 'plain' }, LEG_WARMUP.map((x) => h('li', {}, x))),
  h('p', { class: 'row-sub', style: { margin: 0 } }, 'Hoy toca pierna o saltos: este calentamiento prepara tobillo, rodilla y cadera antes de cargar.'));

// ---------- Carga total (con tu gym de Remate Fit) ----------
const inWeek = (d, ws) => d >= ws && d <= addDays(ws, 6);
export const fitWeeklyLoads = (pid, n = 6) => weeklyLoads(pid, n, { fit: true });   // la misma cuenta que «Tu carga» del Inicio

// ---------- Saltos (estimado) ----------
const PER_MIN = { ataque: 1.5, juego: 0.5 };   // saltos por minuto en ejercicios de remate/bloqueo y en juego
const PER_MATCH = 60;                           // saltos aproximados por partido jugado
export function weeklyJumps(me, n = 6) {
  const ws0 = weekStart(todayStr());
  const rows = Array.from({ length: n }, (_, i) => ({ ws: addDays(ws0, -7 * (n - 1 - i)), cancha: 0, partidos: 0, gym: 0 }));
  const att = new Map(state.data.attendance.filter((a) => a.player_id === me.id).map((a) => [a.session_id, a.status]));
  for (const s of state.data.sessions || []) {
    if (s.status !== 'hecha' || !['presente', 'retardo'].includes(att.get(s.id))) continue;
    const w = rows.find((x) => inWeek(s.session_date, x.ws)); if (!w) continue;
    const sp = splitOf(s), g = sp ? groupOf(me, sp) : null;
    for (const b of s.plan || []) {
      if (!b?.ex || (b.g && g && b.g !== g)) continue;
      const ex = getExercise(b.ex); if (!ex) continue;
      const min = Number(b.min) || 0;
      if (ex.skills?.includes('remate') || ex.skills?.includes('bloqueo')) w.cancha += min * PER_MIN.ataque;
      else if (ex.kind === 'juego') w.cancha += min * PER_MIN.juego;
    }
  }
  for (const m of state.data.matches || []) {
    if (m.status !== 'terminado') continue;
    const played = (m.lineups || []).some((l) => (l?.slots || []).includes(me.id) || l?.libero === me.id);
    if (!played) continue;
    const w = rows.find((x) => inWeek(m.match_date, x.ws)); if (w) w.partidos += PER_MATCH;
  }
  for (const l of state.data.fitLogs || []) {
    if (l.player_id !== me.id || l.kind !== 'gym') continue;
    const w = rows.find((x) => inWeek(l.day, x.ws)); if (!w) continue;
    for (const e of l.data?.sets || []) { const ex = FIT_BY_ID[e.ex]; if (!isJump(ex)) continue; w.gym += (e.s || []).reduce((a, [, reps]) => a + (Number(reps) || 0) * (ex.side ? 2 : 1), 0); }
  }
  rows.forEach((w) => { w.cancha = Math.round(w.cancha); w.total = w.cancha + w.partidos + w.gym; });
  return rows;
}
function jumpChart(rows) {
  const max = Math.max(1, ...rows.map((w) => w.total)), W = 320, H = 120, bw = W / rows.length;
  const parts = [['cancha', 'jp-c'], ['partidos', 'jp-p'], ['gym', 'jp-g']];
  const bars = rows.map((w, i) => {
    let y = H - 18; const x = i * bw + 6;
    const rects = parts.map(([k, cls]) => { const hh = (w[k] / max) * (H - 30); y -= hh; return hh ? `<rect x="${x}" y="${y}" width="${bw - 12}" height="${hh}" rx="3" class="${cls}${i === rows.length - 1 ? ' cur' : ''}"/>` : ''; }).join('');
    return `${rects}${w.total ? `<text x="${x + (bw - 12) / 2}" y="${y - 3}" text-anchor="middle" class="ld-t">${w.total}</text>` : ''}<text x="${x + (bw - 12) / 2}" y="${H - 4}" text-anchor="middle" class="ld-t">${fmtDate(w.ws, { day: 'numeric', month: 'short' })}</text>`;
  }).join('');
  return h('figure', { class: 'ld-fig', style: { margin: 0 } },
    h('div', { html: `<svg viewBox="0 0 ${W} ${H}" class="ld-svg" role="img" aria-label="Saltos estimados de las últimas ${rows.length} semanas">${bars}</svg>` }),
    h('figcaption', { class: 'row-sub' }, h('span', { class: 'ld-key jc' }), ' Entrenos  ', h('span', { class: 'ld-key jp' }), ' Partidos  ', h('span', { class: 'ld-key jg' }), ' Gym'));
}

export function weekCard(me) {
  const L = fitWeeklyLoads(me.id, 6), f = loadFlag(L), J = weeklyJumps(me, 6);
  const jCur = J[J.length - 1], jPrev = J.slice(-5, -1).filter((w) => w.total > 0);
  const jAvg = jPrev.length >= 2 ? jPrev.reduce((a, w) => a + w.total, 0) / jPrev.length : null;
  const jRatio = jAvg ? jCur.total / jAvg : null;
  if (!L.some((w) => w.total) && !J.some((w) => w.total)) return null;
  return h('section', { class: 'panel stack' },
    h('h3', { style: { margin: 0 } }, 'Tu semana: carga y saltos'),
    h('h4', { style: { margin: 0 } }, `Carga total: ${fmtLoad(f.cur.total)}`),
    loadChart(L),
    f.spike ? note(`Esta semana llevas ${Math.round((f.ratio - 1) * 100)}% más carga que tu promedio de las 4 anteriores. Considera una sesión más ligera o un día de descanso, y platícalo con tu entrenador.`, 'warn')
      : f.avg ? h('p', { class: 'row-sub', style: { margin: 0 } }, `Tu promedio de las 4 semanas anteriores: ${fmtLoad(f.avg)}.`) : h('p', { class: 'row-sub', style: { margin: 0 } }, 'Con 3 semanas más de datos te digo si tu carga subió de golpe.'),
    h('p', { class: 'row-sub', style: { margin: 0 } }, 'Carga = esfuerzo (0 a 10) × minutos. Entrenos: lo que contestas después de entrenar. Gym: el del equipo y tu Remate Fit (sin esfuerzo anotado se toma 6).'),
    h('h4', { style: { margin: 0 } }, `Saltos de la semana (estimado): ${jCur.total}`),
    jumpChart(J),
    jRatio && jRatio >= 1.3 ? note(`Esta semana llevas ${Math.round((jRatio - 1) * 100)}% más saltos que tu promedio. Si te molestan rodillas o tobillos, baja los saltos del gym esta semana.`, 'warn') : null,
    h('p', { class: 'row-sub', style: { margin: 0 } }, `Es un cálculo aproximado: ${PER_MIN.ataque} saltos por minuto en ejercicios de remate o bloqueo, ${PER_MIN.juego} en juego, unos ${PER_MATCH} por partido en el que estás en la alineación, y los de tus ejercicios de salto del gym. Sirve para ver si subes de golpe, no como medida exacta.`));
}
