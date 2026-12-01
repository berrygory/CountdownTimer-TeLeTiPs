// whatify3d graphics layer: subtitles, callout stamps, rule card, kinetic title. Screen colours (post-grade).
const INK = '#1f1d1d', RED = '#d8433d', RED_TXT = '#e04a4f';

function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

// Reference style only. whatify3d house style has NO bottom captions; don't call this in house videos.
export function subtitle(ctx, text) {
  ctx.save();
  ctx.font = '700 38px Montserrat'; ctx.letterSpacing = '1px';
  const w = ctx.measureText(text).width, pw = w + 36, ph = 58, x = 960 - pw / 2, y = 955 - ph / 2;
  rrect(ctx, x, y, pw, ph, 10); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 960, 957);
  ctx.restore();
}

export function callout(ctx, text, age, cx = 960, cy = 175, size = 92) {
  if (age < 0) return;
  ctx.save();
  ctx.font = '900 ' + size + 'px Montserrat'; ctx.letterSpacing = '2px';
  const w = ctx.measureText(text).width + size * 0.76, h = size * 1.39;
  const sc = age === 0 ? 1.12 : age === 1 ? 1.04 : 1.0;
  ctx.translate(cx, cy); ctx.scale(sc, sc);
  ctx.globalAlpha = age === 0 ? 0.45 : 1;
  const flash = age === 1 || age === 2;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rrect(ctx, -w / 2, -h / 2, w, h, 12); ctx.fillStyle = flash ? RED : INK; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4; ctx.strokeStyle = flash ? '#f2b0aa' : '#c9484a'; ctx.stroke();
  ctx.fillStyle = flash ? INK : RED_TXT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.065);
  ctx.restore();
}

function cross(ctx, x, y, s, fill, stroke, lw) {
  const a = s / 2, b = s / 6;
  ctx.beginPath();
  ctx.moveTo(x - b, y - a); ctx.lineTo(x + b, y - a); ctx.lineTo(x + b, y - b); ctx.lineTo(x + a, y - b); ctx.lineTo(x + a, y + b); ctx.lineTo(x + b, y + b);
  ctx.lineTo(x + b, y + a); ctx.lineTo(x - b, y + a); ctx.lineTo(x - b, y + b); ctx.lineTo(x - a, y + b); ctx.lineTo(x - a, y - b); ctx.lineTo(x - b, y - b); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
}

// Retro TV icon (antennas, rounded body, screen, 3 knobs, feet). s = body width in px.
export function tvIcon(ctx, x, y, s, fill, stroke, lw, screen = '#f7f3ee') {
  const w = s, h = s * 0.68, r = s * 0.16;
  ctx.save(); ctx.translate(x, y + s * 0.08); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-w * 0.04, -h / 2); ctx.lineTo(-w * 0.18, -h / 2 - s * 0.24); ctx.moveTo(w * 0.04, -h / 2); ctx.lineTo(w * 0.18, -h / 2 - s * 0.24);
  ctx.lineWidth = Math.max(2, s * 0.05); ctx.strokeStyle = stroke; ctx.stroke();
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * w * 0.18, -h / 2 - s * 0.24, s * 0.05, 0, 7); ctx.fillStyle = fill || stroke; ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, -h / 2, s * 0.09, Math.PI, 0); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.roundRect(k * w * 0.3 - s * 0.06, h / 2 - 1, s * 0.12, s * 0.07, 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.lineWidth = lw; ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-w * 0.4, -h * 0.36, w * 0.58, h * 0.72, r * 0.7); if (screen !== 'transparent') { ctx.fillStyle = screen; ctx.fill(); } ctx.lineWidth = lw * 0.8; ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(w * 0.32, -h * 0.24 + i * h * 0.24, s * 0.055, 0, 7); if (screen !== 'transparent') { ctx.fillStyle = screen; ctx.fill(); } ctx.lineWidth = lw * 0.6; ctx.stroke(); }
  ctx.restore();
}

