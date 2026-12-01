// Thumbnail: a CRT TV whose screen is a red portal with a giant slit-pupil eye, and a monstrous mouth
// bursting out of the glass. Thick black outlines, glossy saturated shading. No text.
import { drawBust } from './chars.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const W = 1920, H = 1080, INK = '#140f10', LW = 9;
const TAU = Math.PI * 2;
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const R = rng(42);
function shape(path, fill, lw = LW, stroke = INK) {
  ctx.beginPath(); path(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function clipShade(path, paint) { ctx.save(); ctx.beginPath(); path(); ctx.clip(); paint(); ctx.restore(); }
function lin(x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rad(x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function gloss(x, y, w, h, rot = -0.5, a = 0.55) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, TAU); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fill(); ctx.restore(); }

// ---------------- room ----------------
function room() {
  // wall
  ctx.fillStyle = lin(0, 0, 0, 700, [[0, '#ffd977'], [1, '#f2b950']]); ctx.fillRect(0, 0, W, 700);
  // wallpaper stripes
  ctx.fillStyle = 'rgba(255,255,255,0.13)'; for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 36, 640);
  // wainscot
  ctx.fillStyle = lin(0, 640, 0, 880, [[0, '#2fb3ad'], [1, '#1d8c87']]); ctx.fillRect(0, 640, W, 260);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; for (let x = 60; x < W; x += 170) { ctx.strokeRect(x, 690, 120, 150); }
  shape(() => ctx.rect(-10, 628, W + 20, 26), '#f7efe0', 7);
  // floor
  ctx.fillStyle = lin(0, 880, 0, H, [[0, '#c98a4f'], [1, '#9a5f30']]); ctx.fillRect(0, 880, W, 200);
  ctx.strokeStyle = 'rgba(60,30,10,0.75)'; ctx.lineWidth = 5;
  for (let i = -12; i < 14; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 60, 880); ctx.lineTo(W / 2 + i * 190, H); ctx.stroke(); }
  shape(() => { ctx.moveTo(-10, 880); ctx.lineTo(W + 10, 880); }, null, 8);
  // window (night) left
  shape(() => ctx.roundRect(70, 120, 330, 380, 14), lin(0, 120, 0, 500, [[0, '#0f1840'], [1, '#2a3a78']]), 10);
  ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(300, 210, 46, 0, TAU); ctx.fill(); ctx.fillStyle = '#16204e'; ctx.beginPath(); ctx.arc(322, 196, 42, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff6c8'; for (let i = 0; i < 18; i++) { const x = 90 + R() * 290, y = 140 + R() * 330; ctx.fillRect(x, y, 4, 4); }
  shape(() => { ctx.moveTo(235, 120); ctx.lineTo(235, 500); ctx.moveTo(70, 310); ctx.lineTo(400, 310); }, null, 12, '#f7efe0'); shape(() => ctx.roundRect(70, 120, 330, 380, 14), null, 10);
  for (const x of [40, 380]) { shape(() => ctx.roundRect(x, 95, 70, 450, 30), lin(x, 0, x + 70, 0, [[0, '#e0322f'], [1, '#a81f22']]), 8); }
  // lamp right
  shape(() => { ctx.moveTo(1765, 330); ctx.lineTo(1765, 880); }, null, 12);
  shape(() => { ctx.moveTo(1690, 330); ctx.lineTo(1840, 330); ctx.lineTo(1805, 200); ctx.lineTo(1725, 200); ctx.closePath(); }, lin(0, 200, 0, 330, [[0, '#fff3b0'], [1, '#ffc94a']]), 9);
  // picture frame
  shape(() => ctx.roundRect(1430, 150, 200, 150, 10), '#7fd1ff', 9); shape(() => { ctx.moveTo(1440, 290); ctx.quadraticCurveTo(1530, 190, 1620, 290); ctx.closePath(); }, '#4fc26b', 6);
}

// ---------------- TV ----------------
const TV = { x: 990, y: 545, w: 1120, h: 740 };
const SCR = { x: -505, y: -300, w: 780, h: 560, r: 84 }; // relative to TV centre
function tvBody() {
  const { w, h } = TV;
  // antennas
  shape(() => { ctx.moveTo(-30, -h / 2 + 10); ctx.lineTo(-230, -h / 2 - 150); ctx.moveTo(30, -h / 2 + 10); ctx.lineTo(220, -h / 2 - 160); }, null, 26);
  shape(() => { ctx.moveTo(-30, -h / 2 + 10); ctx.lineTo(-230, -h / 2 - 150); ctx.moveTo(30, -h / 2 + 10); ctx.lineTo(220, -h / 2 - 160); }, null, 12, '#cfd3da');
  for (const [x, y] of [[-230, -h / 2 - 150], [220, -h / 2 - 160]]) { shape(() => ctx.arc(x, y, 30, 0, TAU), rad(x - 8, y - 10, 4, 34, [[0, '#ffffff'], [1, '#9aa0aa']]), 8); }
  shape(() => ctx.ellipse(0, -h / 2 + 4, 110, 60, 0, Math.PI, 0), lin(0, -h / 2 - 60, 0, -h / 2, [[0, '#5a5f6b'], [1, '#2c2f36']]), 9);
  // feet
  for (const x of [-430, 430]) shape(() => ctx.roundRect(x - 60, h / 2 - 20, 120, 70, 16), '#2c2f36', 9);
  // body (wood cabinet)
  const body = () => ctx.roundRect(-w / 2, -h / 2, w, h, 110);
  shape(body, lin(0, -h / 2, 0, h / 2, [[0, '#b0703a'], [0.5, '#8a4f22'], [1, '#5e3212']]), 12);
  clipShade(body, () => {
    ctx.strokeStyle = 'rgba(60,25,5,0.45)'; ctx.lineWidth = 5;
    for (let i = 0; i < 26; i++) { const y = -h / 2 + 20 + i * 32; ctx.beginPath(); ctx.moveTo(-w / 2, y); ctx.bezierCurveTo(-200, y + 18 * Math.sin(i), 200, y - 18 * Math.cos(i), w / 2, y + 6); ctx.stroke(); }
    ctx.fillStyle = rad(-w / 2 + 160, -h / 2 + 120, 10, 700, [[0, 'rgba(255,220,170,0.35)'], [1, 'rgba(255,220,170,0)']]); ctx.fillRect(-w / 2, -h / 2, w, h);
  });
  gloss(-w / 2 + 170, -h / 2 + 70, 120, 22, -0.18, 0.4);
  // right control panel
  const px = SCR.x + SCR.w + 40, pw = w / 2 - px - 50;
  shape(() => ctx.roundRect(px, -h / 2 + 70, pw, h - 140, 40), lin(px, 0, px + pw, 0, [[0, '#3b3f48'], [1, '#262931']]), 10);
  for (let i = 0; i < 3; i++) {
    const cx = px + pw / 2, cy = -h / 2 + 170 + i * 150;
    shape(() => ctx.arc(cx, cy, 52, 0, TAU), rad(cx - 15, cy - 18, 5, 60, [[0, '#ffffff'], [0.6, '#c3c7cf'], [1, '#7d838e']]), 9);
    shape(() => { ctx.moveTo(cx, cy); ctx.lineTo(cx + 34 * Math.cos(-1 + i), cy + 34 * Math.sin(-1 + i)); }, null, 8);
  }
  for (let i = 0; i < 6; i++) shape(() => ctx.roundRect(px + 30, 180 + i * 34, pw - 60, 14, 7), '#15171c', 4);
  // screen bezel
  shape(() => ctx.roundRect(SCR.x - 34, SCR.y - 34, SCR.w + 68, SCR.h + 68, SCR.r + 28), lin(0, SCR.y, 0, SCR.y + SCR.h, [[0, '#3a3e47'], [1, '#1c1e24']]), 11);
}
function portal() {
  const S = SCR, path = () => ctx.roundRect(S.x, S.y, S.w, S.h, S.r);
  clipShade(path, () => {
    ctx.fillStyle = rad(S.x + S.w / 2, S.y + S.h * 0.38, 20, 620, [[0, '#ff7a2a'], [0.35, '#e2261d'], [0.75, '#8c0d12'], [1, '#3a0408']]); ctx.fillRect(S.x, S.y, S.w, S.h);
    // red smoke clouds
    const r2 = rng(7);
    for (let i = 0; i < 26; i++) {
      const a = r2() * TAU, d = 260 + r2() * 220, cx = S.x + S.w / 2 + Math.cos(a) * d, cy = S.y + S.h * 0.4 + Math.sin(a) * d * 0.7, rr = 60 + r2() * 80;
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.fillStyle = rad(cx - rr * 0.3, cy - rr * 0.3, 4, rr, [[0, 'rgba(255,120,80,0.55)'], [0.7, 'rgba(200,30,30,0.18)'], [1, 'rgba(150,15,20,0.0)']]); ctx.fill();
    }
    // scanlines
    ctx.fillStyle = 'rgba(0,0,0,0.09)'; for (let y = S.y; y < S.y + S.h; y += 8) ctx.fillRect(S.x, y, S.w, 3);
  });
  // the eye
  eye(S.x + S.w / 2, S.y + S.h * 0.3, 285, 135);
  // glass reflection
  clipShade(path, () => { ctx.fillStyle = lin(S.x, S.y, S.x + S.w * 0.6, S.y + S.h * 0.6, [[0, 'rgba(255,255,255,0.22)'], [0.45, 'rgba(255,255,255,0.05)'], [0.46, 'rgba(255,255,255,0)']]); ctx.fillRect(S.x, S.y, S.w, S.h); });
  shape(path, null, 11);
}
function eye(cx, cy, rx, ry) {
  const almond = () => { ctx.moveTo(cx - rx, cy); ctx.bezierCurveTo(cx - rx * 0.5, cy - ry * 1.45, cx + rx * 0.5, cy - ry * 1.45, cx + rx, cy); ctx.bezierCurveTo(cx + rx * 0.5, cy + ry * 1.45, cx - rx * 0.5, cy + ry * 1.45, cx - rx, cy); ctx.closePath(); };
  // outer glow
  ctx.save(); ctx.shadowColor = '#ffb13b'; ctx.shadowBlur = 80; shape(almond, '#ff9a2e', 0); ctx.restore();
  // fleshy lids
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1.13, 1.32); ctx.translate(-cx, -cy); shape(almond, lin(0, cy - ry * 1.4, 0, cy + ry * 1.4, [[0, '#7a0f14'], [0.5, '#b8202a'], [1, '#5c0a0e']]), 10); ctx.restore();
  // iris
  shape(almond, rad(cx, cy, 8, rx * 1.05, [[0, '#fff3a0'], [0.28, '#ffc23e'], [0.6, '#ff7a1c'], [0.9, '#d72b17'], [1, '#8f1210']]), 10);
  clipShade(almond, () => {
    ctx.strokeStyle = 'rgba(150,10,10,0.75)'; ctx.lineWidth = 4; const r3 = rng(11);
    for (let i = 0; i < 40; i++) { const a = r3() * TAU, r0 = 70 + r3() * 40, r1 = rx * (0.95 + r3() * 0.2); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.8); ctx.quadraticCurveTo(cx + Math.cos(a + 0.2) * (r0 + r1) / 2, cy + Math.sin(a + 0.2) * (r0 + r1) / 2 * 0.8, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.8); ctx.stroke(); }
    ctx.fillStyle = rad(cx, cy, rx * 0.5, rx * 1.1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(70,0,0,0.6)']]); ctx.fillRect(cx - rx, cy - ry * 2, rx * 2, ry * 4);
  });
  // slit pupil
  shape(() => { ctx.moveTo(cx, cy - ry * 1.18); ctx.bezierCurveTo(cx + 42, cy - ry * 0.4, cx + 42, cy + ry * 0.4, cx, cy + ry * 1.18); ctx.bezierCurveTo(cx - 42, cy + ry * 0.4, cx - 42, cy - ry * 0.4, cx, cy - ry * 1.18); }, lin(cx - 40, 0, cx + 40, 0, [[0, '#2a0204'], [0.5, '#050001'], [1, '#2a0204']]), 8);
  gloss(cx - rx * 0.42, cy - ry * 0.55, 46, 26, -0.4, 0.85); gloss(cx + rx * 0.3, cy + ry * 0.5, 18, 10, -0.4, 0.5);
}
function mouth() {
  // the mouth bursts out of the lower part of the screen toward the viewer
  const cx = SCR.x + SCR.w / 2 + 10, cy = SCR.y + SCR.h * 0.97, rx = 350, ry = 245;
  // cracked glass + shards behind
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; const r4 = rng(3);
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.roundRect(SCR.x, SCR.y, SCR.w, SCR.h, SCR.r); ctx.clip();
  { const rr = rng(21); ctx.beginPath(); const N = 30;
    for (let i = 0; i <= N; i++) { const a = Math.PI + Math.PI * i / N, k = (i % 2 ? 1.16 + rr() * 0.12 : 1.02), x = cx + Math.cos(a) * rx * k, y = cy - 40 + Math.sin(a) * ry * 1.02 * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.lineTo(cx + rx * 1.02, cy + 60); ctx.lineTo(cx - rx * 1.02, cy + 60); ctx.closePath();
    ctx.fillStyle = 'rgba(215,240,255,0.85)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.restore();
  // fleshy throat emerging from the glass (sells the "sticking out")
  shape(() => ctx.ellipse(cx, cy - 40, rx * 0.98, ry * 0.95, 0, 0, TAU), rad(cx, cy - 60, 20, rx, [[0, '#3a0610'], [0.7, '#7a1222'], [1, '#a81c30']]), 10);
  ctx.strokeStyle = 'rgba(40,0,8,0.5)'; ctx.lineWidth = 6; for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(cx, cy - 40, rx * (0.98 - i * 0.03), ry * (0.95 - i * 0.03), 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
  const lips = () => { ctx.moveTo(cx - rx, cy - 20); ctx.bezierCurveTo(cx - rx, cy - ry * 1.25, cx + rx, cy - ry * 1.25, cx + rx, cy - 20); ctx.bezierCurveTo(cx + rx * 1.02, cy + ry * 1.3, cx - rx * 1.02, cy + ry * 1.3, cx - rx, cy - 20); ctx.closePath(); };
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20; shape(lips, '#b81d35', 0); ctx.restore();
  shape(lips, lin(0, cy - ry, 0, cy + ry, [[0, '#d43150'], [0.5, '#a8162f'], [1, '#6e0a1c']]), 12);
  gloss(cx - rx * 0.45, cy - ry * 0.98, 70, 10, -0.15, 0.5); gloss(cx + rx * 0.42, cy + ry * 1.05, 60, 9, 0.12, 0.35);
  // inner mouth
  const irx = rx * 0.91, iry = ry * 0.93, icy = cy + 6;
  const inner = () => { ctx.moveTo(cx - irx, icy - 10); ctx.bezierCurveTo(cx - irx, icy - iry * 1.18, cx + irx, icy - iry * 1.18, cx + irx, icy - 10); ctx.bezierCurveTo(cx + irx, icy + iry * 1.2, cx - irx, icy + iry * 1.2, cx - irx, icy - 10); ctx.closePath(); };
  shape(inner, rad(cx, icy + 20, 10, irx * 1.1, [[0, '#050102'], [0.55, '#2a0408'], [0.85, '#6e0d18'], [1, '#a3182b']]), 9);
  clipShade(inner, () => {
    // uvula + throat ridges
    shape(() => { ctx.moveTo(cx - 34, icy - iry * 0.55); ctx.quadraticCurveTo(cx, icy - iry * 0.05, cx + 34, icy - iry * 0.55); ctx.closePath(); }, '#c42b45', 6);
    ctx.strokeStyle = 'rgba(160,30,50,0.5)'; ctx.lineWidth = 6; for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(cx, icy + 30, irx * 0.25 * i, iry * 0.18 * i, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    // gums
    shape(() => { ctx.moveTo(cx - irx, icy - 10); ctx.bezierCurveTo(cx - irx, icy - iry * 1.18, cx + irx, icy - iry * 1.18, cx + irx, icy - 10); ctx.bezierCurveTo(cx + irx * 0.8, icy - iry * 0.82, cx - irx * 0.8, icy - iry * 0.82, cx - irx, icy - 10); }, '#ff6f8a', 6);
    shape(() => { ctx.moveTo(cx - irx, icy - 10); ctx.bezierCurveTo(cx - irx * 0.85, icy + iry * 0.85, cx + irx * 0.85, icy + iry * 0.85, cx + irx, icy - 10); ctx.bezierCurveTo(cx + irx, icy + iry * 1.2, cx - irx, icy + iry * 1.2, cx - irx, icy - 10); }, '#ff6f8a', 6);
    // teeth
    const tooth = (x, y, w, h, up) => {
      shape(() => { ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w * 0.4, y + (up ? -1 : 1) * h * 0.7, x, y + (up ? -1 : 1) * h); ctx.quadraticCurveTo(x + w * 0.4, y + (up ? -1 : 1) * h * 0.7, x + w / 2, y); ctx.closePath(); },
        lin(x - w / 2, 0, x + w / 2, 0, [[0, '#d9cfbd'], [0.45, '#fffaf0'], [1, '#c9bda6']]), 6);
    };
    const n = 13;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, ang = Math.PI * (1 - u), x = cx + Math.cos(ang) * irx * 0.9, y = icy - Math.sin(ang) * iry * 0.98; const big = i === 2 || i === n - 3; tooth(x, y - 6, big ? 64 : 48, big ? 150 : 70 + 30 * Math.sin(i * 1.7) ** 2, false); }
    for (let i = 0; i < n - 1; i++) { const u = (i + 0.5) / (n - 1), ang = Math.PI * (1 - u), x = cx + Math.cos(ang) * irx * 0.88, y = icy + Math.sin(ang) * iry * 1.0; const big = i === 1 || i === n - 3; tooth(x, y + 6, big ? 60 : 46, big ? 140 : 66 + 26 * Math.cos(i * 1.3) ** 2, true); }
    // drool strands
    ctx.strokeStyle = 'rgba(235,245,255,0.9)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const [x, sag] of [[-150, 40], [-40, 70], [90, 30], [190, 60]]) { ctx.beginPath(); ctx.moveTo(cx + x, icy - iry * 0.62); ctx.quadraticCurveTo(cx + x + sag * 0.3, icy + sag, cx + x + 10, icy + iry * 0.62); ctx.stroke(); }
  });
  shape(inner, null, 10);
  // tongue spilling out and down over the TV frame
  const tongue = () => { ctx.moveTo(cx - 120, icy + iry * 0.55); ctx.bezierCurveTo(cx - 170, icy + iry * 1.6, cx - 60, icy + 560, cx + 70, icy + 600); ctx.bezierCurveTo(cx + 190, icy + 640, cx + 260, icy + 560, cx + 210, icy + 500); ctx.bezierCurveTo(cx + 170, icy + 450, cx + 110, icy + 520, cx + 120, icy + 470); ctx.bezierCurveTo(cx + 160, icy + 340, cx + 150, icy + iry * 1.2, cx + 120, icy + iry * 0.55); ctx.closePath(); };
  shape(tongue, lin(cx - 150, 0, cx + 200, 0, [[0, '#b83052'], [0.45, '#ff7f9e'], [1, '#c23a5c']]), 11);
  shape(() => { ctx.moveTo(cx, icy + iry * 0.7); ctx.bezierCurveTo(cx - 20, icy + 300, cx + 10, icy + 430, cx + 60, icy + 540); }, null, 7, 'rgba(120,20,45,0.8)');
  gloss(cx - 60, icy + 330, 26, 70, 0.15, 0.6); gloss(cx + 150, icy + 560, 40, 14, -0.3, 0.5);
  // drips
  for (const [x, y, l] of [[cx - 100, icy + 520, 70], [cx + 40, icy + 610, 90], [cx + 230, icy + 540, 60]]) {
    shape(() => { ctx.moveTo(x - 10, y); ctx.quadraticCurveTo(x - 12, y + l, x, y + l + 14); ctx.quadraticCurveTo(x + 12, y + l, x + 10, y); }, 'rgba(220,240,255,0.95)', 5);
  }
  // flying glass shards
  const r5 = rng(9);
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1, a = side > 0 ? -0.35 + r5() * 0.5 : Math.PI - 0.15 + r5() * 0.5, d = rx + 80 + r5() * 200, x = cx + Math.cos(a) * d * 1.05, y = cy - 60 + Math.sin(a) * d * 0.7, s = 18 + r5() * 26;
    ctx.save(); ctx.translate(x, y); ctx.rotate(r5() * TAU);
    shape(() => { ctx.moveTo(0, -s); ctx.lineTo(s * 0.7, s * 0.6); ctx.lineTo(-s * 0.5, s * 0.4); ctx.closePath(); }, 'rgba(200,235,255,0.9)', 5); ctx.restore();
  }
}
function shakeLines(x, y, s, flip) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -1 : 1, 1);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, s + i * 34, -2.5, -1.85); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}
function tears(x, y, dir) {
  ctx.save(); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + dir * 50, y - 90, x + dir * 140, y - 80, x + dir * 180, y + 10);
  ctx.lineWidth = 26; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 17; ctx.strokeStyle = '#59b7ff'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.stroke();
  for (const [dx, dy, s] of [[dir * 195, 70, 16], [dir * 160, 110, 11], [dir * 230, 30, 10]]) shape(() => { ctx.moveTo(x + dx, y + dy - s * 1.6); ctx.quadraticCurveTo(x + dx + s, y + dy, x + dx, y + dy + s); ctx.quadraticCurveTo(x + dx - s, y + dy, x + dx, y + dy - s * 1.6); }, '#59b7ff', 5);
  ctx.restore();
}

