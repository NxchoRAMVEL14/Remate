const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.46.0'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:8123/index.html#/hoy'); await p.waitForTimeout(1200);
  const pre = await p.evaluate(async () => {
    const st = await import('/js/store.js'); st.resetDemo((await import('/js/demo.js')).makeDemoData); st.saveSettings({ me_player: 'demo-p2' });
    const fv = await import('/js/views/fit.js'); const pr = fv.profOf('demo-p2');
    // sin pesadas con composición; objetivo bajar grasa; menú viejo (de hace 2 semanas)
    for (const l of st.state.data.fitLogs.filter((x) => x.player_id === 'demo-p2' && x.kind === 'body')) st.patch('fitLogs', l.id, { data: { kg: l.data.kg } });
    const old = pr.data.menu ? { ...pr.data.menu, made: '2026-12-01', wk: '2026-11-30' } : null;
    st.patch('fitProfiles', pr.id, { data: { ...pr.data, goal: 'grasa', menu: old, review: null, fatGoal: null, kcalAdj: 0, rate: 'normal' } });
    (await import('/js/views/mas.js')).enterSelf('demo-p2');
    return { nutri: !!pr.data.nutri, hadMenu: !!old };
  });
  console.log('pre', JSON.stringify(pre));
  await p.evaluate(() => { location.hash = '#/fit'; }); await p.waitForTimeout(1200);
  let t = await p.locator('main').innerText();
  console.log('pendiente:', (t.match(/Revisión de [a-z]+/) || ['NO'])[0], '| botones:', await p.locator('main button:has-text("Aviso cada día 1")').count());
  let m = await p.evaluate(async () => { const fv = await import('/js/views/fit.js'); const d = fv.profOf('demo-p2').data; return { wk: d.menu?.wk, made: d.menu?.made, auto: d.menu?.auto, kcal: d.menu?.kcal }; });
  console.log('menú auto:', JSON.stringify(m));
  // mes pasado y hoy, con composición
  await p.evaluate(async () => {
    const fv = await import('/js/views/fit.js'); const today = (await import('/js/util.js')).todayStr(); const addDays = (await import('/js/util.js')).addDays;
    fv.upsertDay('demo-p2', 'body', addDays(today, -31), { kg: 106.85, grasa: 32, ffm: 72.66, smm: 38.2, visc: 22 });
    fv.upsertDay('demo-p2', 'body', today, { kg: 105.85, grasa: 31.7, ffm: 72.31, smm: 38, visc: 21, bmr: 2109 });
    location.hash = '#/fit/comida'; });
  await p.waitForTimeout(400); await p.evaluate(() => { location.hash = '#/fit'; }); await p.waitForTimeout(1000);
  t = await p.locator('main').innerText();
  console.log('revisión:', (t.match(/Tu revisión de[\s\S]{0,700}/) || ['NO'])[0].replace(/\n/g, ' | '));
  await p.locator('main button:has-text("20% ·")').first().click(); await p.waitForTimeout(500);
  t = await p.locator('main').innerText(); console.log('meta:', (t.match(/Peso meta[^\n]*\n[^\n]*\n[^\n]*/) || ['NO'])[0].replace(/\n/g, ' | '));
  m = await p.evaluate(async () => { const fv = await import('/js/views/fit.js'); const d = fv.profOf('demo-p2').data; return { review: d.review?.month, notes: d.review?.notes, menuMade: d.menu?.made, fatGoal: d.fatGoal }; });
  console.log('guardado:', JSON.stringify(m));
  // Comida → Mi plan y Menú
  await p.evaluate(() => { location.hash = '#/fit/comida'; }); await p.waitForTimeout(900);
  console.log('plan tiene revisión:', /Tu revisión de/.test(await p.locator('main').innerText()));
  await p.evaluate(() => { location.hash = '#/fit/menu'; }); await p.waitForTimeout(900);
  console.log('menú:', ((await p.locator('main').innerText()).match(/Menú de [a-z]+, semana \d[^\n]*/) || ['NO'])[0]);
  // escenario: perdió músculo → baja ritmo
  const adj = await p.evaluate(async () => {
    const mes = await import('/js/views/fit-mes.js');
    const prev = { day: '2026-11-21', kg: 108, ffm: 74, fatKg: 34 }, now = { day: '2026-12-21', kg: 105.85, ffm: 72.31, fatKg: 33.54 };
    return [mes.monthAdjust('grasa', prev, now, { rate: 'normal' }), mes.monthAdjust('grasa', { ...prev, kg: 105.9, ffm: 72.2, fatKg: 33.7 }, now, { kcalAdj: 0 }), mes.monthAdjust('musculo', { ...prev, kg: 106.5, ffm: 72.3, fatKg: 34.2 }, now, {})];
  });
  console.log('ajustes:', JSON.stringify(adj));
  // lector con el texto de su captura
  const fs = require('fs'); const txt = fs.readFileSync('/tmp/ocr/a28ddadd-image.jpg.txt', 'utf8');
  console.log('lector:', JSON.stringify(await p.evaluate(async (txt) => (await import('/js/views/fit-bascula.js')).parseScale(txt), txt)));
  // calendario mensual
  await p.evaluate(() => { location.hash = '#/fit/comida'; }); await p.waitForTimeout(700);
  await p.locator('main button:has-text("Aviso cada día 1")').first().click(); await p.waitForTimeout(400);
  const g = p.locator('dialog.sheet[open] a:has-text("Google Calendar")');
  if (await g.count()) { const u = new URL(await g.getAttribute('href')); console.log('cal:', u.searchParams.get('text'), u.searchParams.get('recur'), u.searchParams.get('dates')); }
  console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
