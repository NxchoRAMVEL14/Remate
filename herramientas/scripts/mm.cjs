const _path = require('path');
const SRC = process.env.REMATE_SRC || _path.resolve(__dirname, '..', '..');   // raíz del repositorio
const MAN = _path.join(SRC, 'herramientas', 'manual');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 1500 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CERR', m.text()); });
  await p.goto('http://localhost:8123/_mm.html'); await p.waitForTimeout(800); await p.screenshot({ path: '/tmp/mm.png', fullPage: true }); await b.close(); })();
