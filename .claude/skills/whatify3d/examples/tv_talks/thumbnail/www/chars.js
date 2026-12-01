// whatify3d mascot "Red": original kid in a red hoodie, drawn as flat inked 2D.
// All drawing is in HEAD UNITS (head height = 1, head centre at 0,0); caller sets the transform.
export const C = {
  ink: '#1a1412', skin: '#eab38a', skinSh: '#c98a62', blush: 'rgba(238,112,104,0.40)',
  hair: '#3b2418', hairHi: '#6e4a34',
  hood: '#c8302c', hoodSh: '#962019', hoodIn: '#5e1411', string: '#f6f2ea', aglet: '#c9c6bd',
  jeans: '#34507e', jeansSh: '#243a61', shoe: '#f3f1ec', sole: '#a7a49c',
  pack: '#d8ae36', packSh: '#b08a21',
  iris: '#6b4226', pupil: '#120c08',
};
const TAU = Math.PI * 2;

export function fillStroke(ctx, fill, lw, stroke = C.ink) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
export function headPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, -0.5);
  ctx.bezierCurveTo(0.28, -0.5, 0.42, -0.32, 0.42, -0.04);
  ctx.bezierCurveTo(0.42, 0.26, 0.25, 0.5, 0, 0.5);
  ctx.bezierCurveTo(-0.25, 0.5, -0.42, 0.26, -0.42, -0.04);
  ctx.bezierCurveTo(-0.42, -0.32, -0.28, -0.5, 0, -0.5);
  ctx.closePath();
}
function softShade(ctx, pathFn, color, cx, cy, r0, r1, alpha) {
  ctx.save(); pathFn(); ctx.clip();
  const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, color);
  ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.fillRect(-3, -3, 6, 9);
  ctx.restore();
}

function eye(ctx, x, y, st, lw) {
  const rx = 0.095, ry = 0.074;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
  const ix = x + (st.gx || 0) * 0.042, iy = y + (st.gy || 0) * 0.036;
  ctx.beginPath(); ctx.arc(ix, iy, 0.052, 0, TAU); fillStroke(ctx, C.iris, 0.008, '#3a2210');
  ctx.beginPath(); ctx.arc(ix, iy, 0.027, 0, TAU); ctx.fillStyle = C.pupil; ctx.fill();
  ctx.beginPath(); ctx.arc(ix - 0.018, iy - 0.02, 0.014, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  const b = st.blink || 0;
  if (b > 0) { ctx.fillStyle = C.skin; ctx.fillRect(x - rx - 0.02, y - ry - 0.02, 2 * rx + 0.04, (2 * ry + 0.02) * b + 0.01); }
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); fillStroke(ctx, null, lw * 0.75);
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI * 1.06, Math.PI * 1.94); fillStroke(ctx, null, lw * 1.35);
  if (b > 0.08) {
    const ly = y - ry + 2 * ry * b;
    ctx.beginPath(); ctx.moveTo(x - rx, Math.min(ly, y + ry * 0.7)); ctx.quadraticCurveTo(x, ly + 0.012, x + rx, Math.min(ly, y + ry * 0.7));
    fillStroke(ctx, null, lw);
  }
}

