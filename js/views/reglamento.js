// v3.47 Reglamento: descarga del reglamento vigente (enlaces oficiales de la FIVB) y los cambios de 2026, para todos.
import { h, ic, fmtDate } from '../util.js';
import { note } from './ui.js';
import { OFFICIAL, PENDING, LOCAL, CHANGES, ALSO, SOURCES, UPDATED, ruleLimits, OLD_RULES } from '../content/reglamento.js';
import { settings } from '../store.js';

const ext = (url, text) => h('a', { href: url, target: '_blank', rel: 'noopener' }, text);
export default function reglamento() {
  const dl = (x) => h('a', { class: 'row', href: x.url, target: '_blank', rel: 'noopener', ...(x.pdf ? { download: '' } : {}) },
    h('span', { class: 'lc-ic', style: { flex: '0 0 auto' } }, ic(x.pdf ? 'download' : 'external-link', 20)),
    h('span', { class: 'row-main' }, h('strong', {}, x.t), h('span', { class: 'row-sub' }, x.d)));
  return { title: 'Reglamento', el: h('div', { class: 'page stack' },
    h('section', { class: 'panel stack' },
      h('h2', { style: { margin: 0 } }, 'Reglamento vigente'),
      h('p', { class: 'row-sub', style: { margin: 0 } }, `Revisado el ${fmtDate(UPDATED, { day: 'numeric', month: 'long', year: 'numeric' })}.`),
      note(PENDING),
      // v3.48: qué reglas usa tu liga (Ajustes → Reglas de mi liga)
      h('p', { style: { margin: 0 } }, h('strong', {}, 'Tu liga: '), ruleLimits(settings().rules).name, '.'),
      settings().rules === 'anteriores' ? note(`Tu entrenador marcó que tu liga sigue con las reglas anteriores: ${OLD_RULES.join(' ')}`, 'warn') : null,
      h('div', { class: 'rows' }, OFFICIAL.map(dl),
        h('a', { class: 'row', href: './reglamento/cambios-2026.pdf', download: 'Remate-cambios-reglas-FIVB-2026.pdf' },
          h('span', { class: 'lc-ic', style: { flex: '0 0 auto' } }, ic('download', 20)),
          h('span', { class: 'row-main' }, h('strong', {}, 'Resumen de los cambios 2026 (PDF de Remate)'), h('span', { class: 'row-sub' }, 'Los cambios de abajo en una hoja para imprimir o mandar por WhatsApp. Funciona sin internet.'))))),
    h('h2', { class: 'section-title' }, 'Lo que cambió en 2026'),
    CHANGES.map((c) => h('section', { class: 'panel stack rg-card' },
      h('div', { class: 'cluster', style: { justifyContent: 'space-between' } }, h('h3', { style: { margin: 0 } }, c.t), h('span', { class: 'chip' }, `Regla ${c.n}`)),
      c.antes ? h('p', { class: 'row-sub', style: { margin: 0 } }, `Antes: ${c.antes}`) : null,
      h('ul', { class: 'plain' }, c.ahora.map((x) => h('li', {}, x))),
      c.ojo ? note(c.ojo, 'warn') : null)),
    note(ALSO),
    h('section', { class: 'panel stack' }, h('h3', { style: { margin: 0 } }, 'En tu liga'), h('p', { style: { margin: 0 } }, LOCAL),
      h('a', { class: 'btn sm', href: '#/teoria/r-toques' }, ic('book-open', 16), 'Repasar en Teoría')),
    h('p', { class: 'row-sub' }, 'Fuentes: ', ...SOURCES.flatMap(([t, u], i) => [i ? ' · ' : '', ext(u, t)]), '. El resumen está escrito con palabras de Remate; manda siempre el reglamento oficial.')) };
}
