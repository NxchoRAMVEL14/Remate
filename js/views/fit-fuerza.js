// v3.44 Puntaje de fuerza (Remate Fit), relativo a tu peso corporal.
// Por cada uno de 4 movimientos: tu mejor máximo estimado a 1 repetición (Epley, el mismo de «Avance por ejercicio») de las
// últimas 8 semanas, dividido entre tu peso y × 100. Si tu mejor sentadilla estimada pesa lo mismo que tú, esa parte vale 100.
// El puntaje es la suma. Sirve para compararte contigo mismo (una máquina y una barra no pesan igual); no es una prueba de 1RM.
import { h, fmtDate, todayStr, addDays } from '../util.js';
import { FIT_BY_ID, fitName, e1rm, slotOf } from '../content/fit.js';
import { note } from './ui.js';

export const SCORE_GROUPS = [
  ['pierna', 'Pierna', 'sentadilla, prensa o zancada', ['sq', 'uni']],
  ['cadera', 'Cadera', 'peso muerto o rumano', ['hinge']],   // sin hip thrust: con él la cifra se infla
  ['empuje', 'Empuje', 'press de pecho y de hombro', ['hpush', 'ipush', 'vpush']],
  ['jalon', 'Jalón', 'jalón, dominada y remo', ['vpull', 'row']],
];
const WINDOW = 56;   // 8 semanas

// Tu peso en esa fecha: el último registrado ese día o antes (de los 30 días previos).
export function weightOn(body, day) {
  const b = body.filter((x) => Number(x.data?.kg) > 0 && x.day <= day && x.day >= addDays(day, -30)).sort((a, z) => z.day.localeCompare(a.day))[0];
  return b ? Number(b.data.kg) : null;
}
// gym: registros Fit de gym; body: registros de peso. Devuelve { score, bw, parts: [{ k, name, pts, best }] } o { bw: null }.
export function strengthScore(gym, body, day = todayStr()) {
  const bw = weightOn(body, day);
  if (!bw) return { bw: null };
  const from = addDays(day, -WINDOW + 1);
  const parts = SCORE_GROUPS.map(([k, name, desc, slots]) => {
    let best = null;
    for (const l of gym) {
      if (l.day < from || l.day > day) continue;
      for (const e of l.data?.sets || []) {
        const ex = FIT_BY_ID[e.ex];
        if (!ex || ex.unit !== 'kg' || !slots.includes(slotOf(e.ex))) continue;
        for (const [kg, reps] of e.s || []) {
          const v = e1rm(Number(kg) || 0, Number(reps) || 0) * (ex.each ? 2 : 1);   // mancuernas: las dos
          if (v > 0 && (!best || v > best.v)) best = { v, ex: e.ex, day: l.day };
        }
      }
    }
    return { k, name, desc, best, pts: best ? Math.round((best.v / bw) * 100) : 0 };
  });
  return { bw, parts, score: parts.reduce((a, p) => a + p.pts, 0) };
}

export function scoreCard(gym, body) {
  const now = strengthScore(gym, body), ago = strengthScore(gym, body, addDays(todayStr(), -28));
  if (!now.bw) return h('section', { class: 'panel stack' }, h('h3', { style: { margin: 0 } }, 'Puntaje de fuerza'),
    note('Para tu puntaje necesito tu peso: anótalo en Hoy → Pasos y peso, o lee la captura de tu báscula.'));
  if (!now.score) return h('section', { class: 'panel stack' }, h('h3', { style: { margin: 0 } }, 'Puntaje de fuerza'),
    note('Registra en tu gym ejercicios con peso de pierna, cadera, empuje o jalón (por ejemplo sentadilla, peso muerto, press y jalón) para ver tu puntaje.'));
  // Solo cuentan los básicos: extensiones, curls, aperturas e hip thrust no entran.
  const diff = ago.score ? now.score - ago.score : null;
  const maxPts = Math.max(150, ...now.parts.map((p) => p.pts));
  return h('section', { class: 'panel stack' },
    h('h3', { style: { margin: 0 } }, 'Puntaje de fuerza'),
    h('div', { class: 'fit-score' }, h('span', { class: 'n' }, String(now.score)),
      diff !== null ? h('span', { class: `chip ${diff > 0 ? 'ok' : diff < 0 ? 'warn' : ''}` }, `${diff > 0 ? '+' : ''}${diff} en 4 semanas`) : h('span', { class: 'chip' }, 'Primer mes')),
    h('p', { class: 'row-sub', style: { margin: 0 } }, `Con tu peso de ${now.bw} kg. Cada parte: tu mejor máximo estimado de las últimas 8 semanas entre tu peso, × 100.`),
    h('div', { class: 'stack', style: { gap: '8px' } }, now.parts.map((p) => h('div', { class: 'stack', style: { gap: '2px' } },
      h('div', { class: 'fit-score-bar' }, h('span', {}, p.name), h('span', { class: 'fit-bar' }, h('i', { style: { width: `${Math.min(100, (p.pts / maxPts) * 100)}%` } })), h('strong', { style: { textAlign: 'right' } }, p.pts ? String(p.pts) : '—')),
      h('span', { class: 'row-sub' }, p.best ? `${fitName(p.best.ex)}: ${Math.round(p.best.v)} kg estimados (${fmtDate(p.best.day, { day: 'numeric', month: 'short' })})` : `Sin registro de ${p.desc}`)))),
    h('p', { class: 'row-sub', style: { margin: 0 } }, 'Ejemplo: si tu mejor sentadilla estimada pesa lo mismo que tú, «Pierna» vale 100. Sube si levantas más o si bajas de peso levantando lo mismo. Compárate contigo mismo: una máquina y una barra no pesan igual, y cambiar de ejercicio mueve el número. No es una prueba de 1 repetición: no hace falta intentarla.'));
}
