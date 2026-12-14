// v3.43 «App del jugador»: tarjetas nuevas del Inicio del jugador.
//  · Tus rachas: entrenos seguidos y semanas completas, con su récord y lo que falta para subir.
//  · Reto de la semana por nivel: si el entrenador no eligió retos de la semana, uno automático de su nivel (cambia cada lunes).
//  · Cómo le fue a tu grupo: el último entreno (hasta 4 días antes) con lo que salió en su grupo, cuántos fueron y el último partido.
import { h, ic, toast, todayStr, addDays, fmtDate, plural } from '../util.js';
import { state, settings, add, players } from '../store.js';
import { doneSessions } from '../calc.js';
import { weekStart } from '../lab-calc.js';
import { CHALLENGES } from '../content/challenges.js';
import { SKILL_BY_ID } from '../content/skills.js';
import { getExercise } from '../content/exercises.js';
import { result } from '../match-calc.js';
import { RES, rateable, splitOf, groupOf, TIER } from './grupos.js';
import { weeklyIds } from './ranking.js';

// ---------- Rachas ----------
const OK = (st) => st === 'presente' || st === 'retardo';
export function streaksOf(pid) {
  const mine = new Map(state.data.attendance.filter((a) => a.player_id === pid).map((a) => [a.session_id, a.status]));
  const done = doneSessions(state.data.sessions);
  let cur = 0, best = 0;
  for (const s of done) { const st = mine.get(s.id); if (OK(st)) { cur++; best = Math.max(best, cur); } else if (st === 'falta') cur = 0; }
  // Semanas completas: fue a todos los entrenos con lista de esa semana (al menos uno; la justificada no rompe).
  const weeks = new Map();
  for (const s of done) { const st = mine.get(s.id); if (!st || st === 'justificada') continue; const w = weekStart(s.session_date); const x = weeks.get(w) || { ok: 0, bad: 0 }; if (OK(st)) x.ok++; else x.bad++; weeks.set(w, x); }
  const ws = [...weeks.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  let wCur = 0, wBest = 0;
  for (const [, x] of ws) { if (!x.bad && x.ok) { wCur++; wBest = Math.max(wBest, wCur); } else wCur = 0; }
  const next = state.data.sessions.filter((s) => s.status !== 'cancelada' && s.status !== 'hecha' && s.session_date >= todayStr())
    .sort((a, b) => `${a.session_date}${a.start_time || ''}`.localeCompare(`${b.session_date}${b.start_time || ''}`))[0] || null;
  return { cur, best, wCur, wBest, next };
}
export function streakCard(me) {
  const s = streaksOf(me.id);
  if (!s.best && !s.wBest) return null;
  const when = s.next ? (s.next.session_date === todayStr() ? 'hoy' : `el ${fmtDate(s.next.session_date, { weekday: 'long' })}`) : null;
  const msg = !s.next ? null
    : s.cur && s.cur + 1 > s.best ? `Si vas ${when}, rompes tu récord: ${s.cur + 1} entrenos seguidos.`
      : s.cur ? `Si vas ${when}, llegas a ${s.cur + 1} entrenos seguidos.` : `Empieza una racha nueva ${when}.`;
  const tile = (n, label, best) => h('div', { class: 'streak-tile' }, h('span', { class: 'streak-n' }, ic('flame', 18), String(n)), h('strong', {}, label), h('span', { class: 'row-sub' }, `Récord: ${best}`));
  return h('section', { class: 'panel stack' },
    h('h3', { style: { margin: 0 } }, 'Tus rachas'),
    h('div', { class: 'streak-row' }, tile(s.cur, s.cur === 1 ? 'entreno seguido' : 'entrenos seguidos', s.best), tile(s.wCur, s.wCur === 1 ? 'semana completa' : 'semanas completas', s.wBest)),
    msg ? h('p', { style: { margin: 0 } }, msg) : null,
    h('p', { class: 'row-sub', style: { margin: 0 } }, 'Una falta corta la racha; una falta justificada no. Semana completa: fuiste a todos los entrenos de esa semana.'));
}

// ---------- Reto de la semana por nivel ----------
export const autoRetoOn = () => settings().auto_reto !== false;
export function autoRetoFor(level, week = weekStart(todayStr())) {
  const list = CHALLENGES.filter((c) => !c.teo && c.levels[0] <= level && level <= c.levels[1]);
  if (!list.length) return null;
  const n = Math.round((new Date(`${week}T12:00:00`).getTime()) / 6048e5);   // número de semana: cambia cada lunes
  return list[(n + level * 3) % list.length];
}
export function autoRetoCard(me, { readonly = false } = {}) {
  if (!autoRetoOn() || weeklyIds().length) return null;   // si el entrenador eligió retos de la semana, mandan esos
  const c = autoRetoFor(me.level || 1);
  if (!c) return null;
  const claim = state.data.claims.filter((x) => x.player_id === me.id && x.challenge_id === c.id).sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))[0];
  const end = claim?.status === 'aprobada' ? h('span', { class: 'chip ok' }, 'Ya lo lograste')
    : claim?.status === 'solicitada' ? h('span', { class: 'chip warn' }, 'Esperando a tu entrenador')
      : readonly ? null : h('button', { class: 'btn sm primary', type: 'button', onclick: (e) => { add('claims', { player_id: me.id, challenge_id: c.id }); toast('Listo: tu entrenador lo revisará'); e.currentTarget.replaceWith(h('span', { class: 'chip warn' }, 'Esperando a tu entrenador')); } }, 'Ya lo hice: pedir aprobación');
  return h('section', { class: 'panel stack wk-card' },
    h('div', { class: 'split' }, h('h3', { style: { margin: 0 } }, ic('star', 18), ' Tu reto de la semana'), h('span', { class: 'chip ball' }, `${c.xp} XP`)),
    h('strong', {}, c.name), h('p', { style: { margin: 0 } }, c.desc),
    h('p', { class: 'row-sub', style: { margin: 0 } }, `${SKILL_BY_ID[c.skill]?.name || ''} · de tu nivel (${me.level || 1}). Cambia cada lunes. ${c.verify}`),
    end ? h('div', { class: 'cluster' }, end, h('a', { class: 'btn sm ghost', href: '#/ruta/retos' }, 'Ver todos los retos')) : null);
}