// ---------------- compose ----------------
room();
// red glow spilling from the TV onto the room
ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rad(TV.x - 150, TV.y - 50, 50, 1150, [[0, 'rgba(255,60,40,0.75)'], [0.5, 'rgba(200,20,30,0.3)'], [1, 'rgba(120,0,10,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
ctx.save(); ctx.translate(TV.x, TV.y); ctx.rotate(-0.045);
tvBody(); portal(); mouth();
ctx.restore();
shakeLines(TV.x - 470, TV.y - 260, 110, false); shakeLines(TV.x + 470, TV.y - 270, 110, true);
// Red, terrified, bottom-left corner
const RX = 255, RY = 830, RS = 330;
ctx.save(); ctx.translate(RX, RY); ctx.rotate(0.06); ctx.scale(RS, RS);
drawBust(ctx, { worry: 1, gx: 0.6, gy: -0.3, mouth: 0, blink: 0 });
// terrified eyes: big whites, tiny pupils
for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.155, 0.02, 0.105, 0.085, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 0.026; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.155 + 0.03, 0.0, 0.022, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(s * 0.155 + 0.022, -0.01, 0.007, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); }
// screaming mouth
ctx.beginPath(); ctx.moveTo(-0.1, 0.24); ctx.quadraticCurveTo(0, 0.2, 0.1, 0.24); ctx.quadraticCurveTo(0.12, 0.42, 0, 0.45); ctx.quadraticCurveTo(-0.12, 0.42, -0.1, 0.24); ctx.closePath();
ctx.fillStyle = '#3a0a0c'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#ff7f9e'; ctx.beginPath(); ctx.ellipse(0, 0.44, 0.08, 0.06, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fffaf0'; ctx.fillRect(-0.1, 0.2, 0.2, 0.045); ctx.restore();
ctx.lineWidth = 0.026; ctx.strokeStyle = INK; ctx.stroke();
ctx.restore();
const cs = Math.cos(0.06), sn = Math.sin(0.06), P2 = (x, y) => [RX + (x * cs - y * sn) * RS, RY + (x * sn + y * cs) * RS];
{ const [lx, ly] = P2(-0.255, 0.03), [rx2, ry2] = P2(0.255, 0.03); tears(lx, ly, -1); tears(rx2, ry2, 1); }
shakeLines(RX - 150, RY - 120, 70, false); shakeLines(RX + 150, RY - 120, 70, true);
ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rad(560, 760, 10, 420, [[0, 'rgba(255,60,40,0.35)'], [1, 'rgba(255,60,40,0)']]); ctx.fillRect(0, 400, 900, 680); ctx.restore();
// thumbnail frame vignette
ctx.fillStyle = rad(W / 2, H / 2, 600, 1250, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(40,0,5,0.45)']]); ctx.fillRect(0, 0, W, H);
window.done = true;