export function drawHeadFront(ctx, st = {}) {
  const lw = 0.024, w = st.worry || 0;
  // ears
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(s * 0.405, 0.04, 0.072, 0.11, 0, 0, TAU); fillStroke(ctx, C.skin, lw);
    ctx.beginPath(); ctx.arc(s * 0.415, 0.045, 0.04, s > 0 ? -1.9 : 1.25, s > 0 ? 1.9 : 5.05); fillStroke(ctx, null, lw * 0.6);
  }
  headPath(ctx); fillStroke(ctx, C.skin, 0);
  softShade(ctx, () => headPath(ctx), C.skinSh, -0.06, -0.12, 0.25, 0.62, 0.75);
  // blush
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.235, 0.17, 0.085, 0.048, 0, 0, TAU); ctx.fillStyle = C.blush; ctx.fill(); }
  headPath(ctx); fillStroke(ctx, null, lw * 1.15);
  // hair: spiky fringe
  ctx.beginPath();
  ctx.moveTo(-0.435, 0.02);
  ctx.bezierCurveTo(-0.48, -0.32, -0.33, -0.57, 0, -0.585);
  ctx.bezierCurveTo(0.33, -0.57, 0.48, -0.32, 0.435, 0.02);
  const fr = [[0.405, -0.13], [0.345, -0.2], [0.285, -0.14], [0.215, -0.255], [0.13, -0.17], [0.05, -0.28], [-0.04, -0.18], [-0.125, -0.28], [-0.205, -0.17], [-0.285, -0.245], [-0.345, -0.13], [-0.4, -0.17]];
  for (const [x, y] of fr) ctx.lineTo(x, y);
  ctx.closePath(); fillStroke(ctx, C.hair, lw);
  ctx.strokeStyle = C.hairHi; ctx.lineWidth = 0.016; ctx.lineCap = 'round';
  for (const [a, b, c, d] of [[-0.24, -0.47, -0.14, -0.34], [0.02, -0.53, 0.09, -0.38], [0.24, -0.47, 0.3, -0.33], [-0.36, -0.3, -0.33, -0.2]]) {
    ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 0.03, (b + d) / 2, c, d); ctx.stroke();
  }
  // eyes
  eye(ctx, -0.155, 0.02, st, lw); eye(ctx, 0.155, 0.02, st, lw);
  // brows
  ctx.strokeStyle = C.hair; ctx.lineCap = 'round'; ctx.lineWidth = 0.04;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 0.065, -0.115 - w * 0.055);
    ctx.quadraticCurveTo(s * 0.16, -0.165 - w * 0.03, s * 0.26, -0.13 + w * 0.025); ctx.stroke();
  }
  // nose
  ctx.beginPath(); ctx.moveTo(-0.012, 0.085); ctx.quadraticCurveTo(0.065, 0.135, -0.008, 0.172); fillStroke(ctx, null, 0.019);
  // mouth
  const m = st.mouth || 0;
  if (m < 0.12) {
    ctx.beginPath(); ctx.moveTo(-0.085, 0.28 + w * 0.02); ctx.quadraticCurveTo(0, 0.325 - w * 0.06, 0.085, 0.28 + w * 0.02); fillStroke(ctx, null, 0.021);
  } else {
    const ry = 0.02 + 0.05 * m, rx = 0.035 + 0.02 * m;
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0.29, rx, ry, 0, 0, TAU); ctx.fillStyle = '#5a1d1b'; ctx.fill(); ctx.clip();
    ctx.beginPath(); ctx.ellipse(0, 0.29 + ry * 0.85, rx * 0.8, ry * 0.55, 0, 0, TAU); ctx.fillStyle = '#e07c7a'; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 0.29, rx, ry, 0, 0, TAU); fillStroke(ctx, null, 0.02);
  }
}

export function drawHeadBack(ctx) {
  const lw = 0.024;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.405, 0.04, 0.072, 0.11, 0, 0, TAU); fillStroke(ctx, C.skin, lw); }
  ctx.beginPath(); ctx.ellipse(0, 0.42, 0.16, 0.1, 0, 0, TAU); fillStroke(ctx, C.skin, lw); // nape
  headPath(ctx); fillStroke(ctx, C.hair, lw * 1.15);
  softShade(ctx, () => headPath(ctx), '#000', 0.05, -0.15, 0.2, 0.6, 0.35);
  ctx.strokeStyle = C.hairHi; ctx.lineWidth = 0.016; ctx.lineCap = 'round';
  for (const [a, b, c, d] of [[-0.25, -0.35, -0.18, -0.05], [0.0, -0.42, 0.04, -0.1], [0.22, -0.36, 0.2, -0.06], [-0.1, 0.0, -0.05, 0.3], [0.13, 0.02, 0.15, 0.3]]) {
    ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 0.03, (b + d) / 2, c, d); ctx.stroke();
  }
  // a few spikes along the hair edge at the nape
  ctx.beginPath(); ctx.moveTo(-0.3, 0.33); ctx.lineTo(-0.22, 0.46); ctx.lineTo(-0.12, 0.38); ctx.lineTo(-0.02, 0.5); ctx.lineTo(0.08, 0.38); ctx.lineTo(0.18, 0.47); ctx.lineTo(0.3, 0.33);
  fillStroke(ctx, C.hair, lw * 0.8);
}

function strings(ctx, y0, len, sway = 0) {
  for (const s of [-1, 1]) {
    const x0 = s * 0.09, x1 = s * 0.11 + sway;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + s * 0.01, y0 + len * 0.5, x1, y0 + len);
    ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.strokeStyle = C.string; ctx.lineWidth = 0.028; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x1 - 0.022, y0 + len - 0.01, 0.044, 0.07, 0.01); fillStroke(ctx, C.aglet, 0.014);
  }
}

