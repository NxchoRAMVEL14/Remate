const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.44.0'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:8123/index.html#/hoy'); await p.waitForTimeout(1200);
  await p.evaluate(async () => { const st = await import('/js/store.js'); st.resetDemo((await import('/js/demo.js')).makeDemoData); st.saveSettings({ weekly_retos: [] });
    const d = new Date(); d.setDate(d.getDate() - 1); const y = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const s = st.state.data.sessions.find((x) => x.status === 'hecha' && (x.plan || []).length > 3);
    st.patch('sessions', s.id, { session_date: y, plan: s.plan.map((b, i) => ({ ...b, res: i % 2 ? { T: 'ok' } : { T: 'reg' } })) }); });
  await p.evaluate(() => { location.hash = '#/ver/demo-p2'; }); await p.waitForTimeout(1200);
  const t = await p.locator('main').innerText();
  console.log('rachas', /Tus rachas/.test(t), 'grupo', /Cómo le fue/.test(t), 'reto', /Tu reto de la semana/.test(t));
  await p.evaluate(() => { location.hash = '#/fit'; }); await p.waitForTimeout(1200);
  const f = await p.locator('main').innerText(); console.log('fit semana', /Tu semana: carga y saltos/.test(f), 'pierna', /toca pierna/.test(f));
  await p.evaluate(async () => { (await import('/js/store.js')).state.viewAs = null; location.hash = '#/ruta/retos'; }); await p.waitForTimeout(900);
  const tog = p.locator('button:has-text("Apagar el reto automático")'); console.log('toggle', await tog.count());
  console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
