import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { drawBust, drawFigure } from './chars.js';
import { drawSitterStanding, drawSitterSeated, drawSitterHead, drawRemoteHand } from './people.js';
import * as TVP from './tv.js';
import * as O from './overlay.js';
import { buildPlan, FPS, DUR } from './plan.js';

await Promise.all(['600', '700', '800', '900'].map(w => document.fonts.load(`${w} 40px Montserrat`)).concat([document.fonts.load('40px VT323')]));
const TIMING = await (await fetch('/www/timing.json')).json();
const PLAN = buildPlan(TIMING);
window.PLAN_INFO = { shots: PLAN.shots.length, frames: Math.round(DUR * FPS) };

const W = 1920, H = 1080;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b0a09');
const camera = new THREE.PerspectiveCamera(60, W / H, 0.03, 60);
scene.add(new THREE.HemisphereLight(0xfbf8f2, 0xf0ece4, 1.55));
const sun = new THREE.DirectionalLight(0xfff4e6, 0.3); sun.position.set(0.4, 1, 0.5); scene.add(sun);

// ---------- helpers ----------
const lineMats = [];
function lineMat(color = '#3a3833', w = 2) { const m = new LineMaterial({ color, linewidth: w }); m.resolution.set(W, H); lineMats.push(m); return m; }
function outline(mesh, color = '#3a3833', w = 2, th = 20) {
  const g = new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(mesh.geometry, th));
  const l = new LineSegments2(g, lineMat(color, w)); mesh.add(l); return l;
}
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
const lam = (o) => new THREE.MeshLambertMaterial(o);
const basic = (o) => new THREE.MeshBasicMaterial(o);
function add(geo, mat, x, y, z, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
  if (o.line !== false) outline(m, o.lc, o.lw ?? 2);
  (o.parent || scene).add(m); return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const rng = TVP.rng;
const clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

// ---------- walls (two-tone: teal wainscot, chair rail, butter upper) ----------
function wall(x0, z0, x1, z1, y0 = 0, y1 = 2.6, scheme = 'living') {
  const len = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  const C = { living: ['#66aaac', '#e8d3b2', '#f4efe4'], hall: ['#4b5668', '#5d6a7d', '#3e4757'], kitchen: ['#f2efe6', '#a4d3b2', '#ffffff'] }[scheme];
  const seg = (ya, yb, col, th = 0.08) => { if (yb <= ya) return; const g = alongX ? box(len, yb - ya, th) : box(th, yb - ya, len); add(g, lam({ color: col }), cx, (ya + yb) / 2, cz, { lw: 2 }); };
  seg(y0, Math.min(y1, 0.9), C[0]); if (y1 > 0.9) { seg(Math.max(y0, 0.9), y1, C[1]); if (y0 < 0.93) seg(0.9, 0.95, C[2], 0.11); }
}
// living room x[-3,3] z[-3,3]
wall(-3, -3, 3, -3); wall(-3, 3, 3, 3);
wall(-3, -3, -3, 0.2); wall(-3, 1.4, -3, 3); wall(-3, 0.2, -3, 1.4, 2.1, 2.6);
wall(3, -3, 3, -2.4); wall(3, -1.2, 3, 1.6); wall(3, 2.5, 3, 3); wall(3, -2.4, 3, -1.2, 2.1, 2.6); wall(3, 1.6, 3, 2.5, 2.15, 2.6);
const woodTex = (base, line) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const r = rng(4); c.strokeStyle = line; c.lineWidth = 3; for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); const o = r() * w; c.beginPath(); c.moveTo(o, y); c.lineTo(o, y + 32); c.stroke(); } for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(90,50,20,${r() * 0.12})`; c.fillRect(r() * w, r() * h, 18, 2); } }, 3, 3);
add(new THREE.PlaneGeometry(6, 6), lam({ map: woodTex('#c08a5c', 'rgba(110,64,32,0.55)') }), 0, 0, 0, { rx: -Math.PI / 2, line: false });
add(new THREE.PlaneGeometry(6, 6), lam({ color: '#f6f3ec' }), 0, 2.6, 0, { rx: Math.PI / 2, line: false });
add(new THREE.CylinderGeometry(0.28, 0.32, 0.06, 32), basic({ color: '#fff6dc' }), 0, 2.57, 0.2, { lw: 2 });
// hallway x[-8,-3] z[0.2,1.4]
wall(-8, 0.2, -3, 0.2, 0, 2.6, 'hall'); wall(-8, 1.4, -3, 1.4, 0, 2.6, 'hall'); wall(-8, 0.2, -8, 1.4, 0, 2.6, 'hall');
add(new THREE.PlaneGeometry(5, 1.2), lam({ map: woodTex('#6b4a33', 'rgba(30,18,10,0.6)') }), -5.5, 0.002, 0.8, { rx: -Math.PI / 2, line: false });
add(new THREE.PlaneGeometry(5, 1.2), lam({ color: '#3a4250' }), -5.5, 2.6, 0.8, { rx: Math.PI / 2, line: false });
for (const [x, z, ry] of [[-4.6, 0.25, 0], [-6.6, 1.35, Math.PI]]) add(box(0.85, 2.05, 0.05), lam({ color: '#7a5a3c' }), x, 1.025, z, { ry, lw: 2.5 });
add(box(0.6, 0.6, 0.04), lam({ color: '#1d2b4f' }), -7.97, 1.55, 0.8, { ry: Math.PI / 2, lw: 3 });
// kitchen x[3,6.5] z[-3,0]
wall(3, -3, 6.5, -3, 0, 2.6, 'kitchen'); wall(6.5, -3, 6.5, 0, 0, 2.6, 'kitchen'); wall(3, 0, 6.5, 0, 0, 2.6, 'kitchen');
add(new THREE.PlaneGeometry(3.5, 3), lam({ map: canvasTex(128, 128, (c) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#e9e4d6' : '#9fd0ae'; c.fillRect(i * 32, j * 32, 32, 32); } }, 3, 3) }), 4.75, 0.002, -1.5, { rx: -Math.PI / 2, line: false });
add(new THREE.PlaneGeometry(3.5, 3), lam({ color: '#f6f3ec' }), 4.75, 2.6, -1.5, { rx: Math.PI / 2, line: false });
add(box(0.62, 0.9, 2.4), lam({ color: '#f4f1ea' }), 6.18, 0.45, -1.6, { lw: 2.5 });
add(box(0.66, 0.05, 2.44), lam({ color: '#d8433d' }), 6.16, 0.92, -1.6, { lw: 2 });
add(box(0.4, 0.7, 2.4), lam({ color: '#a4d3b2' }), 6.28, 1.95, -1.6, { lw: 2.5 });
add(box(0.75, 1.9, 0.7), lam({ color: '#f7f7f2' }), 3.5, 0.95, -2.62, { lw: 2.5 });
add(box(0.5, 0.45, 0.04), lam({ color: '#1d2b4f' }), 6.47, 1.5, -1.6, { ry: Math.PI / 2, lw: 3 });
for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 16), lam({ color: ['#d8ae36', '#d8433d', '#4a76b8'][i] }), 6.1, 1.0, -2.2 + i * 0.25, { lw: 1.5 });
// ---------- living room furniture ----------
const COUCH = '#497f5d', COUCH2 = '#5f9a72';
add(box(2.1, 0.42, 0.85), lam({ color: COUCH }), 0, 0.21, 1.35, { lw: 2.5 });
for (let i = -1; i <= 1; i++) add(box(0.66, 0.12, 0.76), lam({ color: COUCH2 }), i * 0.68, 0.48, 1.3, { lw: 2 });
add(box(2.1, 0.44, 0.22), lam({ color: COUCH }), 0, 0.62, 1.67, { lw: 2.5 });
for (const s of [-1, 1]) add(box(0.2, 0.62, 0.85), lam({ color: COUCH }), s * 1.12, 0.31, 1.35, { lw: 2.5 });
add(new THREE.PlaneGeometry(2.6, 1.9), lam({ map: canvasTex(256, 192, (c, w, h) => { c.fillStyle = '#c8302c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2d39a'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28); c.lineWidth = 4; c.strokeRect(34, 34, w - 68, h - 68); c.fillStyle = '#f2d39a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(64 + i * 32, h / 2, 9, 0, 7); c.fill(); } }) }), 0, 0.004, 0.2, { rx: -Math.PI / 2, line: false });
add(box(1.1, 0.05, 0.55), lam({ color: '#b07e59' }), 0, 0.42, 0.1, { lw: 2 });
for (const [x, z] of [[-0.5, -0.12], [0.5, -0.12], [-0.5, 0.32], [0.5, 0.32]]) add(box(0.05, 0.4, 0.05), lam({ color: '#8e5a33' }), x, 0.2, z, { lw: 1.5 });
add(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 16), lam({ color: '#4a76b8' }), 0.25, 0.5, 0.05, { lw: 1.5 });
add(new THREE.CylinderGeometry(0.14, 0.1, 0.08, 20), lam({ color: '#f4efe4' }), -0.2, 0.49, 0.12, { lw: 1.5 });
// side table + lamp
add(box(0.45, 0.55, 0.45), lam({ color: '#8e5a33' }), 1.5, 0.275, 1.35, { lw: 2 });
add(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 10), lam({ color: '#d8ae36' }), 1.5, 0.75, 1.35, { lw: 1.5 });
add(new THREE.CylinderGeometry(0.13, 0.2, 0.25, 20, 1, true), basic({ color: '#ffe3a3', side: THREE.DoubleSide }), 1.5, 1.05, 1.35, { lw: 2 });
// TV stand + CRT TV
add(box(1.3, 0.5, 0.5), lam({ color: '#8e5a33' }), 0, 0.25, -2.72, { lw: 2.5 });
add(box(1.2, 0.02, 0.02), lam({ color: '#5a3a22' }), 0, 0.25, -2.465, { lw: 1 });
add(box(0.42, 0.08, 0.3), lam({ color: '#2b2d33' }), -0.35, 0.12, -2.62, { lw: 1.5 });
const TVX = -0.09, TVY = 0.89, TVZ = -2.414, SW = 0.66, SHh = 0.495;
add(box(0.95, 0.74, 0.6), lam({ color: '#4a4e57' }), 0, 0.87, -2.72, { lw: 3 });
add(new THREE.PlaneGeometry(0.74, 0.57), basic({ color: '#16181c' }), TVX, TVY, TVZ - 0.003, { lw: 2.5 });
const tvCan = document.createElement('canvas'); tvCan.width = TVP.TW; tvCan.height = TVP.TH; const tvctx = tvCan.getContext('2d');
const tvTex = new THREE.CanvasTexture(tvCan); tvTex.colorSpace = THREE.SRGBColorSpace;
const screenMesh = add(new THREE.PlaneGeometry(SW, SHh), basic({ map: tvTex, toneMapped: false }), TVX, TVY, TVZ, { line: false });
for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 18), lam({ color: '#c9c6bd' }), 0.34, 1.05 - i * 0.14, TVZ + 0.005, { rx: Math.PI / 2, lw: 1.5 });
add(new THREE.SphereGeometry(0.07, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam({ color: '#2b2d33' }), 0, 1.24, -2.72, { lw: 1.5 });
for (const s of [-1, 1]) { const a = add(new THREE.CylinderGeometry(0.008, 0.008, 0.6, 8), lam({ color: '#c9c6bd' }), s * 0.14, 1.5, -2.72, { rz: -s * 0.5, lw: 1.5 }); add(new THREE.SphereGeometry(0.022, 10, 8), lam({ color: '#c9c6bd' }), s * 0.28, 1.76, -2.72, { lw: 1 }); }
// outlet + plug (TV wall), light switch (right wall)
add(box(0.09, 0.14, 0.015), lam({ color: '#f7f5ef' }), 0.75, 0.32, -2.955, { lw: 1.5 });
add(box(0.05, 0.06, 0.06), lam({ color: '#1d1e22' }), 0.75, 0.32, -2.92, { lw: 1.5 });
{ const cord = new LineSegments2(new LineSegmentsGeometry().setPositions([0.75, 0.32, -2.9, 0.62, 0.1, -2.85, 0.62, 0.1, -2.85, 0.4, 0.05, -2.75, 0.4, 0.05, -2.75, 0.25, 0.6, -2.95]), lineMat('#1d1e22', 5)); scene.add(cord); }
add(box(0.015, 0.14, 0.09), lam({ color: '#f7f5ef' }), 2.955, 1.25, 1.25, { lw: 1.5 });
const toggle = add(box(0.03, 0.05, 0.025), lam({ color: '#e8e4da' }), 2.94, 1.27, 1.25, { lw: 1.5 });
// front door (right wall opening z 1.6..2.5)
const doorG = new THREE.Group(); doorG.position.set(2.985, 0, 2.05); scene.add(doorG);
const doorTex = canvasTex(256, 600, (c, w, h) => { c.fillStyle = '#2d5baa'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1b2f55'; c.lineWidth = 8; for (const [x, y, ww, hh] of [[30, 200, 196, 150], [30, 380, 196, 190]]) c.strokeRect(x, y, ww, hh); c.fillStyle = '#9fc3e0'; c.fillRect(40, 40, 176, 130); c.strokeRect(40, 40, 176, 130); });
add(box(0.06, 2.12, 0.88), [lam({ color: '#2d5baa' }), lam({ map: doorTex }), lam({ color: '#2d5baa' }), lam({ color: '#2d5baa' }), lam({ color: '#2d5baa' }), lam({ color: '#2d5baa' })], 0, 1.06, 0, { parent: doorG, lw: 3 });
add(new THREE.SphereGeometry(0.035, 14, 10), lam({ color: '#d8ae36' }), -0.05, 1.0, -0.33, { parent: doorG, lw: 1.5 });
add(box(0.05, 0.02, 0.02), lam({ color: '#1d1e22' }), -0.04, 1.55, 0, { parent: doorG, lw: 1 });
add(new THREE.PlaneGeometry(0.9, 0.5), lam({ color: '#7a5a3c' }), 2.5, 0.003, 2.05, { rx: -Math.PI / 2, line: false });
// window on TV wall (night)
const winTex = canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#141d3a'); g.addColorStop(1, '#24305a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f0d8'; c.beginPath(); c.arc(180, 70, 26, 0, 7); c.fill(); c.fillStyle = '#141d3a'; c.beginPath(); c.arc(192, 62, 24, 0, 7); c.fill(); const r = rng(8); c.fillStyle = '#e8e4c8'; for (let i = 0; i < 26; i++) c.fillRect(r() * w, r() * h * 0.7, 2, 2); c.fillStyle = '#0d1428'; c.beginPath(); c.moveTo(0, h); c.quadraticCurveTo(60, 170, 120, h); c.fill(); });
add(box(1.0, 1.0, 0.03), lam({ map: winTex }), -1.9, 1.55, -2.97, { lw: 3 });
add(box(1.06, 0.05, 0.05), lam({ color: '#f4efe4' }), -1.9, 1.55, -2.95, { lw: 1.5 }); add(box(0.05, 1.06, 0.05), lam({ color: '#f4efe4' }), -1.9, 1.55, -2.95, { lw: 1.5 });
for (const s of [-1, 1]) add(box(0.32, 1.35, 0.06), lam({ color: '#d8ae36' }), -1.9 + s * 0.66, 1.45, -2.9, { lw: 2 });
// floor lamp, pictures, bookshelf
add(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8), lam({ color: '#3a3833' }), 1.65, 0.75, -2.5, { lw: 1 });
add(new THREE.CylinderGeometry(0.16, 0.26, 0.3, 20, 1, true), basic({ color: '#ffe3a3', side: THREE.DoubleSide }), 1.65, 1.6, -2.5, { lw: 2 });
const pic = (x, y, z, ry, col) => add(box(0.5, 0.38, 0.03), lam({ map: canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#f4efe4'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(12, 12, w - 24, h - 24); c.fillStyle = '#4fc26b'; c.beginPath(); c.moveTo(12, h - 12); c.quadraticCurveTo(w / 2, 30, w - 12, h - 12); c.fill(); c.strokeStyle = '#7a5a3c'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); }) }), x, y, z, { ry, lw: 2 });
pic(-0.4, 1.75, 2.96, Math.PI, '#9fc3e0'); pic(0.35, 1.85, 2.96, Math.PI, '#f2b233'); pic(-2.96, 1.7, -1.5, Math.PI / 2, '#f0a3a0');
add(box(0.9, 1.6, 0.35), lam({ color: '#8e5a33' }), 2.3, 0.8, 2.8, { lw: 2.5 });
for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) add(box(0.1, 0.28, 0.24), lam({ color: ['#c8302c', '#4a76b8', '#d8ae36', '#497f5d', '#f4efe4'][(i + j) % 5] }), 1.97 + j * 0.15, 0.2 + i * 0.4, 2.75, { lw: 1 });

// ---------- billboards ----------
function billboard(cw, ch, hm, anchorPx) { // hm = world metres per pixel; anchorPx = canvas y placed on the floor
  const can = document.createElement('canvas'); can.width = cw; can.height = ch;
  const tex = new THREE.CanvasTexture(can); tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(cw * hm, ch * hm); geo.translate(0, ch * hm / 2 - (ch - anchorPx) * hm, 0);
  const mesh = new THREE.Mesh(geo, basic({ map: tex, transparent: true, depthWrite: false })); scene.add(mesh); mesh.visible = false;
  return { can, ctx: can.getContext('2d'), tex, mesh };
}
const RED = billboard(600, 1100, 1.502 / 1100, 1050);
const ENT = billboard(400, 1200, 2.05 / 1121, 1136);
const SIT = billboard(400, 800, 1.45 / 700, 800);
const shadowTex = canvasTex(128, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(40,30,25,0.45)'); g.addColorStop(1, 'rgba(40,30,25,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const redShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), basic({ map: shadowTex, transparent: true, depthWrite: false })); redShadow.rotation.x = -Math.PI / 2; scene.add(redShadow);
const faceTo = (mesh, cam) => mesh.lookAt(cam.position.x, mesh.position.y, cam.position.z);

// ---------- feed (render-to-texture for the TV channels) ----------
const RT = new THREE.WebGLRenderTarget(640, 480); RT.texture.colorSpace = THREE.SRGBColorSpace;
const feedCam = new THREE.PerspectiveCamera(70, 4 / 3, 0.03, 60);
const feedCan = document.createElement('canvas'); feedCan.width = 640; feedCan.height = 480; const fctx = feedCan.getContext('2d');
const fbuf = new Uint8Array(640 * 480 * 4), fimg = fctx.createImageData(640, 480);
const FEEDS = {
  tvpov: [76, [TVX, 1.0, -2.25], [-0.75, 0.9, 2.0]],
  behind: [62, [0.12, 1.55, 2.85], [-0.09, 0.85, -2.6]],
  hall: [72, [-7.7, 2.3, 0.35], [-3.0, 1.0, 0.95]],
  kitchen: [74, [3.25, 2.3, -0.25], [6.2, 0.85, -2.3]],
};
const ENT_POS = [[-3.35, 0.85], [-2.45, 1.8], [-1.5, 2.3], [-0.6, 2.45]];

// ---------- state lookup ----------
const latest = (list, t) => { let s = null; for (const e of list) { if (e.t <= t + 1e-6) s = e; else break; } return s; };
const entState = (t) => { const st = { step: -1, sitter: 'none', look: 0 }; for (const e of PLAN.ent) { if (e.t <= t) Object.assign(st, e.st); else break; } return st; };
function redRaise(t, shot) {
  if (!shot || !shot.p.wave) return 0;
  return 0.5 - 0.5 * Math.cos(2 * Math.PI * 0.45 * Math.max(0, t - shot.a));
}
// world setup for one render pass
function setWorld(t, shot, pass, feed) {
  const es = entState(t), p = shot.p;
  const redMode = p.red || 'sit';
  const cam = pass === 'feed' ? feedCam : camera;
  // Red
  let showRed = true;
  if (pass === 'main' && ['redcu', 'remote', 'final', 'card'].includes(shot.type) && shot.type !== 'card') showRed = false;
  if (pass === 'feed' && feed.empty) showRed = false;
  RED.mesh.visible = redShadow.visible = !!showRed;
  if (showRed) {
    const u = clamp((t - shot.a) / Math.max(0.01, shot.b - shot.a));
    let x = -0.32, z = 1.3, seated = true;
    if (redMode === 'stand') { seated = false; x = -0.09; z = (p.z0 ?? -1.2) + ((p.z1 ?? -1.2) - (p.z0 ?? -1.2)) * ease(u); }
    const front = cam.position.z < z;
    let raise = redRaise(t, shot), tilt = 0;
    if (pass === 'feed' && feed.lag) raise = redRaise(t - feed.lag, shot);
    if (pass === 'feed' && feed.ghostWave) { raise = 0.5 - 0.5 * Math.cos(2 * Math.PI * 0.6 * t); tilt = 0.15 * Math.sin(t * 1.3); }
    const c = RED.ctx; c.clearRect(0, 0, 600, 1100); c.save(); c.translate(300, 130); c.rotate(tilt); c.scale(200, 200);
    const blinkOn = (t % 3.3) < 0.1;
    drawFigure(c, front ? 'front' : 'back', seated ? 0 : t * 2 * Math.PI * 0.6, { seated, noPack: true, raise, worry: 0.5, gy: 0, blink: blinkOn ? 1 : 0 });
    c.restore(); RED.tex.needsUpdate = true;
    RED.mesh.position.set(x, seated ? -0.176 : 0, z); faceTo(RED.mesh, cam); redShadow.position.set(x, 0.004, seated ? z - 0.2 : z);
    redShadow.visible = !seated;
  }
  // standing entity
  const showEnt = !!((pass === 'feed' && es.step >= 0 && !feed.empty) || (pass === 'main' && p.eyes));
  ENT.mesh.visible = showEnt;
  if (showEnt) {
    const [ex, ez] = p.eyes && pass === 'main' ? [-4.3, 0.8] : ENT_POS[es.step];
    const c = ENT.ctx; c.clearRect(0, 0, 400, 1200); c.save(); c.translate(200, 100); c.scale(140, 140);
    drawSitterStanding(c, { eyes: p.eyes ? 1 : (es.step >= 2 ? 1 : 0), tilt: 0.08 + 0.04 * Math.sin(t) }); c.restore(); ENT.tex.needsUpdate = true;
    ENT.mesh.position.set(ex, 0, ez); faceTo(ENT.mesh, cam);
  }
  // seated sitter
  const showSit = !!((pass === 'feed' && es.sitter === 'feed' && !feed.empty) || (pass === 'main' && (es.sitter === 'real' || p.sitterReal)));
  SIT.mesh.visible = showSit;
  if (showSit) {
    const front = cam.position.z < 1.3;
    const c = SIT.ctx; c.clearRect(0, 0, 400, 800); c.save(); c.translate(200, 100); c.scale(140, 140);
    drawSitterSeated(c, front ? 'front' : 'back', { look: es.look }); c.restore(); SIT.tex.needsUpdate = true;
    SIT.mesh.position.set(0.42, 0.05, 1.32); faceTo(SIT.mesh, cam);
  }
  // door knock shake
  doorG.position.x = 2.985 + (p.knock ? 0.006 * Math.sin(t * 60) * (Math.sin(t * 9) > 0.3 ? 1 : 0) : 0);
}
function renderFeed(t, shot, f) {
  const [fov, pos, look] = FEEDS[f.cam];
  feedCam.fov = fov; feedCam.updateProjectionMatrix(); feedCam.position.set(...pos); feedCam.lookAt(...look);
  setWorld(t, shot, 'feed', f);
  renderer.setRenderTarget(RT); renderer.render(scene, feedCam); renderer.setRenderTarget(null);
  renderer.readRenderTargetPixels(RT, 0, 0, 640, 480, fbuf);
  for (let y = 0; y < 480; y++) fimg.data.set(fbuf.subarray((479 - y) * 2560, (480 - y) * 2560), y * 2560);
  fctx.putImageData(fimg, 0, 0);
}
// TV screen content
const offSnap = document.createElement('canvas'); offSnap.width = TVP.TW; offSnap.height = TVP.TH;
function paintTV(n, t, shot) {
  const ev = latest(PLAN.tv, t) || { t: 0, st: { mode: 'show' } }, st = ev.st, since = t - ev.t, seed = n;
  const lastText = latest(PLAN.tv.filter(e => e.st.mode === 'text'), t);
  const ctx = tvctx;
  const drawMode = (s, sinceT, evT) => {
    switch (s.mode) {
      case 'show': TVP.paintShow(ctx, t); break;
      case 'freeze': { TVP.paintShow(ctx, evT); break; }
      case 'text': TVP.paintText(ctx, s.text, s.dur ? sinceT / s.dur : 1, { shake: s.shake, seed }); break;
      case 'rules': TVP.paintRules(ctx, s.dur ? 1 + sinceT / s.dur * 7 : 7, seed, s.hi ?? -1); break;
      case 'wave': TVP.paintWave(ctx, t, s.from + (s.to - s.from) * clamp(sinceT / 3), seed); break;
      case 'porch': TVP.paintPorch(ctx, s.who, { wrong: s.wrong || 0, talk: s.talk ? 0.5 + 0.5 * Math.sin(t * 14) : 0, tilt: (s.wrong || 0) * 0.12 }, t); break;
      case 'feed': { renderFeed(t, shot, s); TVP.paintFeed(ctx, feedCan, s.label, s.osd, t, {}); break; }
      case 'black': TVP.paintBlack(ctx); break;
      default: TVP.paintStatic(ctx, seed, 1);
    }
  };
  if (st.mode === 'static') {
    if (st.over === 'freeze') { const fr = latest(PLAN.tv.filter(e => e.st.mode === 'freeze'), t); TVP.paintShow(ctx, fr ? fr.t : t); }
    else if (st.over === 'text' && lastText) TVP.paintText(ctx, lastText.st.text, 1, { shake: 0.8, seed });
    else { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, TVP.TW, TVP.TH); }
    TVP.paintStatic(ctx, seed, st.over ? st.amt : 1);
    if (!st.over && st.amt < 1) { ctx.fillStyle = `rgba(0,0,0,${(1 - st.amt) * 0.6})`; ctx.fillRect(0, 0, TVP.TW, TVP.TH); }
    if (st.osd) { ctx.font = '84px VT323'; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillStyle = '#ff2d2a'; ctx.shadowColor = '#ff2d2a'; ctx.shadowBlur = 12; ctx.fillText(st.osd, TVP.TW - 60, 40); ctx.shadowBlur = 0; ctx.textBaseline = 'alphabetic'; }
  } else if (st.mode === 'off') {
    const prev = PLAN.tv[PLAN.tv.indexOf(ev) - 1];
    if (since < (st.dur || 0.6)) { const c2 = ctx; drawMode(prev.st, t - prev.t, prev.t); offSnap.getContext('2d').drawImage(tvCan, 0, 0); TVP.paintOff(c2, offSnap, since / (st.dur || 0.6)); }
    else TVP.paintBlack(ctx);
  } else drawMode(st, since, ev.t);
  // glitch bursts
  for (const g of PLAN.glitches) if (t >= g.t && t < g.t + g.dur) {
    const r = rng(n * 7)(); TVP.glitchSlices(ctx, n * 13, g.amt * (0.5 + r)); if (r > 0.5) TVP.paintStatic(ctx, n, 0.35);
  }
  const flick = PLAN.glitches.some(g => t >= g.t && t < g.t + g.dur) ? (rng(n)() * 0.35) : 0;
  if (st.mode !== 'black' && !(st.mode === 'off' && since >= (st.dur || 0.6))) TVP.crtPost(ctx, seed, flick);
  else { ctx.save(); ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.roundRect(0, 0, TVP.TW, TVP.TH, 70); ctx.fill(); ctx.restore(); }
  tvTex.needsUpdate = true;
}

// ---------- cameras ----------
function cam(fov, p, l) { camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(...p); camera.lookAt(...l); }
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
function setupCamera(shot, u, t) {
  const p = shot.p, e = ease(u), drift = (k) => k * Math.sin(t * 0.5);
  switch (shot.type) {
    case 'wide': if (p.v === 1) cam(68, lerp3([2.6, 2.2, -2.6], [2.35, 2.1, -2.3], e), [-0.8, 0.8, 1.8]); else cam(68, lerp3([2.55, 2.25, 2.7], [2.3, 2.15, 2.45], e), [-0.5, 0.75, -1.3]); break;
    case 'ots': case 'card': cam(56, lerp3([0.3, 1.3, 2.62], [0.24, 1.27, 2.35], e), [-0.12 + drift(0.03), 0.98, -2.6]); break;
    case 'tvcu': { const d = 0.86 - (p.push ?? 0.12) * 0.6 * e; cam(40, [TVX + drift(0.01), TVY + 0.01, TVZ + d], [TVX, TVY, TVZ]); break; }
    case 'tvxcu': { const d = 0.56 - (p.zoom ?? 0.2) * 0.5 * e, fx = (p.fx || 0) * 0.3; cam(40, [TVX + fx, TVY, TVZ + d], [TVX + fx, TVY, TVZ]); break; }
    case 'redcu': case 'final': cam(52, [0.05, 1.12, -0.7], [0, 1.08, 3]); break;
    case 'remote': cam(55, lerp3([-0.32, 1.05, 1.2], [-0.3, 1.03, 1.0], e), [TVX, 0.92, TVZ]); break;
    case 'plug': cam(50, lerp3([0.6, 0.45, -2.5], [0.66, 0.4, -2.62], e), [0.75, 0.3, -2.97]); break;
    case 'switch': cam(50, lerp3([2.3, 1.32, 1.25], [2.45, 1.3, 1.25], e), [3.0, 1.25, 1.25]); break;
    case 'hall': cam(55, lerp3([0.35, 1.38, 2.45], [0.15, 1.34, 2.2], e), [-4.2, 1.05, 0.8]); break;
    case 'corner': if (p.v === 1) cam(60, lerp3([0, 1.3, -0.6], [0.4, 1.5, -0.2], e), [2.95, 2.55, 2.95]); else cam(60, lerp3([0.2, 1.3, 0.6], [-0.2, 1.5, 0.2], e), [-2.95, 2.55, -2.95]); break;
    case 'door': cam(55, lerp3([1.85, 1.4, 0.75], [2.05, 1.38, 0.95], e), [3.0, 1.1, 2.05]); break;
    case 'doorcu': cam(50, lerp3([1.95, 1.25, 1.25], [2.15, 1.2, 1.35], e), [3.0, 1.0, 1.95]); break;
    case 'side': cam(58, lerp3([1.15, 1.42, 0.5], [1.0, 1.4, 0.25], e), [-0.2, 1.0, -2.4]); break;
    default: cam(56, [0.3, 1.3, 2.6], [0, 1, -2.6]);
  }
  if (shot.p.knock) { camera.position.x += 0.004 * Math.sin(t * 50) * (Math.sin(t * 9) > 0.3 ? 1 : 0); }
}
const TV_VISIBLE = new Set(['wide', 'ots', 'card', 'tvcu', 'tvxcu', 'remote', 'side', 'corner']);

// ---------- compositing ----------
const sceneCan = document.createElement('canvas'); sceneCan.width = W; sceneCan.height = H; const sctx = sceneCan.getContext('2d');
const overCan = document.createElement('canvas'); overCan.width = W; overCan.height = H; const octx = overCan.getContext('2d');
const project = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
function rings(t) {
  const [x, y] = project(-3.6, 1.5, 0.8);
  for (let i = 0; i < 4; i++) { const ph = ((t * 0.9 + i / 4) % 1); sctx.beginPath(); sctx.arc(x, y, 30 + ph * 260, 0, 7); sctx.strokeStyle = `rgba(224,60,55,${0.75 * (1 - ph)})`; sctx.lineWidth = 8 * (1 - ph) + 2; sctx.stroke(); }
}

async function renderFrame(n) {
  const t = n / FPS;
  const shot = PLAN.shots.find(s => t >= s.a - 1e-6 && t < s.b) || PLAN.shots[PLAN.shots.length - 1];
  const u = clamp((t - shot.a) / Math.max(0.01, shot.b - shot.a));
  setupCamera(shot, u, t);
  if (TV_VISIBLE.has(shot.type)) { paintTV(n, t, shot); setupCamera(shot, u, t); }
  setWorld(t, shot, 'main', {});
  toggle.rotation.z = 0;
  renderer.render(scene, camera);
  // scene layer
  sctx.clearRect(0, 0, W, H);
  const blur = shot.type === 'card' ? 22 : (shot.type === 'redcu' || shot.type === 'final') ? 11 : shot.type === 'remote' ? 2.5 : 0;
  if (blur) { sctx.filter = `blur(${blur}px)`; sctx.drawImage(renderer.domElement, -60, -34, W + 120, H + 68); sctx.filter = 'none'; } else sctx.drawImage(renderer.domElement, 0, 0);
  if (shot.p.rings) rings(t);
  if (shot.type === 'redcu' || shot.type === 'final') {
    const st = { blink: ((t % 3.1) < 0.1) ? 1 : 0, ...shot.p.st };
    if (shot.type === 'final') { st.worry = 1; st.gx = 0.9; st.mouth = 0.3; }
    const S = 450 * (1 + 0.05 * ease(u)), bx = shot.type === 'final' ? 820 : 960;
    sctx.save(); sctx.translate(bx + 2 * Math.sin(t * 1.3), 470 + 4 * Math.sin(t * 2.1)); sctx.scale(S, S); drawBust(sctx, st); sctx.restore();
    if (shot.type === 'final') drawSitterHead(sctx, 1420 - 60 * ease(u * 1.5), 400, 440, ease(u));
  }
  if (shot.type === 'remote') drawRemoteHand(sctx, 1340 - 40 * (shot.p.closer ? ease(u) : 0), 860 - 60 * (shot.p.closer ? ease(u) : 0), 300, { press: shot.p.press ?? 0, button: shot.p.button || 'power' });
  // graphics layer
  octx.clearRect(0, 0, W, H);
  const card = PLAN.cards.find(c => t >= c.a - 1e-6 && t < c.b);
  if (card) {
    const age = Math.round((t - card.a) * FPS);
    O.ruleCard(octx, age, card.num, card.words.map(w => ({ t: w.t, red: w.red })), card.words.map(w => Math.max(4, Math.round((w.at - card.a) * FPS))), card.punch, Math.max(8, Math.round((card.punchAt - card.a) * FPS)), card.pips);
    if (card.num === '01') O.subscribePill(octx, age - 24, age >= 40);
  }
  for (const l of PLAN.labels) if (t >= l.t && t < l.t + l.dur) O.callout(octx, l.text, Math.round((t - l.t) * FPS), 960, l.y || 168, l.size || 70);
  for (const s of PLAN.slams) {
    const age = Math.round((t - s.t) * FPS);
    if (age >= 0 && age < (s.quiet ? 70 : 34)) {
      const flash = [0.3, 0.2, 0.12, 0.06][age] ?? 0.04;
      octx.save(); octx.fillStyle = `rgba(205,45,55,${s.quiet ? flash * 0.8 + 0.08 : flash + 0.1})`; octx.fillRect(0, 0, W, H);
      if (age < 4) { const amp = [16, 10, 5, 2][age]; octx.translate(age % 2 ? -amp : amp, age % 2 ? amp * 0.6 : -amp * 0.6); }
      O.slamWord(octx, s.text, 960, 520, s.size || 150, age, -0.04); octx.restore();
    }
  }
  const hm = latest(PLAN.hud, t); if (hm) O.hud(octx, hm.label, n, FPS);
  if (card && Math.round((t - card.a) * FPS) < 3) { const k = Math.round((t - card.a) * FPS); O.sliceGlitch(sctx, n * 13, [70, 45, 22][k]); O.sliceGlitch(octx, n * 13, [70, 45, 22][k]); }
  // ending: fade to black after "Finally."
  if (t > 201.3) { const a = clamp((t - 201.3) / 0.8); octx.fillStyle = `rgba(0,0,0,${a})`; octx.fillRect(0, 0, W, H); }
  return { scene: sceneCan.toDataURL('image/jpeg', 0.94), overlay: overCan.toDataURL('image/png') };
}

window.renderFrame = renderFrame; window.tvCan = tvCan; window.dbgVis = () => ({ ent: ENT.mesh.visible, entPos: ENT.mesh.position.toArray(), sit: SIT.mesh.visible, red: RED.mesh.visible });
window.ready = true;
