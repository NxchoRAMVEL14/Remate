import _path from 'node:path'; import { fileURLToPath as _f } from 'node:url';
const SRC = process.env.REMATE_SRC || _path.resolve(_path.dirname(_f(import.meta.url)), '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
// Arma reglamento/cambios-2026.pdf desde js/content/reglamento.js (una sola fuente para la app y el PDF).
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const C = await import(`${SRC}/js/content/reglamento.js`);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fonts = `${SRC}/fonts`;
const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@page { size: Letter; margin: 0.55in 0.6in; }
body { font-family: 'Atkinson Hyperlegible', Arial, sans-serif; color: #0B1F3A; font-size: 10.3pt; line-height: 1.38; }
h1 { font-family: 'Big Shoulders Display', Arial Narrow, sans-serif; font-size: 30pt; margin: 0; color: #0B1F3A; }
.sub { color: #4A5D77; margin: 2pt 0 8pt; }
.note { background: #EEF3FA; border-left: 4px solid #2F6FEB; padding: 6pt 9pt; margin: 6pt 0; border-radius: 4pt; }
.card { border: 1px solid #D6DFEC; border-radius: 8pt; padding: 7pt 10pt; margin: 7pt 0; break-inside: avoid; }
.card h2 { font-size: 13pt; margin: 0; display: flex; justify-content: space-between; }
.card h2 span { font-size: 9pt; background: #FFD23F; border-radius: 10pt; padding: 1pt 7pt; font-weight: 700; }
.antes { color: #4A5D77; font-size: 9.3pt; margin: 2pt 0; }
ul { margin: 3pt 0 3pt 14pt; padding: 0; } li { margin: 2pt 0; }
.ojo { color: #8A4B00; font-weight: 700; font-size: 9.5pt; }
.src { font-size: 8.3pt; color: #4A5D77; margin-top: 8pt; } a { color: #2F6FEB; text-decoration: none; }
</style></head><body>
<h1>Cambios de reglas FIVB 2026</h1>
<div class="sub">Resumen de Remate · aprobados en el 40º Congreso de la FIVB (Punta Cana, noviembre de 2026) · revisado el ${esc(C.UPDATED)}</div>
<div class="note">${esc(C.PENDING)} Reglamento completo en español: <a href="${C.OFFICIAL[0].url}">${esc(C.OFFICIAL[0].url)}</a></div>
${C.CHANGES.map((c) => `<div class="card"><h2>${esc(c.t)}<span>Regla ${esc(c.n)}</span></h2>${c.antes ? `<div class="antes">Antes: ${esc(c.antes)}</div>` : ''}<ul>${c.ahora.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${c.ojo ? `<div class="ojo">Ojo: ${esc(c.ojo)}</div>` : ''}</div>`).join('')}
<div class="note">${esc(C.ALSO)}</div>
<div class="note"><b>En tu liga:</b> ${esc(C.LOCAL)}</div>
<div class="src">Fuentes: ${C.SOURCES.map(([t, u]) => `${esc(t)} (${esc(u)})`).join(' · ')}. Resumen escrito con palabras de Remate; manda siempre el reglamento oficial de la FIVB.</div>
</body></html>`;
const b = await chromium.launch(); const p = await b.newPage();
await p.setContent(html.replace('<style>', `<style>@font-face{font-family:'Atkinson Hyperlegible';src:url(file://${fonts}/atkinson-hyperlegible-latin-400-normal.woff2)}@font-face{font-family:'Atkinson Hyperlegible';font-weight:700;src:url(file://${fonts}/atkinson-hyperlegible-latin-700-normal.woff2)}@font-face{font-family:'Big Shoulders Display';font-weight:800;src:url(file://${fonts}/big-shoulders-display-latin-800-normal.woff2)}`), { waitUntil: 'load' });
await p.pdf({ path: `${SRC}/reglamento/cambios-2026.pdf`, format: 'Letter', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
  footerTemplate: '<div style="width:100%;font-size:7pt;color:#4A5D77;padding:0 0.6in;display:flex;justify-content:space-between;font-family:Arial"><span>Remate · Cambios de reglas FIVB 2026</span><span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>' });
await b.close(); console.log('ok');
