// node tools/qa_heads.cjs [page.html] [step] — flags heads cut by the frame edge (needs window.qaHeads(t) on the page; dead.js has one)
const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require(path.join(__dirname, '../engine/node_modules/puppeteer-core'));
const ROOT = path.join(__dirname, '../engine'), PAGE = process.argv[2] || 'dead.html', STEP = +(process.argv[3] || 0.1);
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f => fs.existsSync(f));
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await puppeteer.launch({ executablePath: CHROME, headless: true, args: process.platform === 'darwin' ? [] : ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage(); await pg.goto(`http://127.0.0.1:${srv.address().port}/${PAGE}?w=270&h=480&nocap=1`); await pg.waitForFunction('window.ready', { timeout: 180000 });
  const dur = await pg.evaluate(() => window.DUR); let bad = 0;
  for (let t = 0; t < dur; t += STEP) { const hs = await pg.evaluate(t => window.qaHeads(t), +t.toFixed(2));
    for (const [n, x0, x1, y0, y1] of hs) { const inside = x1 > 0 && x0 < 1 && y1 > 0 && y0 < 1, full = x0 >= 0 && x1 <= 1 && y0 >= 0 && y1 <= 1;
      if (inside && !full) { bad++; console.log(`t=${t.toFixed(2)} ${n} head cut by the frame edge: x ${x0.toFixed(2)}…${x1.toFixed(2)} y ${y0.toFixed(2)}…${y1.toFixed(2)}`); } } }
  console.log(`checked ${Math.round(dur / STEP)} frames, ${bad} head-edge cuts`); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
