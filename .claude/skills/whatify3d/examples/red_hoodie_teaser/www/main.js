import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { drawBust, drawFigure, drawFingers, drawPeekEyes } from './chars.js';
import * as O from './overlay.js';

await Promise.all(['700', '800', '900'].map(w => document.fonts.load(`${w} 40px Montserrat`)));
const W = 1920, H = 1080, FPS = 30;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b0a09');
const camera = new THREE.PerspectiveCamera(62, W / H, 0.05, 100);
scene.add(new THREE.HemisphereLight(0xfbf8f2, 0xf3f0ea, 1.6));
const sun = new THREE.DirectionalLight(0xfff4e6, 0.3); sun.position.set(0.4, 1, 0.5); scene.add(sun);

// ---------- helpers ----------
function lineMat(color = '#3a3833', w = 2) { const m = new LineMaterial({ color, linewidth: w }); m.resolution.set(W, H); return m; }
function outline(mesh, color = '#3a3833', w = 2, th = 20) {
  const g = new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(mesh.geometry, th));
  const l = new LineSegments2(g, lineMat(color, w)); mesh.add(l); return l;
}
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
const lam = (o) => new THREE.MeshLambertMaterial(o);
function add(geo, mat, x, y, z, opts = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx; if (opts.ry) m.rotation.y = opts.ry; if (opts.rz) m.rotation.z = opts.rz;
  if (opts.line !== false) outline(m, opts.lc, opts.lw ?? 2);
  scene.add(m); return m;
}
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- set: school hallway (x: -1.3..1.3 between locker faces, z: 6..-36, h 3.0) ----------
const Z0 = 6, Z1 = -36, LEN = Z0 - Z1, ZC = (Z0 + Z1) / 2;
const floorTex = canvasTex(512, 128, (c) => {
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
    let col = ((i + j) % 2) ? '#e4e2d7' : '#eeece2';
    if (i === 3 || i === 4) col = ((i + j) % 2) ? '#5aa576' : '#a4d3b2';
    c.fillStyle = col; c.fillRect(i * 64, j * 64, 64, 64);
    c.strokeStyle = 'rgba(110,108,98,0.5)'; c.lineWidth = 2; c.strokeRect(i * 64 + 1, j * 64 + 1, 62, 62);
  }
}, 1, LEN / 0.65);
add(new THREE.PlaneGeometry(2.6, LEN), lam({ map: floorTex }), 0, 0, ZC, { rx: -Math.PI / 2, line: false });

