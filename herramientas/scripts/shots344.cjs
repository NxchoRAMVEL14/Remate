const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
const { chromium } = require('playwright');
const OUT = `${MAN}/img/`;
const hideCss = '.sync{display:none!important} #toast{display:none!important} .unseen,.upd-banner,.update-note{display:none!important}';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-MX', timezoneId: 'America/Mexico_City', reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.44.0'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  const shot = async (n, wait = 600) => { await p.mouse.move(2, 2); await p.waitForTimeout(wait); await p.addStyleTag({ content: hideCss }); await p.screenshot({ path: OUT + n + '.png' }); console.log('ok', n); };
  const toText = async (t, off = 70, sel = 'main') => { await p.evaluate(([t, off, sel]) => { const el = [...document.querySelectorAll(`${sel} h2, ${sel} h3, ${sel} h4, ${sel} summary, ${sel} .label, ${sel} strong`)].find((x) => x.textContent.trim().startsWith(t)); el.scrollIntoView({ block: 'start' }); (el.closest('.sheet-body') || window).scrollBy(0, -off); }, [t, off, sel]); await p.waitForTimeout(300); };
  await p.goto('http://localhost:8123/index.html#/hoy'); await p.waitForTimeout(1200);
  await p.evaluate(async () => {
    const st = await import('/js/store.js'); st.resetDemo((await import('/js/demo.js')).makeDemoData); st.saveSettings({ me_player: 'demo-p2' });
    const fit = await import('/js/content/fit.js'); const fv = await import('/js/views/fit.js');
    const r = fit.buildFit(fv.profOf('demo-p2').data, 2), d0 = new Date(), iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const mon = new Date(d0); mon.setDate(d0.getDate() - ((d0.getDay() + 6) % 7));
    r.days.slice(0, 2).forEach((day, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); if (iso(d) > iso(d0)) return;
      st.add('fitLogs', { player_id: 'demo-p2', kind: 'gym', day: iso(d), data: { key: day.key, name: day.name, minutes: day.min, rpe: 7, sets: day.items.map((rx) => ({ ex: rx.ex, s: Array.from({ length: rx.sets }, () => [30, 10]) })) } }); });
    (await import('/js/views/mas.js')).enterSelf('demo-p2');
  });
  await p.waitForTimeout(900);
  await p.evaluate(() => { location.hash = '#/fit'; }); await p.waitForTimeout(1200);
  await p.evaluate(() => { const s = [...document.querySelectorAll('main summary')].find((x) => x.textContent.startsWith('Músculos del día')); s.parentElement.open = true; }); await p.waitForTimeout(300);
  await toText('Músculos del día', 150); await shot('mm-hoy');
  await p.evaluate(() => { location.hash = '#/fit/rutina'; }); await p.waitForTimeout(1000);
  await p.locator('button[role=tab]:has-text("Lo que llevas")').first().click(); await p.waitForTimeout(300);
  await toText('Series por semana de cada músculo', 80); await shot('mm-semana');
  await p.evaluate(() => { location.hash = '#/fit/ajustes'; }); await p.waitForTimeout(900);
  const zone = (n) => p.locator(`main [aria-label="Zonas de enfoque"] button:has-text("${n}")`);
  await zone('Hombros').click(); await zone('Espalda').click();
  await toText('Zonas de enfoque', 240); await shot('mm-enfoque');
  await p.locator('main button:has-text("Guardar")').first().click(); await p.waitForTimeout(1000); await shot('mm-listo');
  await p.locator('dialog.sheet[open] button:has-text("Empieza tu plan")').click(); await p.waitForTimeout(800);
  await p.evaluate(() => { location.hash = '#/fit/rutina'; }); await p.waitForTimeout(900);
  await p.evaluate(() => window.scrollTo(0, 0)); await toText('Cambia cada semana', 80).catch(() => {}); await shot('mm-rutina-enfoque');
  await p.evaluate(() => { location.hash = '#/fit/progreso'; }); await p.waitForTimeout(1000);
  for (const k of ['Gym']) { const tb = p.locator(`main button:has-text("${k}")`); if (await tb.count()) { await tb.first().click(); await p.waitForTimeout(500); } }
  await toText('Puntaje de fuerza', 80); await shot('mm-puntaje');
  await p.evaluate(() => { location.hash = '#/gym'; }); await p.waitForTimeout(1000);
  await p.evaluate(async () => { const st = await import('/js/store.js'); const g = await import('/js/views/gym.js'); });
  await toText('Tu semana por músculo', 80); await shot('mm-gym');
  await p.evaluate(() => { const s = [...document.querySelectorAll('main summary')].find((x) => x.textContent.startsWith('Músculos de este día')); s.parentElement.open = true; s.scrollIntoView({ block: 'start' }); window.scrollBy(0, -80); }); await shot('mm-gym-dia');
  await b.close();
})();