// Close-up bust: head + red hoodie to below the frame.
export function drawBust(ctx, st = {}) {
  const lw = 0.024;
  // hood mass behind the head
  ctx.beginPath(); ctx.moveTo(-0.52, 0.6); ctx.bezierCurveTo(-0.66, 0.22, -0.55, -0.02, -0.36, 0.08);
  ctx.lineTo(0.36, 0.08); ctx.bezierCurveTo(0.55, -0.02, 0.66, 0.22, 0.52, 0.6); ctx.closePath(); fillStroke(ctx, C.hoodSh, lw);
  // torso
  const torso = () => { ctx.beginPath(); ctx.moveTo(-0.22, 0.5); ctx.bezierCurveTo(-0.55, 0.55, -0.88, 0.62, -1.0, 0.98); ctx.lineTo(-1.15, 2.4); ctx.lineTo(1.15, 2.4); ctx.lineTo(1.0, 0.98); ctx.bezierCurveTo(0.88, 0.62, 0.55, 0.55, 0.22, 0.5); ctx.closePath(); };
  torso(); fillStroke(ctx, C.hood, 0);
  ctx.save(); torso(); ctx.clip();
  const g = ctx.createLinearGradient(-1.1, 0, 1.1, 0); g.addColorStop(0, 'rgba(110,18,14,0.55)'); g.addColorStop(0.3, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(110,18,14,0.55)');
  ctx.fillStyle = g; ctx.fillRect(-1.2, 0.4, 2.4, 2.1);
  ctx.strokeStyle = 'rgba(94,20,17,0.8)'; ctx.lineWidth = 0.016; // fold lines
  for (const [a, b, c, d] of [[-0.75, 0.85, -0.6, 1.15], [0.75, 0.85, 0.6, 1.15], [-0.85, 1.4, -0.7, 1.7], [0.85, 1.4, 0.72, 1.75]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(c, b, c, d); ctx.stroke(); }
  ctx.restore();
  torso(); fillStroke(ctx, null, lw * 1.1);
  // neck
  ctx.beginPath(); ctx.moveTo(-0.13, 0.34); ctx.lineTo(0.13, 0.34); ctx.lineTo(0.13, 0.56); ctx.lineTo(0, 0.7); ctx.lineTo(-0.13, 0.56); ctx.closePath(); fillStroke(ctx, C.skin, lw);
  ctx.beginPath(); ctx.ellipse(0, 0.43, 0.15, 0.06, 0, 0, TAU); ctx.fillStyle = 'rgba(160,96,64,0.55)'; ctx.fill();
  // hood collar crescent
  ctx.beginPath(); ctx.moveTo(-0.36, 0.48); ctx.quadraticCurveTo(0, 1.02, 0.36, 0.48); ctx.lineTo(0.17, 0.5); ctx.quadraticCurveTo(0, 0.8, -0.17, 0.5); ctx.closePath();
  fillStroke(ctx, C.hood, lw);
  ctx.beginPath(); ctx.moveTo(-0.27, 0.52); ctx.quadraticCurveTo(0, 0.9, 0.27, 0.52); fillStroke(ctx, null, 0.012, 'rgba(94,20,17,0.9)');
  strings(ctx, 0.68, 0.42, (st.sway || 0) * 0.02);
  ctx.save(); drawHeadFront(ctx, st); ctx.restore();
}

export function limb(ctx, x0, y0, x1, y1, w, fill) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2;
  ctx.beginPath(); ctx.moveTo(x0 + nx, y0 + ny); ctx.lineTo(x1 + nx, y1 + ny); ctx.arc(x1, y1, w / 2, a + Math.PI / 2, a - Math.PI / 2, true);
  ctx.lineTo(x0 - nx, y0 - ny); ctx.closePath(); fillStroke(ctx, fill, 0.03);
}

// Full body, 'front' or 'back'. phase = walk cycle angle (radians). Feet bottom at y = 4.6.
export function drawFigure(ctx, view, phase, st = {}) {
  const lw = 0.03, sw = Math.sin(phase), bob = -0.05 * Math.abs(Math.sin(phase));
  ctx.save(); ctx.translate(0, bob);
  // legs + shoes
  if (st.seated && view === 'back') { /* hidden by the couch */ }
  else if (st.seated) {
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 0.24, 2.5, 0.2, 0.17, 0, 0, TAU); fillStroke(ctx, C.jeans, lw);
      limb(ctx, s * 0.24, 2.55, s * 0.25, 3.72, 0.3, C.jeans);
      const fx = s * 0.25, fy = 3.72;
      ctx.beginPath(); ctx.roundRect(fx - 0.2, fy - 0.04, 0.4, 0.26, 0.11); fillStroke(ctx, C.shoe, lw);
      ctx.beginPath(); ctx.roundRect(fx - 0.2, fy + 0.15, 0.4, 0.07, 0.03); fillStroke(ctx, C.sole, lw * 0.7);
    }
  } else
  for (const s of [-1, 1]) {
    const k = s * sw, lift = Math.max(0, k) * 0.12;
    const hx = s * 0.2, fx = s * 0.22 + (view === 'front' ? 0 : 0) , fy = 4.32 - lift;
    limb(ctx, hx, 2.3, fx, fy, 0.32, C.jeans);
    ctx.beginPath(); ctx.roundRect(fx - 0.2, fy - 0.04, 0.4, 0.26, 0.11); fillStroke(ctx, C.shoe, lw);
    ctx.beginPath(); ctx.roundRect(fx - 0.2, fy + 0.15, 0.4, 0.07, 0.03); fillStroke(ctx, C.sole, lw * 0.7);
    ctx.beginPath(); ctx.moveTo(fx - 0.12, fy + 0.07); ctx.lineTo(fx + 0.12, fy + 0.03); ctx.strokeStyle = C.hood; ctx.lineWidth = 0.04; ctx.stroke();
  }
  // arms (behind torso edges)
  for (const s of [-1, 1]) {
    const swing = st.seated ? 0 : -s * sw * 0.16;
    const raise = (st.raise && s === 1) ? st.raise : 0; // raise right hand (wave)
    const hx = st.seated ? s * 0.42 : s * 0.7 + swing * 0.4, hy = st.seated ? 2.3 : 2.12 + Math.abs(swing) * -0.1;
    const rx = hx + raise * 0.35, ry = hy - raise * 1.9;
    limb(ctx, s * 0.5, 0.88, rx, ry, 0.27, C.hood);
    ctx.beginPath(); ctx.arc(rx, ry + (raise ? -0.1 : 0.15), 0.12, 0, TAU); fillStroke(ctx, C.skin, lw);
  }
  // torso
  const torso = () => { ctx.beginPath(); ctx.moveTo(-0.25, 0.55); ctx.bezierCurveTo(-0.5, 0.6, -0.62, 0.7, -0.62, 1.0); ctx.lineTo(-0.6, 2.42); ctx.quadraticCurveTo(0, 2.5, 0.6, 2.42); ctx.lineTo(0.62, 1.0); ctx.bezierCurveTo(0.62, 0.7, 0.5, 0.6, 0.25, 0.55); ctx.closePath(); };
  torso(); fillStroke(ctx, C.hood, 0);
  ctx.save(); torso(); ctx.clip();
  const g = ctx.createLinearGradient(-0.65, 0, 0.65, 0); g.addColorStop(0, 'rgba(110,18,14,0.5)'); g.addColorStop(0.35, 'rgba(0,0,0,0)'); g.addColorStop(0.65, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(110,18,14,0.5)');
  ctx.fillStyle = g; ctx.fillRect(-0.7, 0.5, 1.4, 2.1);
  ctx.beginPath(); ctx.moveTo(-0.6, 2.3); ctx.quadraticCurveTo(0, 2.38, 0.6, 2.3); ctx.strokeStyle = 'rgba(94,20,17,0.9)'; ctx.lineWidth = 0.02; ctx.stroke();
  ctx.restore();
  torso(); fillStroke(ctx, null, lw);
  if (view === 'front') {
    ctx.beginPath(); ctx.moveTo(-0.3, 1.78); ctx.lineTo(0.3, 1.78); ctx.lineTo(0.38, 2.22); ctx.lineTo(-0.38, 2.22); ctx.closePath(); fillStroke(ctx, null, 0.02, 'rgba(70,14,12,0.9)');
    ctx.beginPath(); ctx.moveTo(-0.11, 0.34); ctx.lineTo(0.11, 0.34); ctx.lineTo(0.11, 0.62); ctx.lineTo(-0.11, 0.62); ctx.closePath(); fillStroke(ctx, C.skin, lw);
    ctx.beginPath(); ctx.moveTo(-0.34, 0.5); ctx.quadraticCurveTo(0, 1.0, 0.34, 0.5); ctx.lineTo(0.16, 0.52); ctx.quadraticCurveTo(0, 0.78, -0.16, 0.52); ctx.closePath(); fillStroke(ctx, C.hood, lw);
    strings(ctx, 0.66, 0.4, sw * 0.03);
    ctx.save(); drawHeadFront(ctx, st); ctx.restore();
  } else {
    // hood hanging on the back
    ctx.beginPath(); ctx.moveTo(-0.38, 0.5); ctx.quadraticCurveTo(-0.42, 1.05, 0, 1.22); ctx.quadraticCurveTo(0.42, 1.05, 0.38, 0.5); ctx.closePath(); fillStroke(ctx, C.hoodSh, lw);
    ctx.beginPath(); ctx.moveTo(-0.26, 0.55); ctx.quadraticCurveTo(-0.26, 0.95, 0, 1.04); ctx.quadraticCurveTo(0.26, 0.95, 0.26, 0.55); ctx.closePath(); fillStroke(ctx, C.hoodIn, lw * 0.6);
    // backpack
    if (!st.noPack) for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(s * 0.33 - 0.07, 0.62, 0.14, 0.5, 0.05); fillStroke(ctx, C.packSh, lw * 0.8); }
    if (!st.noPack) {
    ctx.beginPath(); ctx.roundRect(-0.43, 1.0, 0.86, 1.15, 0.16); fillStroke(ctx, C.pack, lw);
    ctx.beginPath(); ctx.roundRect(-0.31, 1.55, 0.62, 0.5, 0.1); fillStroke(ctx, C.packSh, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(-0.27, 1.64); ctx.lineTo(0.27, 1.64); fillStroke(ctx, null, 0.018);
    ctx.beginPath(); ctx.arc(0, 1.0, 0.1, Math.PI, 0); fillStroke(ctx, null, 0.035, C.packSh);
    }
    ctx.save(); drawHeadBack(ctx); ctx.restore();
  }
  ctx.restore();
}

