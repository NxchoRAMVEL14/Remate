const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
// Capturas para los manuales de la 3.48 (buscador, Más con fijados, Estado de la app, reglas de mi liga, contador y lección 2026).
const { chromium } = require('playwright');
const OUT = process.env.REMATE_IMG || `${MAN}/img/`;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-MX', timezoneId: 'America/Mexico_City', reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.48.0'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  const css = '.sync,#toast{display:none!important}';
  const shot = async (n) => { await p.mouse.move(2, 2); await p.waitForTimeout(500); await p.addStyleTag({ content: css }); await p.screenshot({ path: OUT + n + '.png' }); console.log('ok', n); };
  const go = async (h, w = 1000) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(w); };
  const toSel = async (sel, off = 80) => { await p.evaluate(([s, off]) => { document.querySelector(s).scrollIntoView({ block: 'start' }); window.scrollBy(0, -off); }, [sel, off]); await p.waitForTimeout(300); };
  await p.goto('http://localhost:8123/index.html#/hoy'); await p.waitForTimeout(1200);
  await p.evaluate(async () => { const st = await import('/js/store.js'); st.resetDemo((await import('/js/demo.js')).makeDemoData); });
  // Buscador
  await go('#/buscar'); await p.fill('.search-big', 'remate'); await p.waitForTimeout(400); await p.evaluate(() => document.activeElement.blur()); await shot('v348-buscar');
  // Más con fijados
  await go('#/mas'); await p.locator('.labcard-wrap:has(a[href="#/reglamento"]) .pin').click(); await p.waitForTimeout(400);
  await toSel('.mas-search', 20); await shot('v348-mas');
  await p.locator('.mas-sec').first().locator('.labcard-wrap:has(a[href="#/reglamento"]) .pin').click();
  // Estado de la app
  await go('#/estado'); await shot('v348-estado');
  // Reglas de mi liga (Ajustes)
  await go('#/ajustes'); await p.evaluate(() => { const s = [...document.querySelectorAll('select')].find((x) => x.querySelector('option[value="anteriores"]')); s.closest('label, .field, div').scrollIntoView({ block: 'center' }); }); await shot('v348-reglas-liga');
  // Contador en la captura
  const mid = await p.evaluate(async () => { const st = await import('/js/store.js'); return (st.state.data.matches.find((x) => x.status !== 'terminado') || st.state.data.matches[0]).id; });
  await go(`#/partido/${mid}/captura`, 1300);
  await toSel('.cap-limits, .chip', 230); await shot('v348-contador');
  // Lección 2026 (jugador)
  const pid = await p.evaluate(async () => (await import('/js/store.js')).players()[0].id);
  await go(`#/ver/${pid}`, 800); await go('#/teoria/r-2026'); await shot('v348-leccion');
  await b.close();
})();