const lockerFace = (L) => canvasTex(128, 576, (c, w, h) => {
  c.fillStyle = '#4a76b8'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(8, 8, w - 16, h - 16);
  c.strokeStyle = '#1d3463'; c.lineWidth = 5; c.strokeRect(2, 2, w - 4, h - 4);
  c.fillStyle = '#bd2e2e'; c.fillRect(0, 192, w, 28);
  c.fillStyle = '#132548'; c.fillRect(0, 190, w, 3); c.fillRect(0, 219, w, 3);
  for (const y of [42, 60, 78, 482, 500, 518]) c.fillRect(30, y, 68, 8);
  c.fillStyle = '#cfd2d8'; c.fillRect(96, 300, 13, 50); c.lineWidth = 2; c.strokeRect(96, 300, 13, 50);
}, L / 0.4, 1);
function lockers(side, za, zb) {
  const L = za - zb, zc = (za + zb) / 2, plain = lam({ color: '#4471b2' }), face = lam({ map: lockerFace(L) });
  const mats = side < 0 ? [face, plain, plain, plain, plain, plain] : [plain, face, plain, plain, plain, plain];
  add(new THREE.BoxGeometry(0.4, 1.8, L), mats, side * 1.5, 1.05, zc, { lw: 2.5 });
  add(new THREE.BoxGeometry(0.4, 0.15, L), lam({ color: '#3f8f5f' }), side * 1.5, 0.075, zc);
  add(new THREE.BoxGeometry(0.44, 0.04, L), lam({ color: '#33589a' }), side * 1.5, 1.97, zc);
}
lockers(-1, Z0, Z1);
lockers(1, Z0, -9.4); lockers(1, -10.6, Z1);
for (const s of [-1, 1]) {
  add(new THREE.PlaneGeometry(LEN, 1.05), lam({ color: '#f4ead2' }), s * 1.3, 2.475, ZC, { ry: s < 0 ? Math.PI / 2 : -Math.PI / 2, line: false });
  add(new THREE.BoxGeometry(0.02, 0.05, LEN), lam({ color: '#e2c040' }), s * 1.29, 2.87, ZC, { lw: 1.5 });
}
// classroom door (right wall)
const doorTex = canvasTex(256, 540, (c, w, h) => {
  c.fillStyle = '#c9a47c'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(120,80,45,0.35)'; c.lineWidth = 2; for (let x = 20; x < w; x += 34) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 6, h); c.stroke(); }
  c.fillStyle = '#a7c9df'; c.fillRect(70, 60, 116, 150); c.strokeStyle = '#2b2320'; c.lineWidth = 6; c.strokeRect(70, 60, 116, 150);
  c.beginPath(); c.moveTo(80, 190); c.lineTo(170, 80); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#d7d9de'; c.fillRect(205, 280, 30, 14); c.strokeStyle = '#2b2320'; c.lineWidth = 3; c.strokeRect(205, 280, 30, 14);
});
add(new THREE.BoxGeometry(0.08, 2.22, 1.14), lam({ color: '#6f8f4f' }), 1.31, 1.11, -10, { lw: 2.5 });
add(new THREE.BoxGeometry(0.06, 2.1, 1.0), [lam({ color: '#c9a47c' }), lam({ map: doorTex }), lam({ color: '#c9a47c' }), lam({ color: '#c9a47c' }), lam({ color: '#c9a47c' }), lam({ color: '#c9a47c' })], 1.28, 1.05, -10, { lw: 2.5 });
// fire bell (left wall)
const bell = add(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 28), lam({ color: '#c8302c' }), -1.26, 2.45, -7, { rz: Math.PI / 2, lw: 2.5 });
// poster (right wall)
const posterTex = canvasTex(256, 320, (c, w, h) => {
  c.fillStyle = '#f3d36b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2b2320'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
  c.fillStyle = '#2d5baa'; c.font = '900 46px Montserrat'; c.textAlign = 'center'; c.fillText('BE', w / 2, 80); c.fillText('KIND', w / 2, 130);
  c.beginPath(); c.arc(w / 2, 220, 52, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 6; c.stroke();
  c.beginPath(); c.arc(w / 2, 225, 28, 0.2, Math.PI - 0.2); c.stroke(); c.fillStyle = '#2b2320'; c.fillRect(w / 2 - 22, 200, 10, 14); c.fillRect(w / 2 + 12, 200, 10, 14);
});
add(new THREE.PlaneGeometry(0.5, 0.62), lam({ map: posterTex }), 1.285, 2.42, -3.0, { ry: -Math.PI / 2 });
// ceiling with a hole for the tile
const cs = new THREE.Shape(); cs.moveTo(-1.3, Z1); cs.lineTo(1.3, Z1); cs.lineTo(1.3, Z0); cs.lineTo(-1.3, Z0); cs.closePath();
const hp = new THREE.Path(); hp.moveTo(-0.3, -4.5); hp.lineTo(-0.3, -3.9); hp.lineTo(0.3, -3.9); hp.lineTo(0.3, -4.5); hp.closePath(); cs.holes.push(hp);
const ceilDraw = (c, w, h) => {
  c.fillStyle = '#eef0ec'; c.fillRect(0, 0, w, h);
  const r = rng(3); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(120,118,110,${0.08 + r() * 0.12})`; c.fillRect(r() * w, r() * h, 2, 2); }
  c.strokeStyle = '#b3b1a7'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.moveTo(0, 0); c.lineTo(0, h); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
};
const ceilTex = canvasTex(256, 256, ceilDraw, 1 / 1.2, 1 / 1.2); ceilTex.offset.set(0.25, 0.25);
add(new THREE.ShapeGeometry(cs), lam({ map: ceilTex, side: THREE.DoubleSide }), 0, 3.0, 0, { rx: Math.PI / 2, line: false });
const panelTex = canvasTex(128, 256, (c, w, h) => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(170,180,190,0.6)'; c.lineWidth = 2;
  for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
});
for (const z of [1.5, -2.1, -5.7, -9.3, -12.9, -16.5, -20.1, -23.7, -27.3, -30.9, -34.5])
  add(new THREE.PlaneGeometry(0.6, 1.2), new THREE.MeshBasicMaterial({ map: panelTex }), 0, 2.996, z, { rx: Math.PI / 2, lw: 2 });
// recess above the hole + the sliding tile
add(new THREE.BoxGeometry(0.6, 0.6, 0.6), new THREE.MeshBasicMaterial({ color: '#070606', side: THREE.BackSide }), 0, 3.3, -4.2, { line: false });
const tileTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#eef0ec'; c.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 220; i++) { c.fillStyle = `rgba(120,118,110,${0.1 + r() * 0.1})`; c.fillRect(r() * w, r() * h, 2, 2); } });
const tile = add(new THREE.BoxGeometry(0.6, 0.025, 0.6), lam({ map: tileTex }), 0, 2.99, -4.2, { lw: 2 });
// end walls
add(new THREE.PlaneGeometry(2.6, 3), lam({ color: '#ede1c4' }), 0, 1.5, Z1, { line: false });
const ddTex = canvasTex(512, 560, (c, w, h) => {
  c.fillStyle = '#3e6fb5'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1b2f55'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
  for (const x of [70, 326]) { c.fillStyle = '#bcd8ea'; c.fillRect(x, 60, 116, 190); c.strokeRect(x, 60, 116, 190); }
  c.fillStyle = '#c9ccd2'; c.fillRect(40, 300, 432, 22); c.strokeRect(40, 300, 432, 22);
});
add(new THREE.BoxGeometry(2.0, 2.2, 0.06), lam({ map: ddTex }), 0, 1.1, Z1 + 0.03, { lw: 2.5 });
const exitTex = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#c8302c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 64px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', w / 2, h / 2 + 4); });
add(new THREE.BoxGeometry(0.5, 0.19, 0.05), lam({ map: exitTex }), 0, 2.5, Z1 + 0.05, { lw: 2 });
add(new THREE.PlaneGeometry(2.6, 3), lam({ color: '#ede1c4' }), 0, 1.5, Z0, { ry: Math.PI, line: false });
const corkTex = canvasTex(512, 320, (c, w, h) => {
  c.fillStyle = '#c99a62'; c.fillRect(0, 0, w, h); const r = rng(5);
  for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(110,70,30,${r() * 0.25})`; c.fillRect(r() * w, r() * h, 2, 2); }
  const cols = ['#f6f1e4', '#f3d36b', '#9fd0ae', '#f0a3a0', '#a7c9df'];
  for (let i = 0; i < 7; i++) { const x = 20 + (i % 4) * 122 + r() * 10, y = 20 + Math.floor(i / 4) * 150 + r() * 14; c.save(); c.translate(x + 50, y + 60); c.rotate((r() - 0.5) * 0.12); c.fillStyle = cols[i % 5]; c.fillRect(-50, -60, 100, 120); c.strokeStyle = '#2b2320'; c.lineWidth = 3; c.strokeRect(-50, -60, 100, 120); c.fillStyle = '#9a958b'; for (let k = 0; k < 4; k++) c.fillRect(-36, -36 + k * 20, 60 + r() * 12, 5); c.restore(); }
  c.strokeStyle = '#6f4a28'; c.lineWidth = 16; c.strokeRect(0, 0, w, h);
});
add(new THREE.BoxGeometry(1.4, 0.86, 0.04), lam({ map: corkTex }), 0, 1.55, Z0 - 0.03, { ry: Math.PI, lw: 2.5 });
const banTex = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#3f8f5f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 58px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GO OWLS!', w / 2, h / 2 + 4); });
add(new THREE.BoxGeometry(1.7, 0.3, 0.03), lam({ map: banTex }), 0, 2.45, Z0 - 0.03, { ry: Math.PI, lw: 2 });

