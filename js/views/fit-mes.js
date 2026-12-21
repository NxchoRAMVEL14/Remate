// v3.46 Revisión del mes y menú del mes (Remate Fit).
//  · Cada día 1 toca la revisión: pésate en ayunas y lee la captura de tu báscula. Remate compara con el mes pasado
//    (peso, grasa, peso sin grasa, músculo esquelético y grasa visceral) y te dice tu peso meta SIN perder músculo:
//    peso sin grasa ÷ (1 − meta de grasa). Nunca un peso por debajo de lo que pesa tu músculo, hueso y agua.
//  · Ajuste del mes (bajar grasa): si perdiste más de 1 kg sin grasa, baja el ritmo; si no bajaste, 100 kcal menos.
//    (ganar músculo): si bajaste de peso, 100 kcal más; si subió mucho la grasa, 100 menos. Siempre te dice qué cambió.
//  · Menú del mes: se arma solo cada lunes (sin repetir las recetas de la semana pasada) y con cada revisión.
import { h, ic, toast, todayStr, addDays, fmtDate } from '../util.js';
import { note } from './ui.js';
import { profOf, saveProf, fitLogsOf, upsertDay, specOf } from './fit.js';
import { readShotSheet } from './fit-bascula.js';
import { calItemSheet } from './sheets-session.js';
import { buildMenu, menuFits } from '../content/menu.js';
import { RATES } from '../content/nutricion.js';
import { weekStart } from '../lab-calc.js';

const r1 = (x) => Math.round(x * 10) / 10;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const monthName = (key) => MESES[Number(key.slice(5, 7)) - 1];
const monthOf = (day) => day.slice(0, 7);
export const RATE_ORDER = ['rapido', 'normal', 'suave'];

// Una pesada con composición: % de grasa o peso sin grasa (el otro sale de la cuenta).
export function compOf(l) {
  const d = l?.data || {}, kg = Number(d.kg);
  if (!(kg > 0)) return null;
  const ffm = Number(d.ffm) > 0 ? Number(d.ffm) : Number(d.grasa) > 0 ? kg * (1 - Number(d.grasa) / 100) : null;
  if (!ffm) return null;
  const grasa = r1((1 - ffm / kg) * 100);
  return { day: l.day, kg, ffm: Math.round(ffm * 100) / 100, grasa, fatKg: r1(kg - ffm), smm: Number(d.smm) || null, visc: Number(d.visc) || null, bmr: Number(d.bmr) || null };
}
export function monthComps(me, today = todayStr()) {
  const all = fitLogsOf(me.id, 'body').map(compOf).filter(Boolean);   // más reciente primero
  const cur = monthOf(today);
  const now = all.find((c) => monthOf(c.day) === cur) || null;
  const prev = all.find((c) => monthOf(c.day) < cur) || null;
  return { now, prev, cur };
}
// Peso meta sin perder músculo: lo que pesarías con tu meta de grasa conservando todo tu peso sin grasa.
export const goalKg = (ffm, g) => r1(ffm / (1 - g / 100));

// ---------- ajuste del mes (se aplica una vez por mes, al guardar la primera pesada con composición) ----------
export function monthAdjust(goal, prev, now, d) {
  if (!prev || !now) return { set: {}, notes: [] };
  const days = Math.round((new Date(`${now.day}T12:00:00`) - new Date(`${prev.day}T12:00:00`)) / 864e5);
  if (days < 20) return { set: {}, notes: [`Tu pesada anterior fue hace ${days} días: el ajuste del mes se hace con 20 días o más entre una y otra.`] };
  const dKg = now.kg - prev.kg, dFfm = now.ffm - prev.ffm, dFat = now.fatKg - prev.fatKg;
  const set = {}, notes = [];
  const adj = Number(d.kcalAdj) || 0;
  if (goal === 'grasa') {
    if (dFfm <= -1) {
      const i = RATE_ORDER.indexOf(RATES[d.rate] ? d.rate : 'normal');
      if (i < RATE_ORDER.length - 1) { set.rate = RATE_ORDER[i + 1]; notes.push(`Perdiste ${r1(-dFfm)} kg sin grasa (músculo y agua): bajé tu ritmo a «${RATES[set.rate][0]}» para cuidar tu músculo.`); }
      else notes.push(`Perdiste ${r1(-dFfm)} kg sin grasa y ya vas al ritmo más suave: cuida llegar a tu proteína y no saltarte el gym.`);
    } else if (dKg > -0.4) {
      if (adj > -300) { set.kcalAdj = adj - 100; notes.push(`Este mes no bajaste de peso (${dKg >= 0 ? '+' : ''}${r1(dKg)} kg): te quité 100 kcal al día.`); }
      else notes.push('Este mes no bajaste de peso, pero ya te quité 300 kcal: revisa que anotes todo lo que comes antes de bajar más.');
    } else if (dKg < -now.kg * 0.05) notes.push(`Bajaste ${r1(-dKg)} kg en el mes: es más de 1% por semana. Si tienes mucha hambre o te sientes sin fuerza, cambia tu ritmo a «Suave».`);
    else notes.push(`Vas bien: ${r1(-dFat)} kg menos de grasa${dFfm >= 0 ? ' y sin perder músculo' : ''}. Sin cambios en tu plan.`);
  } else if (goal === 'musculo') {
    if (dFat > 1.5 && adj > -300) { set.kcalAdj = adj - 100; notes.push(`Subiste ${r1(dFat)} kg de grasa en el mes: te quité 100 kcal al día.`); }
    else if (dKg < 0 && adj < 300) { set.kcalAdj = adj + 100; notes.push(`Bajaste ${r1(-dKg)} kg y tu objetivo es ganar músculo: te sumé 100 kcal al día.`); }
    else notes.push('Vas bien para ganar músculo. Sin cambios en tu plan.');
  } else notes.push('Con tu objetivo, el plan no cambia solo: compara tus números con el mes pasado.');
  return { set, notes };
}

