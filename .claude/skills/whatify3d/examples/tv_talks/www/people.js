// Extra characters for "If your TV talks to you": the Sitter (shadow entity), porch visitors, Red's hand + remote.
import { C, fillStroke, headPath, limb } from './chars.js';
const TAU = Math.PI * 2;
const SH = '#17110f', SH2 = '#2a201d';

function eyesWhite(ctx, x, y, s, look = 0, glow = 0) {
  for (const k of [-1, 1]) {
    const ex = x + k * 0.15 * s, ey = y;
    if (glow) { const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, 0.18 * s); g.addColorStop(0, `rgba(255,255,240,${0.35 * glow})`); g.addColorStop(1, 'rgba(255,255,240,0)'); ctx.fillStyle = g; ctx.fillRect(ex - s, ey - s, 2 * s, 2 * s); }
    ctx.beginPath(); ctx.ellipse(ex, ey, 0.075 * s, 0.05 * s, k * 0.12, 0, TAU); ctx.fillStyle = '#f6f2e8'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + look * 0.03 * s, ey, 0.018 * s, 0, TAU); ctx.fillStyle = '#0c0807'; ctx.fill();
  }
}

// Standing shadow figure (front). Units: head height = 1, head centre (0,0), feet at y = 7.4 (tall, thin).
export function drawSitterStanding(ctx, st = {}) {
  const lw = 0.03;
  ctx.fillStyle = SH; ctx.strokeStyle = SH2; ctx.lineWidth = lw; ctx.lineJoin = 'round';
  // legs
  for (const s of [-1, 1]) limb(ctx, s * 0.16, 3.6, s * 0.2, 7.35, 0.26, SH);
  // long arms
  for (const s of [-1, 1]) { limb(ctx, s * 0.5, 1.2, s * 0.78, 4.9, 0.2, SH); ctx.beginPath(); ctx.ellipse(s * 0.8, 5.15, 0.11, 0.3, 0, 0, TAU); ctx.fill(); }
  // torso
  ctx.beginPath(); ctx.moveTo(-0.2, 0.55); ctx.bezierCurveTo(-0.6, 0.7, -0.62, 1.2, -0.5, 2.2); ctx.lineTo(-0.34, 3.8); ctx.lineTo(0.34, 3.8); ctx.lineTo(0.5, 2.2); ctx.bezierCurveTo(0.62, 1.2, 0.6, 0.7, 0.2, 0.55); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // head (long oval), slightly tilted
  ctx.save(); ctx.rotate(st.tilt || 0.08);
  ctx.beginPath(); ctx.ellipse(0, -0.05, 0.36, 0.56, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (st.eyes) eyesWhite(ctx, 0, -0.02, 1, 0, st.eyes);
  ctx.restore();
}

// Seated shadow figure. view 'back' (from behind the couch) or 'front'. look 0..1 = head turned to camera.
export function drawSitterSeated(ctx, view, st = {}) {
  const lw = 0.03; ctx.fillStyle = SH; ctx.strokeStyle = SH2; ctx.lineWidth = lw; ctx.lineJoin = 'round';
  if (view === 'front') {
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.22, 3.25, 0.22, 0.2, 0, 0, TAU); ctx.fill(); limb(ctx, s * 0.24, 3.3, s * 0.26, 5.0, 0.24, SH); }
  }
  for (const s of [-1, 1]) { limb(ctx, s * 0.52, 1.2, s * 0.6, 3.3, 0.2, SH); }
  ctx.beginPath(); ctx.moveTo(-0.2, 0.55); ctx.bezierCurveTo(-0.62, 0.7, -0.64, 1.2, -0.52, 2.2); ctx.lineTo(-0.4, 3.3); ctx.lineTo(0.4, 3.3); ctx.lineTo(0.52, 2.2); ctx.bezierCurveTo(0.64, 1.2, 0.62, 0.7, 0.2, 0.55); ctx.closePath(); ctx.fill(); ctx.stroke();
  const look = st.look || 0;
  ctx.save(); ctx.rotate(0.1 - 0.12 * look);
  ctx.beginPath(); ctx.ellipse(0, -0.05, 0.36, 0.56, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (view === 'front' || look > 0.4) eyesWhite(ctx, view === 'front' ? 0 : -0.08 * (1 - look), -0.02, 1, 0, look > 0.4 ? 1 : 0.5);
  ctx.restore();
}

// Final close-up: the Sitter's head leaning in from the right edge (screen units: s = head height px).
export function drawSitterHead(ctx, x, y, s, lean = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25 - lean * 0.1); ctx.scale(s, s);
  ctx.fillStyle = SH; ctx.strokeStyle = SH2; ctx.lineWidth = 0.03;
  ctx.beginPath(); ctx.moveTo(-0.2, 0.5); ctx.bezierCurveTo(-0.7, 0.75, -0.9, 1.3, -0.9, 2.4); ctx.lineTo(0.9, 2.4); ctx.bezierCurveTo(0.9, 1.3, 0.7, 0.75, 0.2, 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -0.05, 0.36, 0.56, 0, 0, TAU); ctx.fill(); ctx.stroke();
  eyesWhite(ctx, -0.04, -0.02, 1, -0.6, 1);
  ctx.restore();
}

