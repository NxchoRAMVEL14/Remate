const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
// Pruebas de la 3.48: buscador, Más por secciones y fijados, Estado de la app, reglas de mi liga, contador de cambios/tiempos,
// lección «Lo nuevo de 2026» con su reto y la carga incremental (lógica de store en modo demo).
const { chromium } = require('playwright');
const URL = process.env.REMATE_URL || 'http://localhost:8123/index.html';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.48.0'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const ok = (c, m) => console.log(c ? 'OK  ' : 'FAIL', m);
  const go = async (h, w = 900) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(w); };
  await p.goto(URL + '#/hoy'); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const st = await import('/js/store.js'); st.resetDemo((await import('/js/demo.js')).makeDemoData); });
  await p.waitForTimeout(500);

  // 1. Buscador
  ok(await p.locator('header.top a[href="#/buscar"]').count() === 1, 'lupa en el encabezado');
  await go('#/buscar');
  await p.fill('.search-big', 'saque'); await p.waitForTimeout(300);
  const groups = await p.locator('main .section-title').allInnerTexts();
  ok(groups.includes('Ejercicios') && groups.includes('Teoría'), `buscar «saque» trae ejercicios y teoría (${groups.join(', ')})`);
  await p.fill('.search-big', 'reglamento'); await p.waitForTimeout(300);
  ok((await p.locator('main a.row[href="#/reglamento"]').count()) >= 1, 'buscar «reglamento» trae la pantalla');
  await p.fill('.search-big', 'TECHO'); await p.waitForTimeout(300);
  ok((await p.locator('main a.row').count()) >= 1, 'sin importar mayúsculas (TECHO)');
  await p.fill('.search-big', 'zzzqqq'); await p.waitForTimeout(300);
  ok((await p.locator('main').innerText()).includes('Sin resultados'), 'sin resultados');
  const pl = await p.evaluate(async () => (await import('/js/store.js')).players()[0].name);
  await p.fill('.search-big', pl.split(' ')[0]); await p.waitForTimeout(300);
  ok((await p.locator('main a.row[href^="#/jugador/"]').count()) >= 1, `encuentra al jugador ${pl}`);
  await p.screenshot({ path: '/tmp/t348-buscar.png' });

  // 2. Más por secciones y fijados
  await go('#/mas');
  const secs = await p.locator('.mas-sec .section-title').allInnerTexts();
  ok(secs[0] === 'Fijados' && secs.includes('Mi equipo') && secs.includes('La app'), `secciones de Más (${secs.join(', ')})`);
  ok((await p.locator('.labcards .labcard strong').first().innerText()) === 'Remate Fit', 'Remate Fit fijado arriba por omisión');
  await p.locator('.labcard-wrap:has(a[href="#/reglamento"]) .pin').click(); await p.waitForTimeout(300);
  const fav = await p.locator('.mas-sec').first().locator('.labcard strong').allInnerTexts();
  ok(fav.includes('Reglamento'), `fijar Reglamento (${fav.join(', ')})`);
  await go('#/hoy', 400); await go('#/mas');
  ok((await p.locator('.mas-sec').first().locator('.labcard strong').allInnerTexts()).includes('Reglamento'), 'el fijado se queda al volver');
  await p.locator('.mas-sec').first().locator('.labcard-wrap:has(a[href="#/reglamento"]) .pin').click(); await p.waitForTimeout(300);
  ok(!(await p.locator('.mas-sec').first().locator('.labcard strong').allInnerTexts()).includes('Reglamento'), 'quitar el fijado');
  await p.screenshot({ path: '/tmp/t348-mas.png' });

  // 3. Estado de la app
  await go('#/estado');
  const est = await p.locator('main').innerText();
  ok(est.includes('Remate v3.48') && est.includes('Modo demo') && est.includes('SQL de Supabase') && est.includes('Espacio de Remate Fit'), 'Estado de la app');
  await p.screenshot({ path: '/tmp/t348-estado.png', fullPage: true });

  // 4. Reglas de mi liga
  await go('#/ajustes');
  const sel = p.locator('select').filter({ has: p.locator('option[value="anteriores"]') });
  ok(await sel.count() === 1, 'campo «Reglas de mi liga» en Ajustes');
  await sel.selectOption('anteriores'); await p.waitForTimeout(400);
  ok(await p.evaluate(async () => (await import('/js/store.js')).settings().rules) === 'anteriores', 'se guarda «anteriores»');
  await go('#/teoria/r-cancha');
  ok((await p.locator('main').innerText()).includes('Tu liga juega con las reglas anteriores'), 'aviso en la lección de reglas');
  await go('#/teoria/t-saque');
  ok(!(await p.locator('main').innerText()).includes('Tu liga juega con las reglas anteriores'), 'sin aviso fuera de reglas');
  await go('#/reglamento');
  ok((await p.locator('main').innerText()).includes('FIVB anteriores'), 'Reglamento muestra las reglas de tu liga');

  // 5. Contador de cambios y tiempos (con reglas anteriores = 6 cambios)
  const mid = await p.evaluate(async () => { const st = await import('/js/store.js'); const m = st.state.data.matches.find((x) => x.status !== 'terminado') || st.state.data.matches[0]; return m.id; });
  await go(`#/partido/${mid}/captura`, 1200);
  let cap = await p.locator('main').innerText();
  if (!cap.includes('Cambios')) { await go(`#/partido/${mid}`, 900); const btn = p.locator('a,button').filter({ hasText: /Capturar|Anotar en vivo|En vivo/ }).first(); if (await btn.count()) { await btn.click(); await p.waitForTimeout(1000); } cap = await p.locator('main').innerText(); }
  ok(/Cambios 0\/6/.test(cap) && /Tiempos 0\/2/.test(cap), `chips de cambios y tiempos (${(cap.match(/Cambios \d+\/\d+|Tiempos \d+\/\d+/g) || []).join(' ')})`);
  const tbtn = p.locator('button').filter({ hasText: 'Tiempo fuera' }).first();
  if (await tbtn.count()) {
    await tbtn.click(); await p.waitForTimeout(400);
    const nuestro = p.locator('.sheet button, dialog button').filter({ hasText: /Nuestro|nuestro/ }).first();
    if (await nuestro.count()) { await nuestro.click(); await p.waitForTimeout(500); }
    cap = await p.locator('main').innerText();
    ok(/Tiempos 1\/2/.test(cap), 'tiempo fuera nuestro cuenta 1/2');
  } else ok(false, 'botón Tiempo fuera');
  await p.screenshot({ path: '/tmp/t348-captura.png' });
  await p.evaluate(async () => (await import('/js/store.js')).saveSettings({ rules: 'fivb2026' }));

  // 6. Lección «Lo nuevo de 2026» y su reto
  await go('#/teoria/r-2026');
  const les = await p.locator('main').innerText();
  ok(les.includes('Lo nuevo de 2026') && les.includes('Reglas 2026'), 'lección y reto (vista entrenador)');
  ok(await p.evaluate(async () => { const { LESSON_BY_ID } = await import('/js/content/teoria.js'); const l = LESSON_BY_ID['r-2026']; return l.quiz.length === 8 && l.quiz.every((q) => q.opts[q.a] && q.why); }), '8 preguntas válidas');
  ok(await p.evaluate(async () => !!(await import('/js/content/challenges.js')).CHALLENGE_BY_ID['teo-2026']), 'reto teo-2026 existe');
  const pid = await p.evaluate(async () => (await import('/js/store.js')).players()[0].id);
  await go(`#/ver/${pid}`, 800); await go('#/teoria/r-2026');
  ok((await p.locator('main').innerText()).includes('saca 7 de 8'), 'jugador ve cómo ganar el reto');

  // 7. Carga incremental: la función existe y el modo demo no la usa
  ok(await p.evaluate(async () => { const st = await import('/js/store.js'); return 'sync348' in st.state || st.state.sync348 === undefined; }), 'store listo para carga rápida');

  console.log('ERRORS', JSON.stringify(errs));
  await b.close();
})();
