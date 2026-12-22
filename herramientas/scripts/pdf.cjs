const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
// HTML de los manuales → PDF (portada sin pie; cuerpo con pie «Remate · Manual … · vX  Página N de M»).
const { chromium } = require('playwright');
const fs = require('fs');
const V = /VERSION = '([^']+)'/.exec(fs.readFileSync(`${SRC}/js/version.js`, 'utf8'))[1];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [slug, who] of [['manual-jugador', 'Manual del jugador'], ['manual-entrenador', 'Manual del entrenador']]) {
    await p.goto(`file://${MAN}/${slug}-cover.html`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: `${MAN}/${slug}-cover.pdf`, format: 'Letter', printBackground: true, preferCSSPageSize: true });
    await p.goto(`file://${MAN}/${slug}-body.html`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: `${MAN}/${slug}-body.pdf`, format: 'Letter', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: `<div style="width:100%;font-family:Inter,Arial,sans-serif;font-size:6pt;color:#4A5D77;padding:0 0.65in;display:flex;justify-content:space-between"><span>Remate · ${who} · v${V}</span><span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>` });
    console.log('ok', slug);
  }
  await b.close();
})();
