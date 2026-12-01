// TV-monster thumbnails: red background + white-framed illustration box on the right (no text, no mascot).
// Versions: eyemouth | hand | glitch | silhouette   (?v=...)
const V = new URLSearchParams(location.search).get('v') || 'eyemouth';
const cv = document.getElementById('c'), main = cv.getContext('2d');
const W = 1920, H = 1080, INK = '#140f10', LW = 9, TAU = Math.PI * 2;
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
let c; // current context
const shape = (path, fill, lw = LW, stroke = INK) => { c.beginPath(); path(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } };
const clipDo = (path, fn) => { c.save(); c.beginPath(); path(); c.clip(); fn(); c.restore(); };
const lin = (x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const rad = (x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const gloss = (x, y, w, h, rot = -0.5, a = 0.55) => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, TAU); c.fillStyle = `rgba(255,255,255,${a})`; c.fill(); c.restore(); };
const glow = (x, y, r, col, a = 0.8) => { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rad(x, y, 10, r, [[0, col.replace('A', a)], [1, col.replace('A', 0)]]); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };

// ---------------- panel scene ----------------
const PW = 984, PH = 1030;
const sc = document.createElement('canvas'); sc.width = PW; sc.height = PH; c = sc.getContext('2d');

const THEMES = {
  eyemouth: { wall: ['#ffd977', '#f2b950'], stripes: 'rgba(255,255,255,0.13)', wains: ['#2fb3ad', '#1d8c87'], floor: ['#c98a4f', '#9a5f30'], glow: 'rgba(255,50,40,A)', glowA: 0.75 },
  hand: { wall: ['#22346a', '#141f40'], stripes: 'rgba(255,255,255,0.05)', wains: ['#1e5a7a', '#143f57'], floor: ['#5b4632', '#3b2c1f'], glow: 'rgba(170,240,255,A)', glowA: 0.95 },
  glitch: { wall: ['#5a1020', '#2e0710'], stripes: 'rgba(255,255,255,0.04)', wains: ['#3a0a16', '#24050c'], floor: ['#3a1218', '#1f080c'], glow: 'rgba(60,230,255,A)', glowA: 0.75 },
  silhouette: { wall: ['#7f93b8', '#5d6f93'], stripes: 'rgba(255,255,255,0.08)', wains: ['#4c5f86', '#3a4a6c'], floor: ['#8a6a4c', '#5e4630'], glow: 'rgba(235,240,255,A)', glowA: 0.8 },
};
const T = THEMES[V];
function room() {
  c.fillStyle = lin(0, 0, 0, 640, [[0, T.wall[0]], [1, T.wall[1]]]); c.fillRect(0, 0, PW, 660);
  c.fillStyle = T.stripes; for (let x = 0; x < PW; x += 80) c.fillRect(x, 0, 32, 640);
  // wall cracks for the darker themes
  if (V !== 'eyemouth') { c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 4; const r = rng(5); for (let k = 0; k < 5; k++) { let x = r() * PW, y = r() * 500; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < 6; i++) { x += (r() - 0.5) * 90; y += 20 + r() * 40; c.lineTo(x, y); } c.stroke(); } }
  c.fillStyle = lin(0, 640, 0, 860, [[0, T.wains[0]], [1, T.wains[1]]]); c.fillRect(0, 640, PW, 220);
  c.strokeStyle = INK; c.lineWidth = 6; for (let x = 40; x < PW; x += 160) c.strokeRect(x, 680, 110, 140);
  shape(() => c.rect(-10, 626, PW + 20, 24), V === 'eyemouth' ? '#f7efe0' : 'rgba(210,215,230,0.6)', 7);
  c.fillStyle = lin(0, 860, 0, PH, [[0, T.floor[0]], [1, T.floor[1]]]); c.fillRect(0, 860, PW, PH - 860);
  c.strokeStyle = 'rgba(30,15,5,0.6)'; c.lineWidth = 5; for (let i = -10; i < 12; i++) { c.beginPath(); c.moveTo(PW / 2 + i * 55, 860); c.lineTo(PW / 2 + i * 170, PH); c.stroke(); }
  shape(() => { c.moveTo(-10, 860); c.lineTo(PW + 10, 860); }, null, 8);
  if (V === 'glitch') { // red neon tubes
    for (const x of [880, 922]) { c.save(); c.shadowColor = '#ff1e2e'; c.shadowBlur = 60; shape(() => c.roundRect(x, 40, 18, 790, 9), '#ffd0d4', 6); c.restore(); }
    glow(900, 420, 560, 'rgba(255,20,40,A)', 0.7); c.fillStyle = 'rgba(255,40,60,0.35)'; c.fillRect(760, 870, 224, 160);
  }
  if (V === 'eyemouth') { // window + lamp
    shape(() => c.roundRect(40, 90, 240, 300, 12), lin(0, 90, 0, 390, [[0, '#0f1840'], [1, '#2a3a78']]), 9);
    c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(200, 160, 34, 0, TAU); c.fill(); c.fillStyle = '#16204e'; c.beginPath(); c.arc(216, 150, 31, 0, TAU); c.fill();
    shape(() => { c.moveTo(160, 90); c.lineTo(160, 390); c.moveTo(40, 240); c.lineTo(280, 240); }, null, 10, '#f7efe0'); shape(() => c.roundRect(40, 90, 240, 300, 12), null, 9);
  }
}
// TV stand / table
function table(cx, top, w, legs) {
  shape(() => c.roundRect(cx - w / 2, top, w, 40, 8), lin(0, top, 0, top + 40, [[0, '#9a6236'], [1, '#6a3f1e']]), 9);
  if (legs) for (const x of [cx - w / 2 + 40, cx + w / 2 - 70]) shape(() => { c.moveTo(x, top + 40); c.lineTo(x + 10, top + 330); c.lineTo(x + 34, top + 330); c.lineTo(x + 30, top + 40); c.closePath(); }, '#6a3f1e', 8);
  else shape(() => c.roundRect(cx - w / 2 + 20, top + 40, w - 40, 170, 10), lin(0, top, 0, top + 210, [[0, '#8a5530'], [1, '#5a3418']]), 9);
}

