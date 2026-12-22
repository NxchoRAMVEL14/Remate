const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.45.0'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:8123/index.html#/hoy'); await p.waitForTimeout(1200);
  await p.evaluate(async () => { const st = await import('/js/store.js'); st.resetDemo((await import('/js/demo.js')).makeDemoData); st.saveSettings({ me_player: 'demo-p2' }); (await import('/js/views/mas.js')).enterSelf('demo-p2'); });
  await p.waitForTimeout(800);
  for (const plan of ['auto', 'rota']) {
    await p.evaluate(async (plan) => { const fv = await import('/js/views/fit.js'); const st = await import('/js/store.js'); const pr = fv.profOf('demo-p2'); st.patch('fitProfiles', pr.id, { data: { ...pr.data, plan } }); location.hash = '#/fit/rutina'; }, plan);
    await p.waitForTimeout(900);
    await p.locator('main button:has-text("Agregar al calendario")').first().click(); await p.waitForTimeout(500);
    const sh = p.locator('dialog.sheet[open]');
    console.log(plan, 'sheet:', (await sh.innerText()).replace(/\n/g, ' | ').slice(0, 420));
    const g = sh.locator('a:has-text("en Google")'); console.log(' google btns:', await g.count());
    if (await g.count()) { const u = new URL(await g.first().getAttribute('href')); console.log(' url:', u.searchParams.get('text'), u.searchParams.get('recur'), u.searchParams.get('dates'), '\n  details:', (u.searchParams.get('details') || '').split('\n').slice(0, 3).join(' / ')); }
    const [dl] = await Promise.all([p.waitForEvent('download'), sh.locator('button.primary').first().click()]);
    const fs = require('fs'); const path = await dl.path(); const ics = fs.readFileSync(path, 'utf8');
    console.log(' ics:', dl.suggestedFilename(), (ics.match(/BEGIN:VEVENT/g) || []).length, 'eventos;', (ics.match(/RRULE:[^\r\n]*/) || [''])[0]);
    await sh.locator('button:has-text("Listo")').last().click().catch(() => {}); await p.waitForTimeout(300);
  }
  console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