// ---------- characters ----------
const figCan = document.createElement('canvas'); figCan.width = 600; figCan.height = 1100;
const figTex = new THREE.CanvasTexture(figCan); figTex.colorSpace = THREE.SRGBColorSpace;
const FIG_H = 1.502, FIG_W = FIG_H * 600 / 1100;
const figGeo = new THREE.PlaneGeometry(FIG_W, FIG_H); figGeo.translate(0, FIG_H / 2 - (50 / 1100) * FIG_H, 0);
const fig = new THREE.Mesh(figGeo, new THREE.MeshBasicMaterial({ map: figTex, transparent: true, depthWrite: false })); scene.add(fig);
const shadowTex = canvasTex(128, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(40,30,25,0.45)'); g.addColorStop(1, 'rgba(40,30,25,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
function placeFig(view, x, z, phase, st) {
  const c = figCan.getContext('2d'); c.clearRect(0, 0, 600, 1100); c.save(); c.translate(300, 130); c.scale(200, 200); drawFigure(c, view, phase, st); c.restore(); figTex.needsUpdate = true;
  fig.position.set(x, 0, z); fig.lookAt(camera.position.x, 0, camera.position.z); shadow.position.set(x, 0.004, z);
  fig.visible = shadow.visible = true;
}
// Hall Monitor parts
const fingCan = document.createElement('canvas'); fingCan.width = 512; fingCan.height = 256;
const fingTex = new THREE.CanvasTexture(fingCan); fingTex.colorSpace = THREE.SRGBColorSpace;
const fingers = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.32), new THREE.MeshBasicMaterial({ map: fingTex, transparent: true, depthWrite: false }));
fingers.position.set(0, 2.84, -3.905); scene.add(fingers);
const eyeCan = document.createElement('canvas'); eyeCan.width = 512; eyeCan.height = 160;
const eyeTex = new THREE.CanvasTexture(eyeCan); eyeTex.colorSpace = THREE.SRGBColorSpace;
const eyes = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.16), new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true, depthWrite: false })); scene.add(eyes);
const whistle = new THREE.Group(); whistle.position.set(0.2, 3.0, -4.1); scene.add(whistle);
{
  const cord = new LineSegments2(new LineSegmentsGeometry().setPositions([0, 0, 0, 0, -0.95, 0]), lineMat('#c8302c', 3)); whistle.add(cord);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.09, 20), lam({ color: '#c3c7cc' })); w.rotation.z = Math.PI / 2; w.position.set(0.02, -0.98, 0); outline(w, '#2b2320', 2); whistle.add(w);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 8, 20), lam({ color: '#c3c7cc' })); ring.position.set(0, -0.945, 0); whistle.add(ring);
}