// ---------- Cómo le fue a tu grupo ----------
export function groupResultCard(me) {
  const t = todayStr(), from = addDays(t, -4);
  const s = doneSessions(state.data.sessions).filter((x) => x.session_date >= from && x.session_date <= t).pop();
  const lastMatch = state.data.matches.filter((m) => m.status === 'terminado' && m.match_date >= from && m.match_date <= t).sort((a, b) => b.match_date.localeCompare(a.match_date))[0];
  if (!s && !lastMatch) return null;
  const sp = s ? splitOf(s) : null, g = sp ? groupOf(me, sp) : 'T';
  const blocks = s ? (s.plan || []).filter((b) => b?.ex && rateable(getExercise(b.ex)) && (!b.g || b.g === g || !sp)) : [];
  const rated = blocks.map((b) => ({ ex: getExercise(b.ex), r: b.res?.[g] || b.res?.T || null })).filter((x) => x.r && RES[x.r]);
  const mates = sp ? players().filter((p) => groupOf(p, sp) === g) : players();
  const came = s ? state.data.attendance.filter((a) => a.session_id === s.id && OK(a.status) && mates.some((p) => p.id === a.player_id)).length : 0;
  const r = lastMatch ? result(lastMatch) : null;
  if (!rated.length && !r) return null;
  const dayTxt = (d) => (d === t ? 'hoy' : d === addDays(t, -1) ? 'ayer' : `el ${fmtDate(d, { weekday: 'long' })}`);
  return h('section', { class: 'panel stack' },
    h('h3', { style: { margin: 0 } }, sp ? `Cómo le fue a tu grupo (${TIER[g]})` : 'Cómo le fue al equipo'),
    rated.length ? h('p', { class: 'row-sub', style: { margin: 0 } }, `Entreno de ${dayTxt(s.session_date)}${came ? ` · fueron ${came} de ${mates.length}` : ''}`) : null,
    rated.length ? h('ul', { class: 'plain grp-res' }, rated.map((x) => h('li', {}, h('a', { href: `#/ejercicio/${x.ex.id}` }, x.ex.name), ' ', h('span', { class: `chip ${RES[x.r].cls}` }, RES[x.r].t)))) : null,
    rated.some((x) => x.r === 'no') ? h('p', { style: { margin: 0 } }, 'Lo que no salió se vuelve a practicar pronto. Si quieres adelantar, búscalo en Ejercicios o en «En casa».') : null,
    r ? h('a', { class: 'row', href: `#/partido/${lastMatch.id}` }, h('span', { class: 'row-main' }, h('strong', {}, `Partido contra ${lastMatch.rival}: ${r.win ? 'ganamos' : 'perdimos'} ${r.text}`),
      h('span', { class: 'row-sub' }, `${dayTxt(lastMatch.match_date).replace(/^./, (c) => c.toUpperCase())}. Toca para ver el resumen.`)), ic('chevron-right', 18)) : null);
}