// "Hall Monitor" pieces (original monster): long pale fingers and peeking eyes.
export function drawFingers(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  const xs = [0.2, 0.36, 0.52, 0.68];
  xs.forEach((x, i) => {
    const len = h * (0.62 + 0.18 * Math.sin(i * 1.7)) , x0 = x * w, curl = 0.05 * w * Math.sin(t * 2 + i);
    ctx.beginPath(); ctx.moveTo(x0 - 18, 0); ctx.lineTo(x0 - 16, len * 0.55); ctx.quadraticCurveTo(x0 - 14 + curl, len, x0 + curl * 1.4, len);
    ctx.quadraticCurveTo(x0 + 16 + curl, len, x0 + 15, len * 0.55); ctx.lineTo(x0 + 17, 0); ctx.closePath();
    ctx.fillStyle = '#dcd3c6'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x0 + curl * 1.3, len - 12, 9, 10, 0, 0, TAU); ctx.fillStyle = '#9d958a'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    for (const k of [0.3, 0.58]) { ctx.beginPath(); ctx.moveTo(x0 - 9, len * k); ctx.quadraticCurveTo(x0, len * k + 6, x0 + 9, len * k); ctx.lineWidth = 3; ctx.stroke(); }
  });
}
export function drawPeekEyes(ctx, w, h, glow) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#cfc6b8'; ctx.beginPath(); ctx.ellipse(w / 2, -h * 0.25, w * 0.47, h * 1.05, 0, 0, TAU); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  for (const s of [-1, 1]) {
    const cx = w / 2 + s * w * 0.17, cy = h * 0.45;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, h * 0.55); g.addColorStop(0, `rgba(255,60,50,${0.85 * glow})`); g.addColorStop(1, 'rgba(255,40,40,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - h, cy - h, 2 * h, 2 * h);
    ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.1, h * 0.22, 0, 0, TAU); ctx.fillStyle = '#fff4ea'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, h * 0.17, 0, TAU); ctx.fillStyle = `rgb(${200 + 55 * glow},40,36)`; ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy, h * 0.035, h * 0.13, 0, 0, TAU); ctx.fillStyle = '#140a08'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - w * 0.1, cy + h * 0.32); ctx.quadraticCurveTo(cx, cy + h * 0.42, cx + w * 0.1, cy + h * 0.32); ctx.lineWidth = 4; ctx.strokeStyle = '#7d6f63'; ctx.stroke(); ctx.strokeStyle = C.ink;
  }
}