// age = frames since the card appeared.
export function ruleCard(ctx, age, num, words, wordFrames, punch, punchFrame, pipsDone) {
  if (age < 0) return;
  const k = [0.82, 0.9, 0.97, 1.03, 1.05, 1.04, 1.02, 1.01][age] ?? 1.0;
  const W = 1180, H = 660, cx = 960, cy = 520;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-W / 2, -H / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.38)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 16;
  rrect(ctx, 0, 0, W, H, 26); ctx.fillStyle = '#cf4540'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 6; ctx.strokeStyle = '#2b2320'; ctx.stroke();
  // white panel
  const px = 28, py = 112;
  const g = ctx.createLinearGradient(0, py, 0, H - px); g.addColorStop(0, '#e8eae7'); g.addColorStop(0.15, '#f4f5f2'); g.addColorStop(1, '#eef0ec');
  rrect(ctx, px, py, W - 2 * px, H - py - px, 10); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#3a2f2b'; ctx.stroke();
  // header crosses
  for (const x of [66, W - 66]) {
    ctx.beginPath(); ctx.arc(x, 56, 34, 0, Math.PI * 2); ctx.fillStyle = '#f7f3ee'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b2320'; ctx.stroke();
    tvIcon(ctx, x, 58, 40, '#cf4540', '#2b2320', 3, '#f7f3ee');
  }
  // RULE tab
  rrect(ctx, W / 2 - 140, 18, 280, 78, 16); ctx.fillStyle = '#f7f3ee'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#2b2320'; ctx.stroke();
  ctx.font = '900 48px Montserrat'; ctx.letterSpacing = '8px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#cf4540'; ctx.fillText('RULE', W / 2 + 4, 60);
  // numerals with 3D extrusion
  ctx.font = '900 190px Montserrat'; ctx.letterSpacing = '0px';
  for (let i = 12; i >= 1; i--) { ctx.fillStyle = '#7e221d'; ctx.fillText(num, W / 2 + i * 0.9, 222 + i * 1.3); }
  ctx.lineWidth = 7; ctx.strokeStyle = '#2b2320'; ctx.lineJoin = 'round'; ctx.strokeText(num, W / 2, 222);
  ctx.fillStyle = '#e0463f'; ctx.fillText(num, W / 2, 222);
  rrect(ctx, W / 2 - 260, 330, 520, 10, 5); ctx.fillStyle = '#d8433d'; ctx.fill();
  // typed words
  ctx.font = '900 54px Montserrat'; ctx.letterSpacing = '1px'; ctx.textAlign = 'left';
  const full = words.map(w => w.t).join(' ');
  let x = W / 2 - ctx.measureText(full).width / 2;
  words.forEach((w, i) => {
    if (age >= wordFrames[i]) { ctx.fillStyle = w.red ? '#d8433d' : '#3b3633'; ctx.fillText(w.t, x, 412); }
    x += ctx.measureText(w.t + ' ').width;
  });
  // punchline pill
  if (age >= punchFrame) {
    const pa = age - punchFrame, ps = pa === 0 ? 1.18 : pa === 1 ? 1.06 : 1;
    ctx.save(); ctx.translate(W / 2, 498); ctx.scale(ps, ps);
    ctx.font = '900 58px Montserrat'; ctx.textAlign = 'center';
    const pw = ctx.measureText(punch).width + 60;
    rrect(ctx, -pw / 2, -44, pw, 88, 12); ctx.fillStyle = '#c9443e'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#2b2320'; ctx.stroke();
    ctx.fillStyle = '#fbf7f2'; ctx.fillText(punch, 0, 4); ctx.restore();
  }
  // progress pips
  for (let i = 0; i < 7; i++) {
    const done = i < pipsDone;
    tvIcon(ctx, W / 2 + (i - 3) * 70, 590, 44, done ? '#d8433d' : null, done ? '#2b2320' : '#b4b0a8', 3, done ? '#f7f3ee' : 'transparent');
  }
  ctx.restore();
}

