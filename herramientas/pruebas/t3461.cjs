const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { localStorage.setItem('remate.mode', 'demo'); localStorage.setItem('remate.version.vista', '3.46.1'); localStorage.setItem('remate.frase.off', '1'); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/index.html#/hoy'); await p.waitForTimeout(1200);
  const r = await p.evaluate(async () => {
    const st = await import('/js/store.js'); st.resetDemo((await import('/js/demo.js')).makeDemoData); st.saveSettings({ me_player: 'demo-p2' });
    const fv = await import('/js/views/fit.js'); const mes = await import('/js/views/fit-mes.js'); const fc = await import('/js/views/fit-comida.js');
    const me = st.getPlayer('demo-p2'); const pr = fv.profOf('demo-p2');
    const out = { bytes: st.jsonBytes(pr.data), max: st.fitMax() };
    // tope: algo enorme no se guarda
    const before = JSON.stringify(pr.data).length;
    out.bigSave = fv.saveProf('demo-p2', { junk: 'x'.repeat(40000) }, {}, { quiet: true }) === null;
    out.unchanged = JSON.stringify(fv.profOf('demo-p2').data).length === before;
    // una sola vez por sesión
    const c1 = mes.monthlyAuto(me, fc.planOf(me)), c2 = mes.monthlyAuto(me, fc.planOf(me));
    out.first = Object.keys(c1); out.second = Object.keys(c2);
    out.reviewSize = st.jsonBytes(fv.profOf('demo-p2').data.review || {});
    out.after = st.jsonBytes(fv.profOf('demo-p2').data);
    return out;
  });
  console.log(JSON.stringify(r));
  // contar guardados en 8 segundos en la pantalla de perfil (antes: se repetía)
  await p.evaluate(async () => { (await import('/js/views/mas.js')).enterSelf('demo-p2'); location.hash = '#/fit/ajustes'; }); await p.waitForTimeout(800);
  const n = await p.evaluate(async () => { const st = await import('/js/store.js'); let k = 0; const orig = st.state.data.fitProfiles; const id = setInterval(() => {}, 1000); const before = JSON.stringify(st.state.data.fitProfiles); await new Promise((res) => setTimeout(res, 6000)); clearInterval(id); return before === JSON.stringify(st.state.data.fitProfiles); });
  console.log('perfil estable 6 s:', n);
  console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
