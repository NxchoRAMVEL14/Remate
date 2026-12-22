const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.44.0'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:8123/index.html#/hoy'); await p.waitForTimeout(1200);
  await p.evaluate(async () => { const st = await import('/js/store.js'); st.resetDemo((await import('/js/demo.js')).makeDemoData); st.saveSettings({ me_player: 'demo-p2' }); (await import('/js/views/mas.js')).enterSelf('demo-p2'); });
  await p.waitForTimeout(900);
  await p.evaluate(() => { location.hash = '#/fit'; }); await p.waitForTimeout(1200);
  let t = await p.locator('main').innerText();
  console.log('hoy mapa:', (t.match(/Músculos del día[^\n]*/) || ['NO'])[0]);
  console.log('svg zonas d1:', await p.locator('main .mm-z.mm-d1').count(), 'd2:', await p.locator('main .mm-z.mm-d2').count());
  await p.evaluate(() => { location.hash = '#/fit/rutina'; }); await p.waitForTimeout(900);
  t = await p.locator('main').innerText();
  console.log('rutina semana:', /Series por semana de cada músculo/.test(t), 'ok/low/hi:', await p.locator('main .mm-z.mm-ok').count(), await p.locator('main .mm-z.mm-low').count(), await p.locator('main .mm-z.mm-hi').count());
  await p.locator('button[role=tab]:has-text("Lo que llevas")').first().click(); await p.waitForTimeout(300);
  console.log('llevas ok/low:', await p.locator('main .mm-z.mm-ok').count(), await p.locator('main .mm-z.mm-low').count(), (await p.locator('main').innerText()).includes('Series que registraste'));
  console.log('mapas de día en rutina:', await p.locator('main summary:has-text("Músculos de este día")').count());
  // Perfil: zonas de enfoque
  await p.evaluate(() => { location.hash = '#/fit/ajustes'; }); await p.waitForTimeout(900);
  const zone = (n) => p.locator(`main [aria-label="Zonas de enfoque"] button:has-text("${n}")`);
  await zone('Hombros').click(); await zone('Espalda').click(); await zone('Pecho').click(); await p.waitForTimeout(300);
  console.log('pressed:', await p.locator('main [aria-label="Zonas de enfoque"] button[aria-pressed=true]').count(), 'toast:', await p.locator('#toast').innerText().catch(() => ''));
  await p.locator('main button:has-text("Guardar")').first().click(); await p.waitForTimeout(900);
  const sh = p.locator('dialog.sheet[open]');
  console.log('sheet:', (await sh.innerText().catch(() => 'NO')).replace(/\n/g, ' | ').slice(0, 300));
  await sh.locator('button:has-text("Empieza tu plan")').click(); await p.waitForTimeout(800);
  t = await p.locator('main').innerText();
  console.log('nota enfoque:', (t.match(/Zonas de enfoque:[^\n]*/) || ['NO'])[0], '| chips enfoque:', (t.match(/enfoque: /g) || []).length);
  const focus = await p.evaluate(async () => { const f = await import('/js/views/fit.js'); return f.profOf('demo-p2').data.focus; }); console.log('focus guardado:', JSON.stringify(focus));
  // Progreso: puntaje
  await p.evaluate(() => { location.hash = '#/fit/progreso'; }); await p.waitForTimeout(1000);
  for (const k of ['Gym', 'Fuerza']) { const tb = p.locator(`main button:has-text("${k}")`); if (await tb.count()) { await tb.first().click(); await p.waitForTimeout(400); break; } }
  t = await p.locator('main').innerText();
  console.log('puntaje:', (t.match(/Puntaje de fuerza[\s\S]{0,260}/) || ['NO'])[0].replace(/\n/g, ' | '));
  // gym del equipo (jugador)
  await p.evaluate(() => { location.hash = '#/gym'; }); await p.waitForTimeout(1000);
  t = await p.locator('main').innerText();
  console.log('gym equipo:', /Tu semana por músculo/.test(t), 'dias con mapa:', await p.locator('main summary:has-text("Músculos de este día")').count(), (t.match(/Músculos de este día[^\n]*/) || [''])[0]);
  await p.locator('button[role=tab]:has-text("Lo que llevas")').first().click().catch(() => {}); await p.waitForTimeout(300);
  console.log('gym llevas ok/low/hi:', await p.locator('main .mm-z.mm-ok').count(), await p.locator('main .mm-z.mm-low').count(), await p.locator('main .mm-z.mm-hi').count());
  // primera vez: sin perfil
  await p.evaluate(async () => { const st = await import('/js/store.js'); const pr = st.state.data.fitProfiles.find((x) => x.player_id === 'demo-p2'); st.remove('fitProfiles', pr.id); location.hash = '#/fit'; }); await p.waitForTimeout(900);
  console.log('first time:', /Bienvenido a Remate Fit/.test(await p.locator('main').innerText()));
  await p.locator('main button:has-text("Armar mi rutina")').click(); await p.waitForTimeout(900);
  console.log('sheet 1a vez:', /Tu plan está listo/.test(await p.locator('dialog.sheet[open]').innerText().catch(() => '')));
  for (const r of ['#/fit/cardio', '#/fit/comida', '#/fit/progreso', '#/fit/editar']) { await p.evaluate((r) => { location.hash = r; }, r); await p.waitForTimeout(500); if (/No se pudo abrir/.test(await p.locator('main').innerText())) console.log('FALLA', r); }
  await p.evaluate(async () => { (await import('/js/store.js')).state.viewAs = null; }); 
  for (const r of ['#/hoy', '#/gym', '#/fit', '#/jugadores', '#/carga']) { await p.evaluate((r) => { location.hash = r; }, r); await p.waitForTimeout(500); if (/No se pudo abrir/.test(await p.locator('main').innerText())) console.log('FALLA', r); }
  console.log('ERRORS', JSON.stringify(errs));
  await b.close();
})();