// ---------------- TV bodies (centred at 0,0; return screen rect) ----------------
function antennas(top, spread = 1) {
  const pts = [[-200 * spread, top - 170], [190 * spread, top - 180]];
  for (const w of [24, 11]) shape(() => { c.moveTo(-26, top + 8); c.lineTo(...pts[0]); c.moveTo(26, top + 8); c.lineTo(...pts[1]); }, null, w, w > 20 ? INK : '#cfd3da');
  for (const [x, y] of pts) shape(() => c.arc(x, y, 26, 0, TAU), rad(x - 7, y - 9, 3, 30, [[0, '#fff'], [1, '#9aa0aa']]), 8);
  shape(() => c.ellipse(0, top + 4, 95, 52, 0, Math.PI, 0), lin(0, top - 52, 0, top, [[0, '#5a5f6b'], [1, '#2c2f36']]), 9);
}
function knob(x, y, r, a, face = '#c3c7cf') { shape(() => c.arc(x, y, r, 0, TAU), rad(x - r * 0.3, y - r * 0.35, 3, r * 1.15, [[0, '#fff'], [0.6, face], [1, '#7d838e']]), 8); shape(() => { c.moveTo(x, y); c.lineTo(x + r * 0.7 * Math.cos(a), y + r * 0.7 * Math.sin(a)); }, null, 7); }
function tvBody(design) {
  if (design === 'wood') {
    const w = 900, h = 600; antennas(-h / 2);
    for (const x of [-330, 330]) shape(() => c.roundRect(x - 50, h / 2 - 16, 100, 56, 14), '#2c2f36', 8);
    const body = () => c.roundRect(-w / 2, -h / 2, w, h, 90);
    shape(body, lin(0, -h / 2, 0, h / 2, [[0, '#b0703a'], [0.5, '#8a4f22'], [1, '#5e3212']]), 11);
    clipDo(body, () => { c.strokeStyle = 'rgba(60,25,5,0.45)'; c.lineWidth = 5; for (let i = 0; i < 20; i++) { const y = -h / 2 + 18 + i * 30; c.beginPath(); c.moveTo(-w / 2, y); c.bezierCurveTo(-150, y + 14 * Math.sin(i), 150, y - 14 * Math.cos(i), w / 2, y + 5); c.stroke(); } });
    gloss(-w / 2 + 140, -h / 2 + 56, 100, 18, -0.18, 0.4);
    shape(() => c.roundRect(200, -h / 2 + 60, 200, h - 120, 34), lin(200, 0, 400, 0, [[0, '#3b3f48'], [1, '#262931']]), 9);
    for (let i = 0; i < 3; i++) knob(300, -h / 2 + 140 + i * 115, 40, -1 + i);
    for (let i = 0; i < 4; i++) shape(() => c.roundRect(230, 150 + i * 28, 140, 12, 6), '#15171c', 4);
    return { x: -400, y: -240, w: 570, h: 470, r: 70 };
  }
  if (design === 'smalltable') { // small retro TV with knobs top-right (ref: glowing hand)
    const w = 760, h = 560;
    const body = () => c.roundRect(-w / 2, -h / 2, w, h, 50);
    shape(body, lin(0, -h / 2, 0, h / 2, [[0, '#5d5550'], [1, '#2e2925']]), 11);
    clipDo(body, () => { c.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 12; i++) c.fillRect(-w / 2, -h / 2 + i * 48, w, 20); });
    shape(() => c.roundRect(170, -h / 2 + 40, 170, h - 80, 20), lin(170, 0, 340, 0, [[0, '#4a4440'], [1, '#2b2623']]), 8);
    knob(255, -h / 2 + 120, 52, -0.6, '#b9b2a8'); knob(255, -h / 2 + 250, 42, 1.2, '#b9b2a8');
    for (let i = 0; i < 3; i++) shape(() => c.roundRect(200 + i * 40, 90, 26, 26, 6), '#d9d2c6', 5);
    for (let i = 0; i < 4; i++) shape(() => c.roundRect(200, 150 + i * 24, 110, 10, 5), '#15171c', 3);
    gloss(-w / 2 + 120, -h / 2 + 40, 90, 14, -0.1, 0.3);
    return { x: -340, y: -230, w: 480, h: 440, r: 60 };
  }
  if (design === 'black') { // black CRT with side speaker grille (ref: glitch face)
    const w = 860, h = 640;
    shape(() => { c.moveTo(-w / 2 + 40, -h / 2 + 10); c.lineTo(-w / 2 - 20, -h / 2 - 40); c.lineTo(w / 2 - 80, -h / 2 - 60); c.lineTo(w / 2 - 20, -h / 2 + 10); c.closePath(); }, lin(0, -h / 2 - 60, 0, -h / 2, [[0, '#3a3c42'], [1, '#1d1e22']]), 9);
    const body = () => c.roundRect(-w / 2, -h / 2, w, h, 60);
    shape(body, lin(-w / 2, 0, w / 2, 0, [[0, '#2a2c31'], [0.6, '#1b1c20'], [1, '#121316']]), 11);
    gloss(-w / 2 + 120, -h / 2 + 40, 110, 14, -0.1, 0.25);
    shape(() => c.roundRect(w / 2 - 190, -h / 2 + 50, 150, h - 100, 20), '#16171a', 8);
    knob(w / 2 - 115, -h / 2 + 120, 32, 0.4, '#8d9098');
    for (let i = 0; i < 12; i++) shape(() => c.roundRect(w / 2 - 175, -h / 2 + 200 + i * 30, 120, 12, 6), '#0a0a0c', 3);
    return { x: -385, y: -265, w: 590, h: 530, r: 70 };
  }
  // 'portable' cream plastic TV with two numbered dials + handle (ref: static silhouette)
  const w = 860, h = 620;
  shape(() => { c.moveTo(-200, -h / 2 + 6); c.bezierCurveTo(-200, -h / 2 - 120, 200, -h / 2 - 120, 200, -h / 2 + 6); }, null, 34); shape(() => { c.moveTo(-200, -h / 2 + 6); c.bezierCurveTo(-200, -h / 2 - 120, 200, -h / 2 - 120, 200, -h / 2 + 6); }, null, 20, '#d8d0bf');
  for (const x of [-320, 320]) shape(() => c.roundRect(x - 50, h / 2 - 16, 100, 46, 12), '#2c2f36', 8);
  const body = () => c.roundRect(-w / 2, -h / 2, w, h, 70);
  shape(body, lin(0, -h / 2, 0, h / 2, [[0, '#efe6d2'], [1, '#b9ad94']]), 11);
  gloss(-w / 2 + 130, -h / 2 + 46, 100, 16, -0.15, 0.6);
  shape(() => c.roundRect(-w / 2 + 30, -h / 2 + 30, 600, h - 60, 60), '#2a2a2e', 10);
  for (let i = 0; i < 2; i++) {
    const x = 330, y = -h / 2 + 160 + i * 230; shape(() => c.arc(x, y, 82, 0, TAU), rad(x - 25, y - 25, 5, 95, [[0, '#f4f1ea'], [1, '#a39a88']]), 8);
    c.fillStyle = INK; c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let k = 0; k < 12; k++) { const a = -Math.PI / 2 + k * TAU / 12; c.fillText(String(k + 2), x + Math.cos(a) * 62, y + Math.sin(a) * 62); }
    shape(() => c.roundRect(x - 12, y - 46, 24, 92, 10), lin(x - 12, 0, x + 12, 0, [[0, '#cfc8b8'], [1, '#8c8473']]), 7);
  }
  return { x: -400, y: -255, w: 560, h: 510, r: 70 };
}