// Se llama al abrir Remate Fit (solo en tu propio perfil). Aplica la revisión del mes y arma el menú de la semana si toca.
// v3.46.1: lo intenta UNA vez por semana y por mes en cada sesión (si la nube lo rechaza, no se repite en ciclo),
// guarda la revisión en corto (los números salen de tus pesadas) y, si el menú no cabe en tu perfil, no lo manda.
const tried = new Set();
export const autoState = { noRoom: false };
export function monthlyAuto(me, plan = null) {
  const d = profOf(me.id)?.data || {};
  const today = todayStr(), ws = weekStart(today), { now, prev, cur } = monthComps(me, today);
  const key = `${me.id}:${cur}:${ws}:${now?.day || '-'}`;   // una pesada nueva del mes = un intento nuevo
  if (tried.has(key)) return {};
  tried.add(key);
  const changes = {};
  if (now && d.review?.month !== cur) {
    const { set, notes } = d.nutri ? monthAdjust(specOf(me.id).goal, prev, now, d) : { set: {}, notes: [] };
    Object.assign(changes, set, { review: { month: cur, at: today, notes } });
  }
  // Menú del mes: uno nuevo cada lunes (y con cada revisión), si está prendido.
  if (plan && d.nutri && d.autoMenu !== false) {
    const raw = d.menu;
    const fresh = menuFits(raw, plan) && (raw.wk === ws || (!raw.wk && raw.made >= ws));
    if (!fresh || changes.review) {
      changes.menu = { ...buildMenu(plan, { diet: plan.n.diet, likes: plan.n.likes, dislikes: plan.n.dislikes, eco: plan.n.eco, batch: plan.n.batch }, Math.floor(Math.random() * 1e9), today, raw), wk: ws, auto: true };
    } else if (!raw.wk) changes.menu = { ...raw, wk: ws };
  }
  if (!Object.keys(changes).length) return {};
  autoState.noRoom = false;
  if (saveProf(me.id, changes, {}, { quiet: true }) == null) {
    // No cupo todo: primero la revisión y el ajuste, sin el menú.
    const { menu, ...rest } = changes;
    autoState.noRoom = !!menu;
    if (Object.keys(rest).length && saveProf(me.id, rest, {}, { quiet: true }) == null) autoState.noRoom = true;
  }
  return changes;
}

