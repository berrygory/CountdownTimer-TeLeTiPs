import fs from 'node:fs';
import { buildPlan, DUR } from './www/plan.js';
const T = JSON.parse(fs.readFileSync('./www/timing.json', 'utf8'));
const P = buildPlan(T);
fs.writeFileSync('plan_dump.json', JSON.stringify({ ...P, DUR }, null, 1));
console.log('shots', P.shots.length, 'tv', P.tv.length, 'glitches', P.glitches.length, 'labels', P.labels.length, 'cards', P.cards.length, 'slams', P.slams.length);
const d = P.shots.map(s => s.b - s.a); console.log('shot len mean', (d.reduce((a, b) => a + b, 0) / d.length).toFixed(2), 'min', Math.min(...d).toFixed(2), 'max', Math.max(...d).toFixed(2));
console.log(P.shots.filter(s => s.b - s.a > 4).map(s => `${s.type}@${s.a.toFixed(1)} ${(s.b - s.a).toFixed(1)}s`).join(' | '));