// --- porch visitors (busts). Units: head height 1, head centre (0,0). wrong 0..1 = uncanny smile/eyes.
function face(ctx, st) {
  const lw = 0.024, w = st.wrong || 0;
  for (const s of [-1, 1]) {
    const x = s * 0.155, y = 0.02;
    ctx.beginPath(); ctx.ellipse(x, y, 0.095, 0.072, 0, 0, TAU); fillStroke(ctx, '#fff', lw * 0.8);
    ctx.beginPath(); ctx.arc(x, y, 0.05 - 0.022 * w, 0, TAU); ctx.fillStyle = w > 0.6 ? '#b3261e' : (st.iris || '#5a3a22'); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, 0.022 - 0.01 * w, 0, TAU); ctx.fillStyle = '#120c08'; ctx.fill();
    ctx.beginPath(); ctx.arc(x - 0.016, y - 0.02, 0.012, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y, 0.095, 0.072, 0, Math.PI * 1.06, Math.PI * 1.94); fillStroke(ctx, null, lw * 1.3);
  }
  ctx.strokeStyle = st.brow || C.hair; ctx.lineCap = 'round'; ctx.lineWidth = 0.034;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.07, -0.13); ctx.quadraticCurveTo(s * 0.16, -0.16 - w * 0.03, s * 0.25, -0.13); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-0.012, 0.085); ctx.quadraticCurveTo(0.065, 0.135, -0.008, 0.172); fillStroke(ctx, null, 0.019);
  const mw = 0.09 + 0.12 * w, talk = st.talk || 0;
  ctx.beginPath(); ctx.moveTo(-mw, 0.27); ctx.quadraticCurveTo(0, 0.33 + 0.08 * w + 0.05 * talk, mw, 0.27);
  if (w > 0.3 || talk > 0) { ctx.quadraticCurveTo(0, 0.3 + 0.02 * w, -mw, 0.27); fillStroke(ctx, w > 0.3 ? '#fbf6ee' : '#5a1d1b', 0.02); if (w > 0.3) { ctx.strokeStyle = 'rgba(30,20,18,0.6)'; ctx.lineWidth = 0.008; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * mw / 4, 0.275); ctx.lineTo(i * mw / 4, 0.31 + 0.05 * w); ctx.stroke(); } } }
  else fillStroke(ctx, null, 0.021);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.235, 0.17, 0.08, 0.045, 0, 0, TAU); ctx.fillStyle = 'rgba(238,112,104,0.35)'; ctx.fill(); }
}
export function drawVisitor(ctx, who, st = {}) {
  const lw = 0.024;
  const P = {
    mom: { skin: '#eab896', hair: '#6b3f26', top: '#d8ae36', shirt: '#f4f1ea' },
    friend: { skin: '#9a6a4a', hair: '#1e1512', top: '#4f9a6a', shirt: '#3f7d55' },
    grandpa: { skin: '#e7b796', hair: '#c9c6bd', top: '#7a5a3c', shirt: '#e8e2d2' },
  }[who];
  ctx.save(); ctx.rotate(st.tilt || 0);
  // torso
  ctx.beginPath(); ctx.moveTo(-0.22, 0.5); ctx.bezierCurveTo(-0.55, 0.55, -0.88, 0.62, -1.0, 0.98); ctx.lineTo(-1.15, 2.4); ctx.lineTo(1.15, 2.4); ctx.lineTo(1.0, 0.98); ctx.bezierCurveTo(0.88, 0.62, 0.55, 0.55, 0.22, 0.5); ctx.closePath(); fillStroke(ctx, P.top, lw * 1.1);
  ctx.beginPath(); ctx.moveTo(-0.13, 0.34); ctx.lineTo(0.13, 0.34); ctx.lineTo(0.13, 0.58); ctx.lineTo(0, 0.72); ctx.lineTo(-0.13, 0.58); ctx.closePath(); fillStroke(ctx, P.skin, lw);
  ctx.beginPath(); ctx.moveTo(-0.3, 0.52); ctx.lineTo(0, 0.95); ctx.lineTo(0.3, 0.52); fillStroke(ctx, null, lw, '#2a2320');
  if (who === 'mom') { ctx.beginPath(); ctx.moveTo(-0.16, 0.56); ctx.lineTo(0, 0.86); ctx.lineTo(0.16, 0.56); ctx.closePath(); fillStroke(ctx, P.shirt, lw); }
  if (who === 'friend') { for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.09, 0.68); ctx.lineTo(s * 0.11, 1.1); ctx.strokeStyle = '#f6f2ea'; ctx.lineWidth = 0.03; ctx.stroke(); } }
  if (who === 'grandpa') { ctx.beginPath(); ctx.moveTo(-0.5, 0.62); ctx.lineTo(-0.2, 1.1); ctx.lineTo(-0.12, 0.56); ctx.moveTo(0.5, 0.62); ctx.lineTo(0.2, 1.1); ctx.lineTo(0.12, 0.56); fillStroke(ctx, '#5f4530', lw); }
  // hair behind
  if (who === 'mom') { ctx.beginPath(); ctx.arc(0, -0.55, 0.2, 0, TAU); fillStroke(ctx, P.hair, lw); }
  // ears + head
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.405, 0.04, 0.07, 0.1, 0, 0, TAU); fillStroke(ctx, P.skin, lw); }
  headPath(ctx); fillStroke(ctx, P.skin, lw * 1.15);
  // hair front
  ctx.fillStyle = P.hair;
  if (who === 'mom') { ctx.beginPath(); ctx.moveTo(-0.43, 0.1); ctx.bezierCurveTo(-0.5, -0.45, -0.2, -0.58, 0.02, -0.56); ctx.bezierCurveTo(0.3, -0.56, 0.5, -0.4, 0.43, 0.1); ctx.quadraticCurveTo(0.3, -0.3, 0.05, -0.28); ctx.quadraticCurveTo(-0.3, -0.25, -0.43, 0.1); ctx.closePath(); fillStroke(ctx, P.hair, lw); }
  if (who === 'friend') { for (let i = 0; i < 13; i++) { const a = Math.PI * (1.02 + i / 12 * 0.96); ctx.beginPath(); ctx.arc(Math.cos(a) * 0.38, -0.12 + Math.sin(a) * 0.42, 0.12, 0, TAU); fillStroke(ctx, P.hair, lw * 0.8); } }
  if (who === 'grandpa') { for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.36, -0.12, 0.09, 0.2, 0, 0, TAU); fillStroke(ctx, P.hair, lw * 0.8); } }
  face(ctx, { ...st, brow: who === 'grandpa' ? '#9c988f' : P.hair });
  if (who === 'grandpa') {
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 0.155, 0.02, 0.12, 0, TAU); ctx.lineWidth = 0.02; ctx.strokeStyle = '#3a3330'; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-0.035, 0.02); ctx.lineTo(0.035, 0.02); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0.22, 0.12, 0.04, 0, 0, TAU); fillStroke(ctx, '#bdb9b0', 0.015);
  }
  ctx.restore();
}

