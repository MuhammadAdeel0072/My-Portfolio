/**
 * Sculpts the hero avatar and writes an uncompressed GLB to the temp folder, or to
 * the path given as the first argument.
 *
 *   node scripts/avatar/bake.mjs                    every part
 *   node scripts/avatar/bake.mjs --only hair,head   re-bake some, reuse the rest
 *
 * Compress the result into the site with:
 *   npx @gltf-transform/cli meshopt <that file> public/models/avatar.glb --level high
 *
 * The figure is original work, defined in figure.mjs as signed distance fields.
 * Each part is meshed with surface nets in its own worker, snapped to the exact
 * surface, given field normals and baked ambient occlusion, then simplified.
 */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MeshoptSimplifier } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
import { parts } from './figure.mjs';

const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };

async function mesh(name) {
  const { f, ao, min, max, cell, ratio } = parts[name];
  const n = min.map((v, i) => Math.ceil((max[i] - v) / cell) + 1);
  const [nx, ny, nz] = n;
  const field = new Float32Array(nx * ny * nz);
  const at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    field[at(i, j, k)] = f(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);
  const grad = (x, y, z, e = cell * 0.2) => unit([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)]);

  const ids = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], shade = [], index = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0; const c = [];
    for (let q = 0; q < 8; q++) { const v = field[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; c.push(v); if (v < 0) mask |= 1 << q; }
    if (mask === 0 || mask === 255) continue;
    let s = [0, 0, 0], count = 0;
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) {
      const b = a | bit; if (b === a || (c[a] < 0) === (c[b] < 0)) continue;
      const t = c[a] / (c[a] - c[b]);
      s[0] += (a & 1) + (bit === 1 ? t : 0); s[1] += ((a >> 1) & 1) + (bit === 2 ? t : 0); s[2] += (a >> 2) + (bit === 4 ? t : 0); count++;
    }
    let p = [min[0] + (i + s[0] / count) * cell, min[1] + (j + s[1] / count) * cell, min[2] + (k + s[2] / count) * cell];
    const start = p;
    for (let it = 0; it < 3; it++) { const d = f(...p), g = grad(...p); p = p.map((v, q) => v - g[q] * d * 0.8); }
    if (Math.hypot(p[0] - start[0], p[1] - start[1], p[2] - start[2]) > cell * 1.2) p = start;
    const g = grad(...p);
    ids[at(i, j, k)] = pos.length / 3;
    pos.push(...p); nor.push(...g);
    let occ = 0;
    if (ao) for (const h of [0.05, 0.12, 0.25, 0.45]) occ += Math.max(0, h - ao(p[0] + g[0] * h, p[1] + g[1] * h, p[2] + g[2] * h)) / h;
    shade.push(ao ? Math.max(0.25, 1 - 0.26 * occ) : 1);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const inside = field[at(i, j, k)] < 0;
    const quad = (o, a, b, c, d) => {
      if ((field[o] < 0) === inside) return;
      const v = [a, b, c, d].map((q) => ids[q]); if (v.includes(-1)) return;
      const [p, q, r, s] = inside ? v : [v[3], v[2], v[1], v[0]];
      index.push(p, q, r, p, r, s);
    };
    quad(at(i + 1, j, k), at(i, j - 1, k - 1), at(i, j, k - 1), at(i, j, k), at(i, j - 1, k));
    quad(at(i, j + 1, k), at(i - 1, j, k - 1), at(i - 1, j, k), at(i, j, k), at(i, j, k - 1));
    quad(at(i, j, k + 1), at(i - 1, j - 1, k), at(i, j - 1, k), at(i, j, k), at(i - 1, j, k));
  }
  await MeshoptSimplifier.ready;
  const P = new Float32Array(pos);
  const [low] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(index), P, 3, new Float32Array(nor), 3, [0.4, 0.4, 0.4], null, Math.floor((index.length * ratio) / 3) * 3, 0.01);
  const map = new Map(), out = { name, pos: [], nor: [], col: [], index: [] };
  for (const v of low) {
    if (!map.has(v)) { map.set(v, map.size); out.pos.push(...pos.slice(v * 3, v * 3 + 3)); out.nor.push(...nor.slice(v * 3, v * 3 + 3)); out.col.push(shade[v]); }
    out.index.push(map.get(v));
  }
  return out;
}

