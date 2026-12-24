/**
 * Grows the hair, brows and beard and writes them as strands.
 *
 *   node scripts/avatar/strands.mjs [out.bin]
 *
 * File, gzipped: Int16 values, one strand after another. Each strand is a root (xyz, units / 8000),
 * the steps from point to point, its width (units / 100000) and how deep it lies (0 buried ..
 * 1000 outside). The low bytes come first and the high bytes after them, which compresses better.
 * hair.ts turns each strand into a ribbon that faces the camera.
 *
 * The styling follows the portrait: short sides, a high parting on the avatar's left, the top
 * swept across to the right in loose waves, and one lock falling on the forehead.
 */
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { CENTRE, hairline, headSkin, scalpRadius, thickness } from './figure.mjs';
import { clamp, len, mix, smooth } from './sdf.mjs';

const POINTS = 9, out = process.argv[2] ?? 'public/models/hair.bin';
let seed = 7;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const spread = (a) => (rnd() + rnd() - 1) * a;
const norm = (v) => { const l = len(...v) || 1; return v.map((c) => c / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const onScalp = (u) => { const r = scalpRadius(u); return u.map((v, i) => CENTRE[i] + v * r); };
const strands = [];

/** Combing direction at a direction u from the middle of the cranium. */
function comb(u) {
  const [x, y, z] = u;
  const across = [-y, x, 0.16];                       // over the top, from his left to his right
  const back = [0.05, -0.25, -1], down = [Math.sign(x) * 0.05, -1, -0.45];
  const top = smooth(0.2, 0.5, y), crown = smooth(0.0, -0.55, z), parted = smooth(0.52, 0.62, x);
  let v = across.map((c, i) => mix(c, back[i] + across[i] * 0.45, crown));
  v = v.map((c, i) => mix(c, down[i], Math.max(1 - top, parted)));
  const d = dot(v, u);
  return norm(v.map((c, i) => c - u[i] * d));
}
function grow(u, length, wave, phase, swing) {
  const path = [u]; let p = u;
  for (let k = 1; k < POINTS; k++) {
    const v = comb(p), side = [v[1] * p[2] - v[2] * p[1], v[2] * p[0] - v[0] * p[2], v[0] * p[1] - v[1] * p[0]];
    const w = wave * Math.cos(phase + (k / (POINTS - 1)) * swing);
    p = norm(p.map((c, i) => c + (length / (POINTS - 1)) * (v[i] + side[i] * w)));
    // Hair stops at the hairline in front, so the forehead stays clear beside the lock.
    const s = onScalp(p);
    if (s[2] > 0.26 && s[1] < hairline(s[0], s[2]) - 0.03) break;
    path.push(p);
  }
  if (path.length === POINTS) return path;
  return Array.from({ length: POINTS }, (_, k) => { const f = (k / (POINTS - 1)) * (path.length - 1), i = Math.min(Math.floor(f), path.length - 2); return path.length < 2 ? norm(u.map((c, q) => c + (q === 2 ? -0.02 * k : 0))) : norm(path[i].map((c, q) => mix(c, path[i + 1][q], f - i))); });
}
/* Locks: neighbouring strands gather towards a shared path. */
const locks = [];
for (let i = 0; locks.length < 420 && i < 9000; i++) {
  const u = norm([spread(1.6), rnd() * 1.7 - 0.6, spread(1.6)]), s = onScalp(u);
  if (s[1] < hairline(s[0], s[2]) || locks.some((l) => dot(l.u, u) > 0.9925)) continue;
  const top = smooth(0.15, 0.6, u[1]), length = mix(0.34, 0.95, top) * mix(0.85, 1.15, rnd());
  locks.push({ u, top, lift: mix(0.62, 1, rnd()), path: grow(u, length, mix(0.6, 1.15, rnd()), rnd() * 6.28, mix(5, 8, rnd())), length });
}
for (let made = 0, i = 0; made < 6200 && i < 90000; i++) {
  const u = norm([spread(1.6), rnd() * 1.75 - 0.65, spread(1.6)]), s = onScalp(u), edge = s[1] - hairline(s[0], s[2]);
  if (edge < -0.02 + rnd() * 0.05) continue;
  let best = null, close = -2;
  for (const l of locks) { const d = dot(l.u, u); if (d > close) { close = d; best = l; } }
  const stray = rnd() < 0.025 && s[2] < 0.1, own = grow(u, best.length * mix(0.8, 1.08, rnd()), 0.25, rnd() * 6, 4);
  const depth = rnd() ** 0.6, points = [];
  for (let k = 0; k < POINTS; k++) {
    const t = k / (POINTS - 1), gather = stray ? 0.15 : 0.7 * smooth(0, 0.75, t);
    const a = own[k], b = best.path[k];
    const d = norm(a.map((c, q) => mix(c, b[q], gather) + spread(0.012)));
    const rise = Math.sin(Math.min(1, t * 1.9 + 0.12) * Math.PI / 2) * mix(1, 0.72, smooth(0.6, 1, t));
    const off = thickness(d) * best.lift * mix(0.3, 1.02, depth) * rise * (stray ? 1.05 : 1);
    const r = scalpRadius(d) + Math.max(0.004, off);
    points.push(d.map((c, q) => CENTRE[q] + c * r));
  }
  strands.push({ points, width: mix(0.005, 0.0085, rnd()), depth: depth * best.lift }); made++;
}
/* The lock on the forehead, and the wave above it. */
const spline = (p, u) => {
  const f = u * (p.length - 1), i = Math.min(Math.floor(f), p.length - 2), t = f - i, at = (k) => p[clamp(k, 0, p.length - 1)];
  return [0, 1, 2].map((k) => 0.5 * (2 * at(i)[k] + (at(i + 1)[k] - at(i - 1)[k]) * t + (2 * at(i - 1)[k] - 5 * at(i)[k] + 4 * at(i + 1)[k] - at(i + 2)[k]) * t * t + (3 * at(i)[k] - at(i - 1)[k] - 3 * at(i + 1)[k] + at(i + 2)[k]) * t ** 3));
};
const fringe = [
  [[[0.34, 0.8, 0.58], [0.2, 0.93, 0.72], [0.0, 0.88, 0.84], [-0.16, 0.7, 0.86], [-0.24, 0.52, 0.83], [-0.33, 0.43, 0.8], [-0.45, 0.43, 0.73]], 0.1, 260],
  [[[0.24, 0.84, 0.6], [0.06, 0.96, 0.75], [-0.12, 0.88, 0.84], [-0.24, 0.72, 0.83], [-0.3, 0.56, 0.8], [-0.38, 0.49, 0.76]], 0.1, 230],
  [[[0.42, 0.76, 0.5], [0.33, 0.96, 0.62], [0.1, 1.04, 0.72], [-0.16, 0.99, 0.76], [-0.4, 0.86, 0.68], [-0.6, 0.66, 0.5], [-0.72, 0.56, 0.32]], 0.11, 230],
  [[[0.46, 0.7, 0.44], [0.42, 0.95, 0.5], [0.22, 1.09, 0.56], [-0.08, 1.08, 0.58], [-0.38, 0.98, 0.55], [-0.62, 0.8, 0.4], [-0.78, 0.6, 0.16]], 0.12, 230],
  [[[-0.1, 0.9, 0.62], [-0.34, 0.92, 0.66], [-0.54, 0.8, 0.54], [-0.7, 0.62, 0.34], [-0.79, 0.42, 0.14]], 0.1, 190],
];
for (const [path, radius, count] of fringe) for (let i = 0; i < count * 1.25; i++) {
  const o = norm([spread(1), spread(1), spread(1)]).map((v) => v * radius * Math.sqrt(rnd())), slip = spread(0.1), reach = mix(0.8, 1, rnd());
  const points = Array.from({ length: POINTS }, (_, k) => {
    const t = k / (POINTS - 1), tight = mix(1, 0.16, smooth(0.35, 1, t));
    const p = spline(path, clamp(t * reach + slip * (1 - t) * 0.5)).map((v, q) => v + o[q] * tight + spread(0.004));
    const d = headSkin(...p); if (d < 0.012 && t > 0.2) p[2] += 0.02 - d;
    return p;
  });
  strands.push({ points, width: mix(0.005, 0.008, rnd()), depth: mix(0.4, 1, rnd()) });
}
/* Brows, moustache and goatee sit on the skin. */
const front = (x, y) => { let z = 1.05; for (let i = 0; i < 40; i++) { const d = headSkin(x, y, z); if (d < 0.0015) break; z -= d * 0.7; if (z < 0.1) return null; } return z; };
function stubble(x, y, dir, length, width, lift, droop = 0) {
  const z = front(x, y); if (z === null) return;
  const e = 0.01, n = norm([headSkin(x + e, y, z) - headSkin(x - e, y, z), headSkin(x, y + e, z) - headSkin(x, y - e, z), headSkin(x, y, z + e) - headSkin(x, y, z - e)]);
  const d = dot(dir, n), v = norm(dir.map((c, i) => c - n[i] * d)), bend = spread(0.35);
  const points = Array.from({ length: POINTS }, (_, k) => {
    const t = k / (POINTS - 1), l = length * t, up = lift * Math.sin(t * 2.2);
    return [x + v[0] * l + n[0] * up - v[1] * bend * l * t, y + v[1] * l + n[1] * up + v[0] * bend * l * t - droop * t * t, z + v[2] * l + n[2] * up];
  });
  strands.push({ points, width, depth: 0.45 });
}
for (const side of [1, -1]) for (let i = 0; i < 150; i++) {
  const t = rnd() ** 0.85, x = mix(0.1, 0.55, t), arch = 0.205 + 0.07 * Math.sin(Math.min(1, t * 1.25) * 2.1) - 0.05 * smooth(0.6, 1, t);
  const thick = 0.034 * (1 - 0.75 * t) * smooth(-0.1, 0.12, t);
  stubble(x * side, arch + spread(thick), [side, mix(0.7, -0.4, smooth(0, 0.5, t)) + spread(0.25), 0], mix(0.05, 0.08, rnd()), 0.003, 0.002);
}
for (let i = 0; i < 45; i++) {
  const x = spread(0.31), ax = Math.abs(x); if (ax < 0.018) continue;
  stubble(x, -0.375 - 0.42 * ax * ax * 2.2 + spread(0.045), [Math.sign(x) * mix(0.35, 1, ax / 0.3), -0.8, 0], mix(0.03, 0.06, rnd()), 0.0024, 0.002);
}
for (let i = 0; i < 480; i++) {
  const x = spread(0.27), y = mix(-0.8, -1.0, rnd() ** 0.7) + 0.6 * x * x + spread(0.03);
  stubble(x, y, [x * 1.6 + spread(0.6), -1, 0.15], mix(0.04, 0.1, rnd()), 0.003, 0.016, 0.012);
}
for (let i = 0; i < 12; i++) stubble(spread(0.06), mix(-0.655, -0.74, rnd()), [spread(0.8), -1, 0], mix(0.03, 0.05, rnd()), 0.0036, 0.004);

// Sideburns: short hair running down in front of the ear.
for (const side of [1, -1]) for (let i = 0; i < 260; i++) {
  const y = mix(0.36, -0.3, rnd()), z = mix(0.3, 0.16, smooth(0.35, -0.2, y)) + spread(mix(0.12, 0.035, smooth(0.3, -0.25, y)));
  let x = 0.95; for (let k = 0; k < 40; k++) { const d = headSkin(x * side, y, z); if (d < 0.0015) break; x -= d * 0.7; }
  const length = mix(0.06, 0.12, rnd()), lean = spread(0.3);
  strands.push({ width: 0.0038, depth: 0.4, points: Array.from({ length: POINTS }, (_, k) => { const t = k / (POINTS - 1); return [(x + 0.016 * Math.sin(t * 2.4)) * side, y - length * t, z + lean * length * t - 0.03 * t]; }) });
}

const stride = POINTS * 3 + 2, data = new Int16Array(strands.length * stride);
strands.forEach((s, i) => { const q = s.points.flat().map((v) => Math.round(clamp(v, -2, 2) * 8000)); q.forEach((v, k) => { data[i * stride + k] = k < 3 ? v : v - q[k - 3]; }); data[i * stride + stride - 2] = Math.round(s.width * 100000); data[i * stride + stride - 1] = Math.round(clamp(s.depth) * 1000); });
const packed = Buffer.alloc(data.length * 2);
data.forEach((v, i) => { packed[i] = v & 255; packed[data.length + i] = (v >> 8) & 255; });
const file = gzipSync(packed, { level: 9 });
writeFileSync(out, file);
console.log(out, strands.length, 'strands', Math.round(file.length / 1024), 'KB');