// Red's hand + remote, POV from the bottom right. x,y = remote centre; s = scale (px per unit).
export function drawRemoteHand(ctx, x, y, s, st = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.32); ctx.scale(s, s);
  const press = st.press || 0, btn = st.button || 'power';
  // sleeve from bottom right
  limb(ctx, 0.9, 2.6, 0.35, 0.95, 0.85, C.hood);
  ctx.strokeStyle = 'rgba(94,20,17,0.8)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(0.1, 1.0); ctx.lineTo(0.65, 1.12); ctx.stroke();
  // remote body
  ctx.beginPath(); ctx.roundRect(-0.28, -1.05, 0.56, 2.0, 0.16); fillStroke(ctx, '#2b2d33', 0.035);
  ctx.beginPath(); ctx.roundRect(-0.2, -0.95, 0.4, 0.6, 0.08); fillStroke(ctx, '#3a3d45', 0.02);
  ctx.beginPath(); ctx.arc(0.1, -0.82, 0.075, 0, TAU); fillStroke(ctx, btn === 'power' && press > 0.5 ? '#ff6a5a' : '#d8433d', 0.02);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { ctx.beginPath(); ctx.roundRect(-0.17 + c * 0.12, -0.25 + r * 0.14, 0.09, 0.09, 0.02); fillStroke(ctx, '#575b65', 0.012); }
  ctx.beginPath(); ctx.roundRect(-0.17, 0.25, 0.14, 0.32, 0.05); fillStroke(ctx, btn === 'ch' && press > 0.5 ? '#9fb5cf' : '#575b65', 0.014);
  ctx.beginPath(); ctx.roundRect(0.03, 0.25, 0.14, 0.32, 0.05); fillStroke(ctx, '#575b65', 0.014);
  ctx.fillStyle = '#c9c6bd'; ctx.font = 'bold 0.08px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('CH', -0.1, 0.62); ctx.fillText('VOL', 0.1, 0.62);
  // hand gripping
  ctx.beginPath(); ctx.ellipse(0.12, 0.65, 0.4, 0.45, -0.3, 0, TAU); fillStroke(ctx, C.skin, 0.03);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-0.26, 0.32 + i * 0.2, 0.13, 0.09, 0, 0, TAU); fillStroke(ctx, C.skin, 0.025); }
  // thumb towards target button
  const tx = btn === 'power' ? 0.1 : -0.1, ty = btn === 'power' ? -0.82 : 0.35;
  const k = 0.55 + 0.45 * press;
  const bx = 0.32, by = 0.4, ex = bx + (tx - bx) * k, ey = by + (ty - by) * k;
  limb(ctx, bx, by, ex, ey, 0.17, C.skin);
  ctx.beginPath(); ctx.ellipse(ex, ey, 0.06, 0.05, 0, 0, TAU); ctx.fillStyle = '#f3c9a6'; ctx.fill();
  ctx.restore();
}