function glb(meshes) {
  const chunks = [], views = [], accessors = []; let offset = 0;
  const add = (array, target, accessor) => {
    const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength), pad = (4 - (bytes.length % 4)) % 4;
    views.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, target }); chunks.push(bytes, Buffer.alloc(pad)); offset += bytes.length + pad;
    return accessors.push({ bufferView: views.length - 1, ...accessor }) - 1;
  };
  const nodes = [], out = [];
  meshes.forEach((m, i) => {
    const count = m.pos.length / 3, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    m.pos.forEach((v, q) => { lo[q % 3] = Math.min(lo[q % 3], Math.fround(v)); hi[q % 3] = Math.max(hi[q % 3], Math.fround(v)); });
    out.push({ name: m.name, primitives: [{ attributes: {
      POSITION: add(new Float32Array(m.pos), 34962, { componentType: 5126, type: 'VEC3', count, min: lo, max: hi }),
      NORMAL: add(new Float32Array(m.nor), 34962, { componentType: 5126, type: 'VEC3', count }),
      COLOR_0: add(new Float32Array(m.col.flatMap((c) => [c, c, c])), 34962, { componentType: 5126, type: 'VEC3', count }),
    }, indices: add(new Uint32Array(m.index), 34963, { componentType: 5125, type: 'SCALAR', count: m.index.length }) }] });
    nodes.push({ mesh: i, name: m.name });
  });
  const bin = Buffer.concat(chunks);
  let json = Buffer.from(JSON.stringify({ asset: { version: '2.0', generator: 'scripts/avatar/bake.mjs' }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes: out, accessors, bufferViews: views, buffers: [{ byteLength: bin.length }] }));
  json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]);
  const head = Buffer.alloc(20); head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + json.length + bin.length, 8); head.writeUInt32LE(json.length, 12); head.write('JSON', 16);
  const mid = Buffer.alloc(8); mid.writeUInt32LE(bin.length, 0); mid.write('BIN\0', 4);
  return Buffer.concat([head, json, mid, bin]);
}

if (isMainThread) {
  const args = process.argv.slice(2), flag = args.indexOf('--only');
  const only = flag >= 0 ? args.splice(flag, 2)[1].split(',') : null;
  const cache = join(tmpdir(), 'avatar-bake'); mkdirSync(cache, { recursive: true });
  const cached = (p) => join(cache, `${p}.json`), done = {};
  const queue = Object.keys(parts).sort((a, b) => size(b) - size(a)).filter((p) => {
    if (!only || only.includes(p) || !existsSync(cached(p))) return true;
    done[p] = JSON.parse(readFileSync(cached(p), 'utf8'));
    return false;
  });
  function size(p) { const { min, max, cell } = parts[p]; return min.reduce((s, v, i) => (s * (max[i] - v)) / cell, 1); }
  const run = async () => {
    for (let name; (name = queue.shift()); ) await new Promise((ok, fail) => {
      new Worker(fileURLToPath(import.meta.url), { workerData: name }).on('message', (m) => { done[name] = m; writeFileSync(cached(name), JSON.stringify(m)); ok(); }).on('error', fail);
    });
  };
  await Promise.all(Array.from({ length: Math.min(6, Math.max(1, availableParallelism() - 2)) }, run));
  const meshes = Object.keys(parts).map((p) => done[p]);
  const target = args[0] ?? join(cache, 'avatar.glb');
  const file = glb(meshes); writeFileSync(target, file);
  console.log(target);
  console.log(meshes.map((m) => `${m.name} ${m.index.length / 3}`).join(', '), `| ${(file.length / 1024).toFixed(0)} KB`);
} else {
  parentPort.postMessage(await mesh(workerData));
}
