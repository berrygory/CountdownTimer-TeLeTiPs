// Usage: node render.mjs <outdir> <frames comma list or a-b range>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright'); // global or local install
const root = path.dirname(new URL(import.meta.url).pathname);
const [outDir, spec = '0-299'] = process.argv.slice(2);
const frames = spec.includes('-') && !spec.includes(',') ? (([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))(spec.split('-').map(Number)) : spec.split(',').map(Number);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.mjs': 'text/javascript' };
const srv = http.createServer((req, res) => { const f = path.join(root, decodeURIComponent(req.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(d); }); });
await new Promise(r => srv.listen(8137, r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('console', m => console.log('[page]', m.text())); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto('http://localhost:8137/www/index.html');
await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
fs.mkdirSync(outDir, { recursive: true });
const t0 = Date.now();
for (const n of frames) {
  const r = await page.evaluate(async (n) => await window.renderFrame(n), n);
  const id = String(n).padStart(4, '0');
  fs.writeFileSync(path.join(outDir, `scene_${id}.png`), Buffer.from(r.scene.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(outDir, `over_${id}.png`), Buffer.from(r.overlay.split(',')[1], 'base64'));
  if (n % 20 === 0) console.log('frame', n, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
await browser.close(); srv.close(); console.log('done', frames.length, 'frames in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
