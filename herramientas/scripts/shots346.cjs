const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
const { chromium } = require('playwright');
const OUT = `${MAN}/img/`;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-MX', timezoneId: 'America/Mexico_City', reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.46.0'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  const css = '.sync,#toast{display:none!important}';
  const shot = async (n) => { await p.mouse.move(2, 2); await p.waitForTimeout(500); await p.addStyleTag({ content: css }); await p.screenshot({ path: OUT + n + '.png' }); console.log('ok', n); };
  const toText = async (t, off = 80) => { await p.evaluate(([t, off]) => { const el = [...document.querySelectorAll('main h2, main h3, main p, main label')].find((x) => x.textContent.trim().startsWith(t)); el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -off); }, [t, off]); await p.waitForTimeout(300); };
  await p.goto('http://localhost:8123/index.html#/hoy'); await p.waitForTimeout(1200);
  await p.evaluate(async () => {
    const st = await import('/js/store.js'); st.resetDemo((await import('/js/demo.js')).makeDemoData); st.saveSettings({ me_player: 'demo-p2' });
    const fv = await import('/js/views/fit.js'); const pr = fv.profOf('demo-p2');
    for (const l of st.state.data.fitLogs.filter((x) => x.player_id === 'demo-p2' && x.kind === 'body')) st.patch('fitLogs', l.id, { data: { kg: l.data.kg } });
    st.patch('fitProfiles', pr.id, { data: { ...pr.data, goal: 'grasa', review: null, fatGoal: null } });
    (await import('/js/views/mas.js')).enterSelf('demo-p2');
  });
  await p.evaluate(() => { location.hash = '#/fit'; }); await p.waitForTimeout(1200);
  await toText('Revisión de', 150); await shot('mes-pendiente');
  await p.evaluate(async () => {
    const fv = await import('/js/views/fit.js'); const u = await import('/js/util.js'); const today = u.todayStr();
    fv.upsertDay('demo-p2', 'body', u.addDays(today, -31), { kg: 106.85, grasa: 32, ffm: 72.66, smm: 38.2, visc: 22 });
    fv.upsertDay('demo-p2', 'body', today, { kg: 105.85, grasa: 31.7, ffm: 72.31, smm: 38, visc: 21, bmr: 2109 });
    location.hash = '#/fit/comida'; });
  await p.waitForTimeout(300); await p.evaluate(() => { location.hash = '#/fit'; }); await p.waitForTimeout(1000);
  await toText('Tu revisión de', 150); await shot('mes-revision');
  await p.locator('main button:has-text("20% ·")').first().click(); await p.waitForTimeout(600);
  await toText('Tu revisión de', 150); await p.evaluate(() => window.scrollBy(0, 330)); await shot('mes-meta');
  await p.evaluate(() => { location.hash = '#/fit/menu'; }); await p.waitForTimeout(1000); await p.evaluate(() => window.scrollTo(0, 0)); await shot('mes-menu');
  await b.close();
})();
