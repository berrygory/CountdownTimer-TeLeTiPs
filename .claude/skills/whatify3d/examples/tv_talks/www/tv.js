// CRT screen painter (1024x768 canvas texture on the TV).
import { drawVisitor } from './people.js';
export const TW = 1024, TH = 768;
const RED = '#ff2d2a', RED_DIM = 'rgba(255,45,42,0.45)';
export function rng(seed) { let s = (seed * 2654435761) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const nz = document.createElement('canvas'); nz.width = 320; nz.height = 240;
const nctx = nz.getContext('2d'); const nimg = nctx.createImageData(320, 240);
// Streaky horizontal TV static (matches the reference: white dashes on black).
export function paintStatic(ctx, seed, amt = 1) {
  const r = rng(seed), d = nimg.data;
  for (let y = 0; y < 240; y++) {
    let x = 0; const rowGain = 0.7 + 0.3 * r();
    while (x < 320) {
      const len = 1 + Math.floor(r() * r() * 16), on = r() < 0.42;
      const v = on ? Math.floor((150 + 105 * r()) * rowGain) : Math.floor(r() * 30);
      for (let k = 0; k < len && x < 320; k++, x++) { const i = (y * 320 + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    }
  }
  nctx.putImageData(nimg, 0, 0);
  ctx.save(); ctx.globalAlpha = amt; ctx.imageSmoothingEnabled = true; ctx.drawImage(nz, 0, 0, TW, TH); ctx.restore();
}

// The normal cartoon show playing at the start (t = show time; freezes by holding t).
export function paintShow(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, TH); g.addColorStop(0, '#5ec2ff'); g.addColorStop(1, '#bfe9ff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, TW, TH);
  ctx.fillStyle = '#ffffff';
  for (const [cx, cy, s] of [[200, 160, 1], [700, 120, 1.3], [980, 220, 0.9]]) {
    const x = ((cx + t * 40 * s) % (TW + 300)) - 150;
    ctx.beginPath(); ctx.arc(x, cy, 50 * s, 0, 7); ctx.arc(x + 55 * s, cy - 20 * s, 60 * s, 0, 7); ctx.arc(x + 115 * s, cy, 48 * s, 0, 7); ctx.fill();
  }
  // sun with face
  ctx.save(); ctx.translate(850, 150); ctx.rotate(t * 0.6);
  ctx.fillStyle = '#ffd23f'; for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.fillRect(70, -10, 40, 20); }
  ctx.restore();
  ctx.beginPath(); ctx.arc(850, 150, 72, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#2b2320'; ctx.stroke();
  ctx.fillStyle = '#2b2320'; ctx.beginPath(); ctx.arc(825, 135, 8, 0, 7); ctx.arc(875, 135, 8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(850, 160, 28, 0.2, Math.PI - 0.2); ctx.stroke();
  // hills
  ctx.fillStyle = '#4fc26b'; ctx.beginPath(); ctx.moveTo(0, 560); ctx.quadraticCurveTo(260, 420, 520, 560); ctx.quadraticCurveTo(780, 450, TW, 560); ctx.lineTo(TW, TH); ctx.lineTo(0, TH); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#2b2320'; ctx.stroke();
  // bouncing character
  const by = 470 - Math.abs(Math.sin(t * 3.2)) * 190, bx = 380 + Math.sin(t * 1.1) * 160, sq = 1 + 0.15 * Math.max(0, Math.cos(t * 6.4));
  ctx.save(); ctx.translate(bx, by); ctx.scale(sq, 1 / sq);
  ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fillStyle = '#ff8a3d'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-22, -12, 18, 0, 7); ctx.arc(22, -12, 18, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#2b2320'; ctx.beginPath(); ctx.arc(-19, -10, 8, 0, 7); ctx.arc(25, -10, 8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 18, 24, 0.15, Math.PI - 0.15); ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
  ctx.font = '900 54px Montserrat'; ctx.textAlign = 'left'; ctx.lineWidth = 8; ctx.strokeStyle = '#2b2320'; ctx.strokeText('BOUNCY!', 40, 80); ctx.fillStyle = '#ffef5a'; ctx.fillText('BOUNCY!', 40, 80);
}

function binaryDeco(ctx, seed) {
  const r = rng(seed);
  ctx.font = '40px VT323'; ctx.fillStyle = RED_DIM; ctx.shadowColor = RED; ctx.shadowBlur = 10;
  for (const [x, y] of [[60, 70], [700, 70], [60, 720], [700, 720]]) {
    let s = ''; for (let i = 0; i < 7; i++) s += r() < 0.5 ? '0' : '1';
    ctx.fillText(s, x, y);
  }
  ctx.shadowBlur = 0;
}
function wrap(ctx, text, maxW) {
  const out = []; for (const para of text.split('\n')) {
    let line = ''; for (const w of para.split(' ')) { const tst = line ? line + ' ' + w : w; if (ctx.measureText(tst).width > maxW && line) { out.push(line); line = w; } else line = tst; }
    out.push(line);
  } return out;
}
// Red "matrix" text: progress 0..1 types characters; shake for a scared voice.
export function paintText(ctx, text, progress, opts = {}) {
  const size = opts.size || 104, seed = opts.seed || 1;
  ctx.fillStyle = '#100404'; ctx.fillRect(0, 0, TW, TH);
  const g = ctx.createRadialGradient(TW / 2, TH / 2, 50, TW / 2, TH / 2, 600); g.addColorStop(0, 'rgba(120,10,10,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, TW, TH);
  binaryDeco(ctx, Math.floor(seed / 6));
  ctx.font = `${size}px VT323`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = wrap(ctx, text, 880), total = text.length; let shown = Math.floor(total * Math.min(1, progress) + 0.001);
  const r = rng(seed), lh = size * 0.98, y0 = TH / 2 - (lines.length - 1) * lh / 2;
  lines.forEach((ln, i) => {
    const vis = ln.slice(0, Math.max(0, shown)); shown -= ln.length + 1;
    if (!vis) return;
    const sx = opts.shake ? (r() - 0.5) * 14 * opts.shake : 0, sy = opts.shake ? (r() - 0.5) * 8 * opts.shake : 0;
    ctx.shadowColor = RED; ctx.shadowBlur = 28; ctx.fillStyle = RED;
    const full = ctx.measureText(ln).width; ctx.textAlign = 'left';
    ctx.fillText(vis, TW / 2 - full / 2 + sx, y0 + i * lh + sy);
    ctx.shadowBlur = 0; ctx.fillStyle = '#ffb3a8'; ctx.globalAlpha = 0.35; ctx.fillText(vis, TW / 2 - full / 2 + sx, y0 + i * lh + sy); ctx.globalAlpha = 1;
    if (progress < 1 && shown < 0 && shown > -ln.length - 1 && (Math.floor(seed / 4) % 2)) { const cw = ctx.measureText(vis).width; ctx.fillStyle = RED; ctx.fillRect(TW / 2 - full / 2 + sx + cw + 6, y0 + i * lh - size * 0.32, size * 0.32, size * 0.62); }
  });
  ctx.textAlign = 'center';
}
const RULES = ['1. NEVER TURN OFF THE TV', '2. NEVER ANSWER ITS QUESTIONS', '3. NEVER CHANGE THE CHANNEL', '4. NEVER GET TOO CLOSE', '5. NEVER OPEN THE FRONT DOOR', '6. NEVER LOOK BEHIND YOU', '7. NEVER BELIEVE IT WHEN IT SAYS YOU\'RE SAFE'];
export function paintRules(ctx, nVisible, seed, hi = -1) {
  ctx.fillStyle = '#100404'; ctx.fillRect(0, 0, TW, TH); binaryDeco(ctx, Math.floor(seed / 6));
  ctx.font = '54px VT323'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.shadowColor = RED; ctx.shadowBlur = 18;
  ctx.fillStyle = RED; ctx.font = '70px VT323'; ctx.fillText('THE RULES:', 90, 150);
  ctx.font = '50px VT323';
  for (let i = 0; i < Math.min(7, Math.floor(nVisible)); i++) { ctx.fillStyle = i === hi ? '#ffd0c8' : RED; ctx.fillText(RULES[i], 90, 230 + i * 62); }
  ctx.shadowBlur = 0;
}
export function paintWave(ctx, t, pct, seed) {
  ctx.fillStyle = '#100404'; ctx.fillRect(0, 0, TW, TH); binaryDeco(ctx, Math.floor(seed / 6));
  ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.shadowColor = RED; ctx.shadowBlur = 20; ctx.beginPath();
  for (let x = 60; x <= TW - 60; x += 4) { const a = Math.sin(x * 0.03 + t * 9) * Math.sin(x * 0.007 + t * 2.3) * 120 * (0.5 + 0.5 * Math.sin(t * 5 + x * 0.002)); ctx.lineTo(x, TH / 2 - 40 + a); }
  ctx.stroke();
  ctx.font = '64px VT323'; ctx.textAlign = 'center'; ctx.fillStyle = RED; ctx.fillText(`VOICE MATCH ${Math.round(pct)}%`, TW / 2, TH - 150);
  ctx.fillRect(212, TH - 100, 600 * pct / 100, 22); ctx.strokeRect(212, TH - 100, 600, 22); ctx.shadowBlur = 0;
}
export function paintFeed(ctx, feedCanvas, label, osd, t, opts = {}) {
  ctx.drawImage(feedCanvas, 0, 0, TW, TH);
  // desaturate + cool security-cam tint
  ctx.fillStyle = 'rgba(20,40,60,0.18)'; ctx.fillRect(0, 0, TW, TH);
  ctx.font = '46px VT323'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.shadowColor = RED; ctx.shadowBlur = 10;
  if (Math.floor(t * 2) % 2 === 0) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(64, 64, 14, 0, 7); ctx.fill(); }
  ctx.fillStyle = RED; ctx.fillText('REC', 88, 44);
  if (label) ctx.fillText(label, 60, TH - 92);
  const secs = 23 * 3600 + 47 * 60 + Math.floor(t); const hh = Math.floor(secs / 3600), mm = Math.floor(secs / 60) % 60, ss = secs % 60;
  ctx.textAlign = 'right'; ctx.fillText(`${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, TW - 60, TH - 92);
  if (osd) { ctx.font = '84px VT323'; ctx.fillText(osd, TW - 60, 40); }
  if (opts.caption) { ctx.textAlign = 'center'; ctx.font = '64px VT323'; ctx.fillStyle = 'rgba(16,4,4,0.75)'; const w = ctx.measureText(opts.caption).width + 50; ctx.fillRect(TW / 2 - w / 2, TH / 2 - 50, w, 100); ctx.fillStyle = RED; ctx.shadowBlur = 24; ctx.fillText(opts.caption, TW / 2, TH / 2 - 32); }
  ctx.shadowBlur = 0; ctx.textBaseline = 'alphabetic';
}
export function paintPorch(ctx, who, st, t) {
  const g = ctx.createLinearGradient(0, 0, 0, TH); g.addColorStop(0, '#1c2440'); g.addColorStop(1, '#2f3552'); ctx.fillStyle = g; ctx.fillRect(0, 0, TW, TH);
  ctx.strokeStyle = 'rgba(120,135,170,0.35)'; ctx.lineWidth = 3; for (let y = 30; y < TH; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(TW, y); ctx.stroke(); }
  const lg = ctx.createRadialGradient(150, 120, 10, 150, 120, 420); lg.addColorStop(0, 'rgba(255,214,140,0.75)'); lg.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, TW, TH);
  ctx.fillStyle = '#ffd88a'; ctx.beginPath(); ctx.arc(150, 120, 26, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1412'; ctx.stroke();
  ctx.fillStyle = '#7a5a3c'; ctx.fillRect(TW - 150, 0, 150, TH); ctx.strokeRect(TW - 150, -5, 160, TH + 10);
  ctx.save(); ctx.translate(TW / 2 + Math.sin(t * 0.7) * 3, 360); ctx.scale(230, 230); drawVisitor(ctx, who, st); ctx.restore();
  // fisheye doorbell vignette
  const v = ctx.createRadialGradient(TW / 2, TH / 2, 260, TW / 2, TH / 2, 640); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.7)'); ctx.fillStyle = v; ctx.fillRect(0, 0, TW, TH);
  ctx.font = '46px VT323'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 10; ctx.fillText('FRONT DOOR · LIVE', 60, TH - 92); ctx.shadowBlur = 0; ctx.textBaseline = 'alphabetic';
}
export function paintBlack(ctx) {
  ctx.fillStyle = '#0a0b0c'; ctx.fillRect(0, 0, TW, TH);
  const g = ctx.createLinearGradient(0, 0, TW, TH); g.addColorStop(0, 'rgba(255,255,255,0.07)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, TW, TH);
}
// CRT switch-off: p 0..1 squeezes the current image into a line then a dot.
export function paintOff(ctx, src, p) {
  paintBlack(ctx);
  if (p >= 1) return;
  const sy = p < 0.5 ? Math.max(0.006, 1 - p * 2) : 0.006, sx = p < 0.5 ? 1 : Math.max(0.01, 1 - (p - 0.5) * 2);
  ctx.save(); ctx.translate(TW / 2, TH / 2); ctx.scale(sx, sy); ctx.globalAlpha = 1; ctx.filter = 'brightness(2.2)'; ctx.drawImage(src, -TW / 2, -TH / 2); ctx.restore(); ctx.filter = 'none';
  if (p > 0.45) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(TW / 2, TH / 2, 18 * (1 - p) + 2, 0, 7); ctx.fill(); }
}
export function glitchSlices(ctx, seed, amount) {
  const r = rng(seed); const img = ctx.getImageData(0, 0, TW, TH); let y = 0;
  while (y < TH) { const h = 10 + Math.floor(r() * 70), dx = Math.floor((r() - 0.5) * 2 * amount); if (Math.abs(dx) > 2) ctx.putImageData(img, dx, 0, 0, y, TW, h); y += h; }
}
// Scanlines, rounded CRT corners, vignette, flicker.
export function crtPost(ctx, seed, flick = 0) {
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 0; y < TH; y += 4) ctx.fillRect(0, y, TW, 2);
  if (flick) { ctx.fillStyle = `rgba(0,0,0,${flick})`; ctx.fillRect(0, 0, TW, TH); }
  const v = ctx.createRadialGradient(TW / 2, TH / 2, 300, TW / 2, TH / 2, 700); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, TW, TH);
  ctx.save(); ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.roundRect(0, 0, TW, TH, 70); ctx.fill(); ctx.restore();
}
