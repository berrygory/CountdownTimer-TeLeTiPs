// Usage:
//   node render2.mjs test <outdir> <f1,f2,...>          -> scene_####.jpg + over_####.png
//   node render2.mjs stream <outprefix> <start> <end> <port> -> <prefix>_scene.mp4 + <prefix>_over.mkv
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.dirname(new URL(import.meta.url).pathname);
const [mode, out, a, b, portArg] = process.argv.slice(2);
const port = Number(portArg || (mode === 'test' ? 8140 : 8141));
const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((req, res) => { const f = path.join(root, decodeURIComponent(req.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(d); }); });
await new Promise(r => srv.listen(port, r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('console', m => { const s = m.text(); if (!s.includes('GL Driver')) console.log('[page]', s); }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${port}/www/index.html`);
await page.waitForFunction(() => window.ready === true, null, { timeout: 180000 });
console.log('plan', JSON.stringify(await page.evaluate(() => window.PLAN_INFO)));
const t0 = Date.now();
const dec = (u) => Buffer.from(u.slice(u.indexOf(',') + 1), 'base64');
if (mode === 'test') {
  fs.mkdirSync(out, { recursive: true });
  for (const n of a.split(',').map(Number)) {
    const r = await page.evaluate(async (n) => await window.renderFrame(n), n); const id = String(n).padStart(4, '0');
    fs.writeFileSync(path.join(out, `scene_${id}.jpg`), dec(r.scene)); fs.writeFileSync(path.join(out, `over_${id}.png`), dec(r.overlay));
  }
} else {
  const s = Number(a), e = Number(b);
  const ff = (args) => { const p = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'inherit'] }); return p; };
  const fs1 = ff(['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', '-pix_fmt', 'yuv444p', `${out}_scene.mp4`]);
  const fs2 = ff(['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', '30', '-i', '-', '-c:v', 'png', '-pix_fmt', 'rgba', `${out}_over.mkv`]);
  const write = (p, buf) => new Promise(res => { if (p.stdin.write(buf)) res(); else p.stdin.once('drain', res); });
  for (let n = s; n <= e; n++) {
    const r = await page.evaluate(async (n) => await window.renderFrame(n), n);
    await write(fs1, dec(r.scene)); await write(fs2, dec(r.overlay));
    if ((n - s) % 150 === 0) console.log(`[${out}] frame ${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  fs1.stdin.end(); fs2.stdin.end();
  await Promise.all([fs1, fs2].map(p => new Promise(r => p.on('close', r))));
}
await browser.close(); srv.close(); console.log('done in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