// ---------- compositing canvases ----------
const sceneCan = document.createElement('canvas'); sceneCan.width = W; sceneCan.height = H; const sctx = sceneCan.getContext('2d');
const overCan = document.createElement('canvas'); overCan.width = W; overCan.height = H; const octx = overCan.getContext('2d');

const SHOTS = [{ id: 1, a: 0, b: 45 }, { id: 2, a: 45, b: 87 }, { id: 3, a: 87, b: 126 }, { id: 4, a: 126, b: 162 }, { id: 5, a: 162, b: 210 }, { id: 6, a: 210, b: 258 }, { id: 7, a: 258, b: 300 }];
// Narration line per shot. House rule: NO bottom captions, so these are never drawn. Use them as the VO script.
const LINES = { 1: "SCHOOL ENDED AN HOUR AGO.", 2: "BUT YOU'RE STILL HERE.", 3: 'A CEILING TILE SLIDES OPEN...', 4: "DON'T LOOK UP.", 5: 'JUST KEEP WALKING.', 7: 'RUN.' };
const clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
function cam(fov, p, l) { camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(...p); camera.lookAt(...l); }
function monster(n, peekY, glow) {
  drawFingers(fingCan.getContext('2d'), 512, 256, n / FPS); fingTex.needsUpdate = true; fingers.visible = true;
  drawPeekEyes(eyeCan.getContext('2d'), 512, 160, glow); eyeTex.needsUpdate = true; eyes.visible = true; eyes.position.set(0, peekY, -4.46); eyes.rotation.set(0, 0, 0);
  whistle.visible = true; const t = n / FPS; whistle.rotation.set(0.06 * Math.sin(t * 2.1), 0, 0.22 * Math.sin(t * 2 * Math.PI * 0.55));
  tile.visible = false;
}