// ---------- tarjeta ----------
const row = (label, a, b, unit, better = 'down') => {
  const dv = a != null && b != null ? r1(a - b) : null;
  const good = dv == null || dv === 0 ? '' : (better === 'down' ? dv < 0 : dv > 0) ? 'ok' : 'warn';
  return h('div', { class: 'row' }, h('span', { class: 'row-main' }, label),
    h('strong', {}, a != null ? `${a}${unit}` : '—'),
    dv != null ? h('span', { class: `chip ${good}`, style: { marginLeft: '6px' } }, `${dv > 0 ? '+' : ''}${dv}${unit}`) : null);
};
export function reminderSheet() {
  const today = todayStr(), [y, m] = today.split('-').map(Number);
  const first = today.slice(8) === '01' ? today : m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`;
  calItemSheet({ title: 'Aviso de la revisión del mes', name: 'Revision-del-mes',
    intro: 'Cada día 1, un aviso para pesarte en ayunas, después de ir al baño y antes de desayunar, y leer la captura de tu báscula en Remate Fit. Siempre igual, para que los números se puedan comparar.',
    events: [{ uid: 'remate-revision-mes', summary: 'Revisión del mes (Remate Fit)', date: first, time: '07:30', minutes: 15, rrule: 'FREQ=MONTHLY;BYMONTHDAY=1', alarm: 0,
      desc: `Pésate en ayunas, toma la captura de tu báscula y léela en Remate Fit → Hoy → Revisión del mes.\n${location.origin}${location.pathname}#/fit` }] });
}
export function monthCard(me, canEdit, { where = 'hoy' } = {}) {
  const d = profOf(me.id)?.data || {};
  const today = todayStr(), { now, prev, cur } = monthComps(me, today);
  const rev = d.review?.month === cur ? d.review : null;
  const g = Number(d.fatGoal) || null;
  if (!now) {   // pendiente
    if (where === 'hoy' && !canEdit) return null;
    return h('section', { class: 'panel stack fit-month' },
      h('h3', { style: { margin: 0 } }, `Revisión de ${monthName(cur)}`),
      h('p', { style: { margin: 0 } }, 'Pésate en ayunas en tu báscula, toma la captura del resultado (la vista con la lista de datos) y léela aquí. Remate te compara con el mes pasado, ajusta tu plan y arma tu menú.'),
      canEdit ? h('div', { class: 'cluster' },
        h('button', { type: 'button', class: 'btn primary sm', onclick: () => readShotSheet({ onSave: (x) => { const { day, pasos, ...b } = x; if (Object.keys(b).length) upsertDay(me.id, 'body', day, b); toast('Guardado: tu revisión del mes está lista'); } }) }, ic('camera', 16), 'Leer captura de mi báscula'),
        h('button', { type: 'button', class: 'btn sm ghost', onclick: reminderSheet }, ic('calendar-plus', 16), 'Aviso cada día 1')) : null);
  }
  if (where === 'hoy' && (!rev || rev.at < addDays(today, -6))) return null;   // en Hoy, solo la primera semana después
  const goalBox = g ? (() => {
    const meta = goalKg(now.ffm, g), left = r1(now.kg - meta);
    return h('div', { class: 'stack', style: { gap: '4px' } },
      h('div', { class: 'row' }, h('span', { class: 'row-main' }, h('strong', {}, `Peso meta: ${meta} kg`), h('span', { class: 'row-sub' }, `Con ${g}% de grasa y tus ${now.ffm} kg sin grasa: sin perder músculo.`))),
      h('p', { class: 'row-sub', style: { margin: 0 } }, left > 0 ? `Te faltan unos ${left} kg, todos de grasa. Si en el camino ganas músculo, tu peso meta sube un poco: está bien.` : '¡Ya llegaste a tu meta de grasa! Puedes cambiar tu objetivo a «Ganar músculo» o «Salud».'));
  })() : canEdit ? h('div', { class: 'stack', style: { gap: '6px' } },
    h('p', { style: { margin: 0 } }, '¿Cuál es tu meta de grasa? Con ella calculo tu peso meta sin perder músculo.'),
    h('div', { class: 'cluster' }, [15, 20, 25, 30].map((x) => h('button', { type: 'button', class: 'chipbtn', onclick: () => { saveProf(me.id, { fatGoal: x }); toast(`Meta: ${x}% de grasa (${goalKg(now.ffm, x)} kg)`); } }, `${x}% · ${goalKg(now.ffm, x)} kg`)))) : null;
  return h('section', { class: 'panel stack fit-month' },
    h('h3', { style: { margin: 0 } }, `Tu revisión de ${monthName(cur)}`),
    h('p', { class: 'row-sub', style: { margin: 0 } }, `Pesada del ${fmtDate(now.day, { day: 'numeric', month: 'long' })}${prev ? `, comparada con la del ${fmtDate(prev.day, { day: 'numeric', month: 'long' })}` : '. Es tu primera: el mes que entra ya te comparo'}.`),
    h('div', { class: 'rows' },
      row('Peso', now.kg, prev?.kg, ' kg'),
      row(`Grasa (${now.grasa}%)`, now.fatKg, prev?.fatKg, ' kg'),
      row('Peso sin grasa', now.ffm, prev?.ffm, ' kg', 'up'),
      now.smm ? row('Músculo esquelético', now.smm, prev?.smm, ' kg', 'up') : null,
      now.visc ? row('Grasa visceral', now.visc, prev?.visc, '') : null),
    goalBox,
    ...(rev?.notes || []).map((t) => note(t)),
    d.autoMenu !== false && d.nutri ? (autoState.noRoom ? note('Tu menú no se pudo armar solo: tu perfil de Remate Fit ya no tiene espacio en la nube. Se amplía con el SQL de la versión 3.46.1.', 'warn') : h('p', { class: 'row-sub', style: { margin: 0 } }, 'Tu menú del mes se armó con estos números y se arma solo cada lunes.')) : null,
    h('p', { class: 'row-sub', style: { margin: 0 } }, 'Las básculas de casa calculan la grasa con una corriente que cambia con el agua del cuerpo: pésate siempre igual (en ayunas, cada día 1) y fíjate en la tendencia, no en un solo número.'),
    canEdit ? h('button', { type: 'button', class: 'btn sm ghost', onclick: reminderSheet }, ic('calendar-plus', 16), 'Aviso cada día 1') : null);
}
