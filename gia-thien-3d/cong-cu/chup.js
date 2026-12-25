// node chup.js <kịch bản JSON> : mở trang, chạy từng bước, chụp ảnh JPEG
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const TP = '/home/user/gt/tp/package/';
(async () => {
  const kb = JSON.parse(process.argv[2]), W = kb.w || 1280, H = kb.h || 760; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: kb.dpr || 1, hasTouch: !!kb.cham, isMobile: !!kb.cham });
  p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) console.log('[' + m.type() + ']', m.text().slice(0, 900)); }); p.on('pageerror', e => console.log('[loi]', e.stack.slice(0, 900)));
  await p.route('**/cdn.jsdelivr.net/npm/three@0.170.0/**', r => { const f = TP + r.request().url().split('three@0.170.0/')[1]; r.fulfill({ body: fs.readFileSync(f), contentType: 'text/javascript' }); }); await require('/home/user/gt/phong.js')(p);
  await p.addInitScript(() => { const s = setInterval(() => { if (window.GT) { window.GT.dung = true; } }, 5); setTimeout(() => clearInterval(s), 60000); });
  await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '*{transition:none!important}'; document.head.append(s); }));
  const t0 = Date.now(), n = t => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', t); await p.goto('http://127.0.0.1:8123/index.html' + (kb.hash ? '#' + kb.hash : '')); await p.waitForFunction(() => window.GT && window.GT.san, null, { timeout: 170000 }).catch(e => n('CHUA SAN')); n('san');
  for (const q of kb.buoc || []) { if (q.js) { const r = await p.evaluate(q.js).catch(e => 'LOI ' + e.message.slice(0, 400)); if (r !== undefined && r !== null) n(JSON.stringify(r).slice(0, 1500)); } if (q.cho) await p.waitForTimeout(q.cho); if (q.anh) { await p.screenshot({ path: q.anh, type: 'jpeg', quality: 86, timeout: 120000 }); n(q.anh); } }
  await b.close();
})();
