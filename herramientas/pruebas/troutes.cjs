const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
// Recorre todas las rutas como entrenador y como jugador (vista previa y su propio perfil), con subpestañas comunes.
const { chromium } = require('playwright');
const R = 'buscar estado hoy jugadores sesiones ejercicios ruta ajustes ayuda novedades partidos lab reportes mas casa mejoras pruebas temporada cero alineaciones avisos radar comparar teoria aprende pizarra panel lesiones scout torneo rivales gym medir entrenos carga tecnica azar fit perfiles conoceme inicio reglamento'.split(' ');
const EXTRA = ['#/ruta/retos', '#/ruta/ranking', '#/fit/rutina', '#/fit/cardio', '#/fit/comida', '#/fit/progreso', '#/fit/ajustes', '#/fit/editar', '#/fit/menu', '#/gym/historial', '#/jugador/demo-p2', '#/jugador/demo-p1', '#/imprimir/gym'];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.44.0'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(`${p.url().split('#')[1]}: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error') errs.push(`${p.url().split('#')[1]}: console ${m.text()}`); });
  await p.goto('http://localhost:8123/index.html#/hoy'); await p.waitForTimeout(1200);
  await p.evaluate(async () => { const st = await import('/js/store.js'); st.resetDemo((await import('/js/demo.js')).makeDemoData); st.saveSettings({ me_player: 'demo-p2' }); });
  let fails = 0, n = 0;
  const visit = async (who) => { for (const r of [...R.map((x) => `#/${x}`), ...EXTRA]) { await p.evaluate((r) => { location.hash = r; }, r); await p.waitForTimeout(350); n++; const t = await p.locator('main').innerText().catch(() => ''); if (/No se pudo abrir|Algo salió mal/.test(t)) { fails++; console.log('FALLA', who, r); } } };
  await visit('coach');
  await p.evaluate(async () => { location.hash = '#/ver/demo-p1'; }); await p.waitForTimeout(800); await visit('preview-p1');
  await p.evaluate(async () => { (await import('/js/views/mas.js')).enterSelf('demo-p2'); }); await p.waitForTimeout(800); await visit('self-p2');
  console.log(`rutas: ${n}, fallas: ${fails}`); console.log('ERRORS', JSON.stringify([...new Set(errs)].slice(0, 15)));
  await b.close();
})();