async function renderFrame(n) {
  const t = n / FPS, sh = SHOTS.find(s => n >= s.a && n < s.b), u = (n - sh.a) / (sh.b - sh.a);
  fig.visible = shadow.visible = fingers.visible = eyes.visible = whistle.visible = false;
  tile.visible = true; tile.position.set(0, 2.99, -4.2); tile.rotation.set(0, 0, 0);
  let blur = 0, bust = null;
  switch (sh.id) {
    case 1: { const fz = 0.7 - 1.4 * u; cam(64, [0.42, 1.55, fz + 1.75 - 0.25 * u], [-0.05, 1.12, -20]); placeFig('back', -0.18, fz, t * 2 * Math.PI); break; }
    case 2: {
      cam(52, [0, 1.45, 2.3], [0, 1.6, 10]); blur = 10;
      const gx = n < 58 ? -0.7 : n < 74 ? 0.7 : 0.1, bl = { 66: 0.5, 67: 1, 68: 1, 69: 0.5 }[n] || 0;
      bust = { x: 960, y: 450 + 5 * Math.sin(t * 5), s: 470 * (1 + 0.045 * u), st: { gx, gy: 0.1, blink: bl, worry: 0.3, sway: Math.sin(t * 4) } };
      break;
    }
    case 3: {
      cam(68, [0.05, 1.25, -2.35 - 0.3 * u], [0, 3.0, -4.3]);
      const p = ease((n - 93) / 22); tile.position.set(0, 2.99 + 0.07 * p, -4.2 - 0.33 * p); tile.rotation.x = -0.18 * p;
      if (n >= 111) { drawPeekEyes(eyeCan.getContext('2d'), 512, 160, clamp((n - 111) / 5)); eyeTex.needsUpdate = true; eyes.visible = true; eyes.position.set(0, 3.06, -4.12); eyes.rotation.set(0.8, 0, 0); }
      break;
    }
    case 4: {
      cam(56, [0.55, 1.3, 1.6], [-0.15, 2.0, 10]); blur = 12;
      const up = ease((n - 127) / 4);
      bust = { x: 960 + 2 * Math.sin(n * 1.7), y: 460, s: 470 * (1.03 + 0.07 * u), st: { gx: 0.15, gy: -1.0 * up, blink: 0, worry: 0.9, mouth: n >= 138 ? 0.55 : 0, sway: 0 } };
      break;
    }
    case 5: {
      cam(58, [0.12, 1.28, -0.35 + 0.2 * u], [0.05, 2.35, -8]);
      placeFig('front', -0.42, -1.85 + 0.3 * u, t * 2 * Math.PI * 0.7, { gx: 0, gy: 0.15, worry: 0.75 });
      monster(n, 3.06 - 0.1 * ease((n - 168) / 26), 1);
      break;
    }
    case 6: {
      cam(58, [0.12, 1.28, -0.15], [0.05, 2.35, -8]); blur = 26;
      placeFig('front', -0.42, -1.55, 210 / FPS * 2 * Math.PI * 0.7, { gx: 0, gy: 0.15, worry: 0.75 });
      monster(n, 2.96, 1);
      break;
    }
    case 7: {
      const ph = t * 2 * Math.PI * 1.6;
      cam(68, [0.03 * Math.sin(ph), 1.42 + 0.05 * Math.abs(Math.sin(ph)), 3.4 - 4.4 * u], [0.1 * Math.sin(ph * 0.5), 1.45, -30]);
      camera.rotation.z += 0.02 * Math.sin(ph);
      monster(n, 2.96, 1);
      break;
    }
  }
  renderer.render(scene, camera);
  // scene layer
  sctx.clearRect(0, 0, W, H);
  if (blur) { sctx.filter = `blur(${blur}px)`; sctx.drawImage(renderer.domElement, -60, -34, W + 120, H + 68); sctx.filter = 'none'; }
  else sctx.drawImage(renderer.domElement, 0, 0);
  if (bust) { sctx.save(); sctx.translate(bust.x, bust.y); sctx.scale(bust.s, bust.s); drawBust(sctx, bust.st); sctx.restore(); }
  // overlay layer
  octx.clearRect(0, 0, W, H);
  octx.save();
  if (sh.id === 7) {
    const ages = [n - 262, n - 271].filter(a => a >= 0 && a < 4);
    if (ages.length) { const a = ages[0], amp = [16, 10, 5, 2][a]; octx.translate(a % 2 ? -amp : amp, a % 2 ? amp * 0.6 : -amp * 0.6); }
    const flash = [n - 262, n - 271].reduce((m, a) => (a >= 0 && a < 4 ? Math.max(m, [0.28, 0.18, 0.1, 0.04][a]) : m), 0);
    octx.fillStyle = `rgba(205,45,55,${0.14 + flash})`; octx.fillRect(-40, -40, W + 80, H + 80);
    O.paperScraps(octx, n - 259);
    O.slamWord(octx, 'RUN', 600, 470, 230, n - 262);
    O.slamWord(octx, 'NOW', 1320, 500, 230, n - 271, -0.05);
  }
  octx.restore();
  if (sh.id === 4) O.callout(octx, "DON'T LOOK UP", n - 130);
  if (sh.id === 6) {
    O.ruleCard(octx, n - 210, '01', [{ t: 'IN' }, { t: 'THE' }, { t: 'HALLWAY...', red: true }], [6, 9, 12], 'NEVER LOOK UP.', 22, 1);
    O.subscribePill(octx, n - 232, n >= 246);
  }
  if (n >= 210 && n <= 212) { O.sliceGlitch(sctx, n * 13, [70, 45, 22][n - 210]); O.sliceGlitch(octx, n * 13, [70, 45, 22][n - 210]); }
  return { scene: sceneCan.toDataURL('image/png'), overlay: overCan.toDataURL('image/png') };
}

window.renderFrame = renderFrame;
window.ready = true;
