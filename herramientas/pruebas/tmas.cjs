const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.46.2'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/index.html#/mas'); await p.waitForTimeout(1500);
  console.log('primero:', await p.locator('.labcards .labcard strong').first().innerText());
  await p.screenshot({ path: '/tmp/mas.png' }); console.log('ERRORS', JSON.stringify(errs)); await b.close(); })();