export function subscribePill(ctx, age, pressed) {
  if (age < 0) return;
  const slide = Math.min(1, age / 6), e = 1 - Math.pow(1 - slide, 3);
  const x = -560 + e * 630, y = 868;
  ctx.save();
  rrect(ctx, x, y, 540, 84, 42); ctx.fillStyle = 'rgba(28,27,27,0.92)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#47423f'; ctx.stroke();
  ctx.font = '800 30px Montserrat'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.letterSpacing = '1px';
  ctx.beginPath(); ctx.arc(x + 48, y + 42, 22, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = '#d8d2cc'; ctx.stroke();
  ctx.fillStyle = '#d8d2cc'; ctx.font = '900 22px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('+', x + 48, y + 43);
  ctx.textAlign = 'left'; ctx.font = '800 30px Montserrat'; ctx.fillText('LIKE', x + 82, y + 43);
  rrect(ctx, x + 180, y + 14, 270, 56, 28); ctx.fillStyle = pressed ? '#5b5552' : '#d8433d'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(pressed ? 'SUBSCRIBED' : 'SUBSCRIBE', x + 315, y + 43);
  ctx.beginPath(); ctx.arc(x + 494, y + 42, 22, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = '#d8d2cc'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 484, y + 50); ctx.quadraticCurveTo(x + 494, y + 22, x + 504, y + 50); ctx.closePath(); ctx.fillStyle = '#d8d2cc'; ctx.fill();
  ctx.restore();
}

export function slamWord(ctx, text, x, y, size, age, rot = -0.06) {
  if (age < 0) return;
  const sc = age === 0 ? 2.1 : age === 1 ? 1.3 : age === 2 ? 0.94 : 1 + 0.004 * (age - 3);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '2px';
  const draw = (s, a) => {
    ctx.save(); ctx.scale(s, s); ctx.globalAlpha = a;
    for (let i = 16; i >= 1; i--) { ctx.fillStyle = '#4b1413'; ctx.fillText(text, i * 0.8, i * 1.1); }
    ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.strokeStyle = '#f4ece6'; ctx.strokeText(text, 0, 0);
    ctx.fillStyle = '#e0463f'; ctx.fillText(text, 0, 0);
    ctx.restore();
  };
  if (age <= 1) { draw(sc * 1.15, 0.18); draw(sc * 1.07, 0.3); }
  draw(sc, age === 0 ? 0.5 : 1);
  ctx.restore();
}

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const SCRAPS = (() => { const r = rng(7); return Array.from({ length: 26 }, () => ({ x0: 1950 + r() * 900, y: 60 + r() * 900, v: 55 + r() * 70, vy: (r() - 0.5) * 14, rot: r() * 6, vr: (r() - 0.5) * 0.5, s: 0.7 + r() * 0.8 })); })();
export function paperScraps(ctx, age) {
  if (age < 0) return;
  for (const p of SCRAPS) {
    const x = p.x0 - p.v * age, y = p.y + p.vy * age;
    if (x < -60) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + p.vr * age); ctx.scale(p.s, p.s);
    ctx.fillStyle = '#f3efe6'; ctx.fillRect(-16, -21, 32, 42); ctx.lineWidth = 2.5; ctx.strokeStyle = '#3a3532'; ctx.strokeRect(-16, -21, 32, 42);
    ctx.strokeStyle = '#9fb5cf'; ctx.lineWidth = 2; for (const ly of [-10, -2, 6]) { ctx.beginPath(); ctx.moveTo(-11, ly); ctx.lineTo(11, ly); ctx.stroke(); }
    ctx.restore();
  }
}

// Horizontal slice glitch applied in place to a 2D canvas.
export function sliceGlitch(ctx, seed, amount) {
  const r = rng(seed), W = ctx.canvas.width, H = ctx.canvas.height;
  const img = ctx.getImageData(0, 0, W, H);
  ctx.clearRect(0, 0, W, H);
  let y = 0;
  while (y < H) {
    const h = 20 + Math.floor(r() * 120), dx = Math.floor((r() - 0.5) * 2 * amount);
    ctx.putImageData(img, dx, 0, 0, y, W, h);
    y += h;
  }
}

// Case-file HUD (top corners), drawn in the graphics layer so it can change per chapter.
export function hud(ctx, label, frame, fps = 30) {
  ctx.save(); ctx.font = '600 17px Montserrat'; ctx.letterSpacing = '3px'; ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 2; ctx.shadowOffsetX = 1; ctx.shadowOffsetY = 1;
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(label, 54, 34);
  const s = Math.floor(frame / fps), f = frame % fps, p = (v) => String(v).padStart(2, '0');
  ctx.textAlign = 'right'; ctx.fillText('00:' + p(Math.floor(s / 60)) + ':' + p(s % 60) + ':' + p(f), 1920 - 54, 34);
  ctx.restore();
}
