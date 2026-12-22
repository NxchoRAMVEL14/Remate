const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
const { chromium } = require('playwright');
const OUT = `${MAN}/img/`;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-MX', timezoneId: 'America/Mexico_City', reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.45.0'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage();
  await p.goto('http://localhost:8123/index.html#/hoy'); await p.waitForTimeout(1200);
  await p.evaluate(async () => { const st = await import('/js/store.js'); st.resetDemo((await import('/js/demo.js')).makeDemoData); st.saveSettings({ me_player: 'demo-p2' }); (await import('/js/views/mas.js')).enterSelf('demo-p2'); });
  await p.waitForTimeout(800); await p.evaluate(() => { location.hash = '#/fit/rutina'; }); await p.waitForTimeout(1000);
  await p.locator('main button:has-text("Agregar al calendario")').first().click(); await p.waitForTimeout(600);
  await p.addStyleTag({ content: '.sync,#toast{display:none!important}' });
  await p.evaluate(() => { const s = document.querySelector('dialog.sheet[open] .sheet-body') || document.querySelector('dialog.sheet[open]'); s.scrollTop = 0; });
  await p.screenshot({ path: OUT + 'fit-cal.png' });
  await p.evaluate(() => { const s = document.querySelector('dialog.sheet[open] .sheet-body') || document.querySelector('dialog.sheet[open]'); s.scrollTop = s.scrollHeight; });
  await p.waitForTimeout(300); await p.screenshot({ path: OUT + 'fit-cal-2.png' });
  await b.close(); console.log('ok');
})();