// ---------------- screen contents ----------------
function scanlines(S, a = 0.1) { c.fillStyle = `rgba(0,0,0,${a})`; for (let y = S.y; y < S.y + S.h; y += 7) c.fillRect(S.x, y, S.w, 3); }
function staticNoise(S, seed, bright = 1) {
  const r = rng(seed); for (let y = S.y; y < S.y + S.h; y += 4) { let x = S.x; while (x < S.x + S.w) { const l = 2 + r() * r() * 40; const v = r() < 0.45 ? 150 + r() * 105 : r() * 40; c.fillStyle = `rgb(${v * bright},${v * bright},${v * bright})`; c.fillRect(x, y, l, 3); x += l; } }
}
function eyeIn(cx, cy, rx, ry) {
  const alm = () => { c.moveTo(cx - rx, cy); c.bezierCurveTo(cx - rx * 0.5, cy - ry * 1.45, cx + rx * 0.5, cy - ry * 1.45, cx + rx, cy); c.bezierCurveTo(cx + rx * 0.5, cy + ry * 1.45, cx - rx * 0.5, cy + ry * 1.45, cx - rx, cy); c.closePath(); };
  c.save(); c.shadowColor = '#ffb13b'; c.shadowBlur = 70; shape(alm, '#ff9a2e', 0); c.restore();
  c.save(); c.translate(cx, cy); c.scale(1.13, 1.32); c.translate(-cx, -cy); shape(alm, lin(0, cy - ry * 1.4, 0, cy + ry * 1.4, [[0, '#7a0f14'], [0.5, '#b8202a'], [1, '#5c0a0e']]), 9); c.restore();
  shape(alm, rad(cx, cy, 6, rx * 1.05, [[0, '#fff3a0'], [0.28, '#ffc23e'], [0.6, '#ff7a1c'], [0.9, '#d72b17'], [1, '#8f1210']]), 9);
  clipDo(alm, () => { c.strokeStyle = 'rgba(150,10,10,0.75)'; c.lineWidth = 3.5; const r = rng(11); for (let i = 0; i < 36; i++) { const a = r() * TAU, r0 = rx * 0.25 + r() * 30, r1 = rx * (0.95 + r() * 0.2); c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.8); c.quadraticCurveTo(cx + Math.cos(a + 0.2) * (r0 + r1) / 2, cy + Math.sin(a + 0.2) * (r0 + r1) / 2 * 0.8, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.8); c.stroke(); } });
  shape(() => { c.moveTo(cx, cy - ry * 1.18); c.bezierCurveTo(cx + rx * 0.15, cy - ry * 0.4, cx + rx * 0.15, cy + ry * 0.4, cx, cy + ry * 1.18); c.bezierCurveTo(cx - rx * 0.15, cy + ry * 0.4, cx - rx * 0.15, cy - ry * 0.4, cx, cy - ry * 1.18); }, '#060102', 7);
  gloss(cx - rx * 0.42, cy - ry * 0.55, rx * 0.16, ry * 0.18, -0.4, 0.85);
}
function screenEyeMouth(S) {
  const path = () => c.roundRect(S.x, S.y, S.w, S.h, S.r);
  clipDo(path, () => { c.fillStyle = rad(S.x + S.w / 2, S.y + S.h * 0.35, 20, S.w * 0.75, [[0, '#ff7a2a'], [0.35, '#e2261d'], [0.75, '#8c0d12'], [1, '#3a0408']]); c.fillRect(S.x, S.y, S.w, S.h);
    const r = rng(7); for (let i = 0; i < 22; i++) { const a = r() * TAU, d = S.w * (0.3 + r() * 0.25), x = S.x + S.w / 2 + Math.cos(a) * d, y = S.y + S.h * 0.4 + Math.sin(a) * d * 0.7, rr = 50 + r() * 60; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fillStyle = rad(x - rr * 0.3, y - rr * 0.3, 4, rr, [[0, 'rgba(255,120,80,0.5)'], [1, 'rgba(150,15,20,0)']]); c.fill(); }
    scanlines(S, 0.08); });
  eyeIn(S.x + S.w / 2, S.y + S.h * 0.3, S.w * 0.33, S.h * 0.15);
  shape(path, null, 10);
  // mouth bursting out of the lower screen
  const cx = S.x + S.w / 2, cy = S.y + S.h * 0.98, rx = S.w * 0.42, ry = S.h * 0.27;
  c.save(); clipDo(path, () => { const r = rng(21); c.beginPath(); const N = 26; for (let i = 0; i <= N; i++) { const a = Math.PI + Math.PI * i / N, k = i % 2 ? 1.17 + r() * 0.12 : 1.02; const x = cx + Math.cos(a) * rx * k, y = cy - 30 + Math.sin(a) * ry * 1.02 * k; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineTo(cx + rx, cy + 60); c.lineTo(cx - rx, cy + 60); c.closePath(); c.fillStyle = 'rgba(215,240,255,0.85)'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); }); c.restore();
  shape(() => c.ellipse(cx, cy - 30, rx * 0.98, ry * 0.95, 0, 0, TAU), rad(cx, cy - 50, 20, rx, [[0, '#3a0610'], [0.7, '#7a1222'], [1, '#a81c30']]), 9);
  const lips = () => { c.moveTo(cx - rx, cy - 16); c.bezierCurveTo(cx - rx, cy - ry * 1.25, cx + rx, cy - ry * 1.25, cx + rx, cy - 16); c.bezierCurveTo(cx + rx * 1.02, cy + ry * 1.3, cx - rx * 1.02, cy + ry * 1.3, cx - rx, cy - 16); c.closePath(); };
  c.save(); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 30; c.shadowOffsetY = 16; shape(lips, '#a8162f', 0); c.restore();
  shape(lips, lin(0, cy - ry, 0, cy + ry, [[0, '#d43150'], [0.5, '#a8162f'], [1, '#6e0a1c']]), 11);
  gloss(cx - rx * 0.45, cy - ry * 0.98, rx * 0.2, 8, -0.15, 0.5);
  const irx = rx * 0.91, iry = ry * 0.93, icy = cy + 5;
  const inner = () => { c.moveTo(cx - irx, icy - 8); c.bezierCurveTo(cx - irx, icy - iry * 1.18, cx + irx, icy - iry * 1.18, cx + irx, icy - 8); c.bezierCurveTo(cx + irx, icy + iry * 1.2, cx - irx, icy + iry * 1.2, cx - irx, icy - 8); c.closePath(); };
  shape(inner, rad(cx, icy + 15, 8, irx * 1.1, [[0, '#050102'], [0.55, '#2a0408'], [0.85, '#6e0d18'], [1, '#a3182b']]), 8);
  clipDo(inner, () => {
    shape(() => { c.moveTo(cx - 28, icy - iry * 0.55); c.quadraticCurveTo(cx, icy - iry * 0.05, cx + 28, icy - iry * 0.55); c.closePath(); }, '#c42b45', 5);
    shape(() => { c.moveTo(cx - irx, icy - 8); c.bezierCurveTo(cx - irx, icy - iry * 1.18, cx + irx, icy - iry * 1.18, cx + irx, icy - 8); c.bezierCurveTo(cx + irx * 0.8, icy - iry * 0.82, cx - irx * 0.8, icy - iry * 0.82, cx - irx, icy - 8); }, '#ff6f8a', 5);
    shape(() => { c.moveTo(cx - irx, icy - 8); c.bezierCurveTo(cx - irx * 0.85, icy + iry * 0.85, cx + irx * 0.85, icy + iry * 0.85, cx + irx, icy - 8); c.bezierCurveTo(cx + irx, icy + iry * 1.2, cx - irx, icy + iry * 1.2, cx - irx, icy - 8); }, '#ff6f8a', 5);
    const tooth = (x, y, w, h, up) => shape(() => { c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.4, y + (up ? -1 : 1) * h * 0.7, x, y + (up ? -1 : 1) * h); c.quadraticCurveTo(x + w * 0.4, y + (up ? -1 : 1) * h * 0.7, x + w / 2, y); c.closePath(); }, lin(x - w / 2, 0, x + w / 2, 0, [[0, '#d9cfbd'], [0.45, '#fffaf0'], [1, '#c9bda6']]), 5);
    const n = 12;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = Math.PI * (1 - u), big = i === 2 || i === n - 3; tooth(cx + Math.cos(a) * irx * 0.9, icy - Math.sin(a) * iry * 0.98 - 5, big ? 50 : 38, big ? 110 : 55 + 22 * Math.sin(i * 1.7) ** 2, false); }
    for (let i = 0; i < n - 1; i++) { const u = (i + 0.5) / (n - 1), a = Math.PI * (1 - u), big = i === 1 || i === n - 3; tooth(cx + Math.cos(a) * irx * 0.88, icy + Math.sin(a) * iry + 5, big ? 48 : 36, big ? 105 : 52 + 20 * Math.cos(i * 1.3) ** 2, true); }
    c.strokeStyle = 'rgba(235,245,255,0.9)'; c.lineWidth = 6; c.lineCap = 'round';
    for (const [x, sag] of [[-0.4, 30], [-0.1, 55], [0.22, 25], [0.48, 45]]) { c.beginPath(); c.moveTo(cx + x * irx, icy - iry * 0.6); c.quadraticCurveTo(cx + x * irx + sag * 0.3, icy + sag, cx + x * irx + 8, icy + iry * 0.6); c.stroke(); }
  });
  shape(inner, null, 9);
  const tongue = () => { c.moveTo(cx - 90, icy + iry * 0.55); c.bezierCurveTo(cx - 130, icy + iry * 1.6, cx - 40, icy + 420, cx + 60, icy + 450); c.bezierCurveTo(cx + 150, icy + 480, cx + 200, icy + 420, cx + 160, icy + 375); c.bezierCurveTo(cx + 130, icy + 340, cx + 85, icy + 390, cx + 92, icy + 352); c.bezierCurveTo(cx + 120, icy + 260, cx + 115, icy + iry * 1.2, cx + 90, icy + iry * 0.55); c.closePath(); };
  shape(tongue, lin(cx - 110, 0, cx + 160, 0, [[0, '#b83052'], [0.45, '#ff7f9e'], [1, '#c23a5c']]), 10);
  shape(() => { c.moveTo(cx, icy + iry * 0.7); c.bezierCurveTo(cx - 15, icy + 230, cx + 8, icy + 330, cx + 50, icy + 405); }, null, 6, 'rgba(120,20,45,0.8)');
  gloss(cx - 45, icy + 250, 20, 55, 0.15, 0.6);
  for (const [x, y, l] of [[cx - 75, icy + 390, 55], [cx + 30, icy + 455, 70]]) shape(() => { c.moveTo(x - 8, y); c.quadraticCurveTo(x - 10, y + l, x, y + l + 12); c.quadraticCurveTo(x + 10, y + l, x + 8, y); }, 'rgba(220,240,255,0.95)', 4);
}
function screenHand(S) {
  const path = () => c.roundRect(S.x, S.y, S.w, S.h, S.r), cx = S.x + S.w / 2, cy = S.y + S.h / 2;
  clipDo(path, () => {
    c.fillStyle = rad(cx, cy, 10, S.w * 0.75, [[0, '#ffffff'], [0.5, '#e6fbff'], [1, '#8fd8ef']]); c.fillRect(S.x, S.y, S.w, S.h);
    staticNoise(S, 4, 0.25); c.globalCompositeOperation = 'source-over';
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(S.x, S.y, S.w, S.h);
    // the hand pressed against the glass from inside (soft-edged silhouette)
    c.save(); c.filter = 'blur(2.5px)'; c.translate(cx + 10, cy + 40); c.rotate(-0.12); c.fillStyle = 'rgba(8,14,26,0.96)';
    c.beginPath(); c.ellipse(0, 40, 95, 110, 0, 0, TAU); c.fill();
    const fingers = [[-120, -40, -0.9, 120], [-70, -120, -0.35, 150], [-5, -145, -0.05, 165], [60, -125, 0.25, 150], [110, -70, 0.6, 115]];
    for (const [x, y, a, l] of fingers) { c.save(); c.translate(x * 0.55, y * 0.25); c.rotate(a); c.beginPath(); c.roundRect(-22, -l, 44, l + 30, 22); c.fill(); c.restore(); }
    c.fillRect(-55, 120, 110, 160); c.restore();
    // cracks spreading from the palm
    c.strokeStyle = '#ffffff'; c.lineWidth = 8; const r = rng(31);
    for (let i = 0; i < 10; i++) { let x = cx + 10, y = cy + 40, a = r() * TAU; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * (40 + r() * 50); y += Math.sin(a) * (40 + r() * 50); c.lineTo(x, y); } c.stroke(); }
    c.strokeStyle = 'rgba(20,35,55,0.7)'; c.lineWidth = 3; c.stroke();
    scanlines(S, 0.07);
  });
  shape(path, null, 10);
}
function screenGlitch(S0, seed) {
  const outer = c, off = document.createElement('canvas'); off.width = S0.w; off.height = S0.h; c = off.getContext('2d');
  const S = { x: 0, y: 0, w: S0.w, h: S0.h, r: S0.r };
  const path = () => c.roundRect(S.x, S.y, S.w, S.h, S.r), cx = S.x + S.w / 2, cy = S.y + S.h * 0.5;
  {
    c.fillStyle = lin(0, S.y, 0, S.y + S.h, [[0, '#06242c'], [1, '#02090c']]); c.fillRect(S.x, S.y, S.w, S.h);
    const r = rng(seed);
    // vertical streaks (hair / glitch rain)
    for (let i = 0; i < 70; i++) { const x = S.x + r() * S.w, y0 = S.y + r() * S.h * 0.3, l = 80 + r() * 380; c.strokeStyle = `rgba(${90 + r() * 120},${220 + r() * 35},255,${0.15 + r() * 0.45})`; c.lineWidth = 2 + r() * 6; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + (r() - 0.5) * 8, y0 + l); c.stroke(); }
    const head = () => c.ellipse(cx, cy + 10, 150, 235, 0, 0, TAU);
    for (const [dx, col] of [[-20, 'rgba(255,40,70,0.55)'], [20, 'rgba(40,255,255,0.5)']]) { c.save(); c.translate(dx, 0); c.beginPath(); head(); c.fillStyle = col; c.fill(); c.restore(); }
    shape(head, rad(cx, cy - 50, 20, 260, [[0, '#f2fdff'], [0.55, '#9be8f3'], [1, '#2c8aa0']]), 8);
    clipDo(head, () => { for (const s2 of [-1, 1]) { c.fillStyle = rad(cx + s2 * 95, cy + 80, 5, 90, [[0, 'rgba(10,60,75,0.55)'], [1, 'rgba(10,60,75,0)']]); c.fillRect(cx - 200, cy - 250, 400, 520); } });
    // hollow eye sockets with black drips
    for (const s2 of [-1, 1]) {
      const ex = cx + s2 * 62, ey = cy - 30;
      shape(() => c.ellipse(ex, ey, 52, 58, s2 * 0.2, 0, TAU), rad(ex, ey, 4, 62, [[0, '#000'], [0.75, '#020607'], [1, '#164a57']]), 7);
      c.save(); c.shadowColor = '#ff2030'; c.shadowBlur = 16; shape(() => c.arc(ex + s2 * 4, ey + 4, 7, 0, TAU), '#ff2a3a', 0); c.restore();
      for (const [ox, l] of [[-14, 150], [12, 105]]) shape(() => { c.moveTo(ex + ox - 9, ey + 40); c.lineTo(ex + ox - 6, ey + 40 + l); c.quadraticCurveTo(ex + ox, ey + 52 + l, ex + ox + 6, ey + 40 + l); c.lineTo(ex + ox + 9, ey + 40); c.closePath(); }, '#020405', 4);
    }
    // nose slits + gaping stretched mouth
    for (const s2 of [-1, 1]) shape(() => c.ellipse(cx + s2 * 12, cy + 55, 5, 11, s2 * 0.3, 0, TAU), '#06282f', 0);
    shape(() => { c.moveTo(cx - 55, cy + 120); c.quadraticCurveTo(cx - 40, cy + 95, cx, cy + 100); c.quadraticCurveTo(cx + 40, cy + 95, cx + 55, cy + 120); c.quadraticCurveTo(cx + 45, cy + 225, cx + 5, cy + 230); c.quadraticCurveTo(cx - 45, cy + 225, cx - 55, cy + 120); c.closePath(); }, rad(cx, cy + 165, 5, 80, [[0, '#000'], [1, '#0b2a31']]), 8);
    // wet dark hair hanging over the face
    c.strokeStyle = '#020a0d'; c.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const s2 = i % 2 ? 1 : -1, x0 = cx + s2 * (30 + r() * 140), l = 140 + r() * 320; c.lineWidth = 6 + r() * 10; c.beginPath(); c.moveTo(x0, cy - 250); c.quadraticCurveTo(x0 + s2 * 20, cy - 250 + l * 0.5, x0 + s2 * (10 + r() * 30), cy - 250 + l); c.stroke(); }
    // horizontal glitch bands
    const img = c.getImageData(S.x, S.y, S.w, S.h);
    for (let k = 0; k < 6; k++) { const y = Math.floor(S.h * (0.08 + 0.84 * r())), h = 4 + Math.floor(r() * 14), dx = Math.floor((r() - 0.5) * 60); c.putImageData(img, S.x + dx, S.y, 0, y, S.w, h); }
    scanlines(S, 0.14);
  }
  c = outer;
  clipDo(() => c.roundRect(S0.x, S0.y, S0.w, S0.h, S0.r), () => c.drawImage(off, S0.x, S0.y));
  shape(() => c.roundRect(S0.x, S0.y, S0.w, S0.h, S0.r), null, 10);
  glow(S0.x + S0.w / 2, S0.y + S0.h / 2, 700, T.glow, 0.55);
}
function screenSilhouette(S) {
  const path = () => c.roundRect(S.x, S.y, S.w, S.h, S.r), cx = S.x + S.w / 2, cy = S.y + S.h / 2;
  clipDo(path, () => {
    c.fillStyle = '#9da4ad'; c.fillRect(S.x, S.y, S.w, S.h); staticNoise(S, 12, 1);
    c.fillStyle = rad(cx, cy, 30, S.w * 0.7, [[0, 'rgba(255,255,255,0.25)'], [1, 'rgba(0,0,0,0.35)']]); c.fillRect(S.x, S.y, S.w, S.h);
    c.save(); c.filter = 'blur(5px)'; c.fillStyle = 'rgba(15,15,20,0.9)';
    // body + head, screaming
    c.beginPath(); c.moveTo(cx - 210, S.y + S.h + 20); c.bezierCurveTo(cx - 190, cy + 40, cx - 90, cy, cx - 40, cy - 10); c.lineTo(cx + 40, cy - 10); c.bezierCurveTo(cx + 90, cy, cx + 190, cy + 40, cx + 210, S.y + S.h + 20); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(cx + 10, cy - 95, 78, 105, 0.12, 0, TAU); c.fill();
    // two hands pressed on the glass
    for (const s of [-1, 1]) {
      c.save(); c.translate(cx + s * 185, cy - 70); c.rotate(s * 0.25);
      c.beginPath(); c.ellipse(0, 30, 52, 62, 0, 0, TAU); c.fill();
      for (let f = 0; f < 5; f++) { const a = -1.0 + f * 0.5; c.save(); c.translate(Math.sin(a) * 40, -10); c.rotate(a * 0.55); c.beginPath(); c.roundRect(-12, -95 + Math.abs(f - 2) * 14, 24, 95, 12); c.fill(); c.restore(); }
      c.beginPath(); c.moveTo(-30, 70); c.lineTo(-60 * s * 0 - 40, 200); c.lineTo(40, 200); c.lineTo(30, 70); c.fill();
      c.restore();
    }
    c.restore();
    // screaming mouth + glowing eyes
    shape(() => c.ellipse(cx + 18, cy - 55, 22, 34, 0.12, 0, TAU), '#000', 0);
    for (const s of [-1, 1]) { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 20; shape(() => c.ellipse(cx + 10 + s * 32, cy - 125, 13, 8, 0, 0, TAU), '#ffffff', 0); c.restore(); }
    scanlines(S, 0.12);
  });
  shape(path, null, 10);
  glow(cx, cy, 800, T.glow, 0.55);
}
function shakeLines(x, y, s, flip) { c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, 1); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, s + i * 30, -2.5, -1.85); c.lineWidth = 12; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); } c.restore(); }

// ---------------- compose panel ----------------
room();
const conf = {
  eyemouth: { design: 'wood', x: PW / 2 + 10, y: 470, s: 0.98, rot: -0.04, stand: [PW / 2, 790, 720, false] },
  hand: { design: 'smalltable', x: PW / 2, y: 480, s: 1.0, rot: 0.02, stand: [PW / 2, 760, 820, true] },
  glitch: { design: 'black', x: PW / 2 - 95, y: 480, s: 0.9, rot: -0.05, stand: [PW / 2 - 95, 790, 720, false] },
  silhouette: { design: 'portable', x: PW / 2, y: 470, s: 0.98, rot: 0.03, stand: [PW / 2, 790, 760, false] },
}[V];
if (V !== 'eyemouth') glow(conf.x, conf.y, 760, T.glow, T.glowA * 0.55); else glow(conf.x, conf.y, 820, T.glow, 0.6);
table(...conf.stand);
c.save(); c.translate(conf.x, conf.y); c.rotate(conf.rot); c.scale(conf.s, conf.s);
const S = tvBody(conf.design);
shape(() => c.roundRect(S.x - 28, S.y - 28, S.w + 56, S.h + 56, S.r + 22), lin(0, S.y, 0, S.y + S.h, [[0, '#3a3e47'], [1, '#1c1e24']]), 10);
({ eyemouth: screenEyeMouth, hand: screenHand, glitch: (s) => screenGlitch(s, 77), silhouette: screenSilhouette })[V](S);
c.restore();
shakeLines(conf.x - 380, conf.y - 230, 90, false); shakeLines(conf.x + 380, conf.y - 240, 90, true);
c.fillStyle = rad(PW / 2, PH / 2, 300, 760, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(20,0,5,0.35)']]); c.fillRect(0, 0, PW, PH);

// ---------------- compose thumbnail: red background + white-framed box on the right ----------------
c = main;
c.fillStyle = '#fc1d2d'; c.fillRect(0, 0, W, H);
const BX = 885, BY = 8, BW = 1027, BH = 1064, B = 20;
c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 18; c.fillStyle = '#ffffff'; c.fillRect(BX, BY, BW, BH); c.restore();
c.lineWidth = 7; c.strokeStyle = INK; c.strokeRect(BX, BY, BW, BH);
c.drawImage(sc, BX + B, BY + B, BW - 2 * B, BH - 2 * B);
c.lineWidth = 6; c.strokeRect(BX + B, BY + B, BW - 2 * B, BH - 2 * B);
window.done = true;
