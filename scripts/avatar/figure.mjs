// The avatar, described as distance fields. Head-sized units: the head is about 2 tall and
// centred on the origin, facing +z. Arm parts are modelled at their own joint.
import { box, clamp, cone, ellipsoid, len, mix, poly, smax, smin, smooth, sphere } from './sdf.mjs';

/* ---------- Head ----------
   Measured on the portrait: 250 photo pixels to a unit, eye line near y = 0.06, chin at -0.98,
   crown at 1.08. face.webp is cropped to the same units, so the photo lands on the sculpture. */
const CRANIUM = [0, 0.26, -0.1, 0.71, 0.82, 0.87];
function skull(x, y, z) {
  const ax = Math.abs(x);
  let d = ellipsoid(x, y, z, ...CRANIUM);
  d = smin(d, ellipsoid(x, y, z, 0, -0.3, 0.1, 0.595, 0.67, 0.6), 0.3);
  d = smin(d, ellipsoid(ax, y, z, 0.37, -0.49, 0.06, 0.17, 0.2, 0.24), 0.26);
  d = smin(d, ellipsoid(ax, y, z, 0.41, -0.12, 0.36, 0.23, 0.2, 0.22), 0.26);
  d = smin(d, ellipsoid(x, y, z, 0, -0.5, 0.5, 0.3, 0.24, 0.26), 0.22);
  return smin(d, ellipsoid(x, y, z, 0, -0.84, 0.515, 0.23, 0.15, 0.2), 0.2);
}
export const EYE = [0.29, 0.045, 0.555, 0.115];
const lidOpening = (ax, y) => { const t = clamp(Math.abs(ax - EYE[0]) / 0.135); return Math.max(Math.abs(y - EYE[1]) - 0.052 * (1 - t * t), Math.abs(ax - EYE[0]) - 0.135); };
const mouthLine = (x) => -0.532 + 0.012 * smooth(0.12, 0.26, Math.abs(x));
function face(x, y, z) {
  const ax = Math.abs(x);
  let d = skull(x, y, z);
  // Brow ridge and eye sockets.
  d = smin(d, cone(ax, y, z, [0.1, 0.2, 0.655], [0.46, 0.21, 0.49], 0.09, 0.07), 0.2);
  d = smax(d, -ellipsoid(ax, y, z, 0.27, 0.05, 0.86, 0.17, 0.11, 0.2), 0.16);
  d = smin(d, sphere(ax, y, z, EYE[0], EYE[1], EYE[2], EYE[3] + 0.018), 0.05);
  // Nose: narrow bridge, soft tip, wings 0.17 either side.
  d = smin(d, cone(x, y, z, [0, 0.16, 0.7], [0, -0.17, 0.85], 0.05, 0.072), 0.12);
  d = smin(d, sphere(x, y, z, 0, -0.205, 0.872, 0.084), 0.07);
  d = smin(d, ellipsoid(ax, y, z, 0.102, -0.235, 0.782, 0.064, 0.06, 0.09), 0.06);
  d = smax(d, -ellipsoid(ax, y, z, 0.062, -0.3, 0.855, 0.034, 0.024, 0.042), 0.03);
  // Philtrum, lips and the fold beneath them.
  d = smax(d, -cone(x, y, z, [0, -0.35, 0.8], [0, -0.41, 0.8], 0.012, 0.018), 0.05);
  const t = clamp(ax / 0.262), taper = Math.sqrt(1 - t * t), m = y - mouthLine(x);
  const h = m > 0 ? 0.095 - 0.012 * Math.exp(-((ax / 0.04) ** 2)) : 0.1;
  const round = Math.sqrt(Math.max(0, 1 - (m / (h * Math.max(taper, 0.05))) ** 2));
  if (z > 0.3) {
    d -= 0.043 * round * taper;
    d += 0.03 * Math.exp(-((m / 0.013) ** 2)) * smooth(0.275, 0.2, ax);
    d += 0.022 * Math.exp(-(((y + 0.69) / 0.045) ** 2)) * smooth(0.2, 0.05, ax);
  }
  // Eyelids open on an almond.
  return smax(d, -smax(lidOpening(ax, y), 0.45 - z, 0.01), 0.012);
}
function ear(x, y, z) {
  const px = Math.abs(x) - 0.735, py = y + 0.19, pz = z + 0.06;
  // Lean the ear out and back a little.
  const qx = px * 0.88 + pz * 0.47, qz = pz * 0.88 - px * 0.47;
  let d = ellipsoid(qx, py, qz, 0, 0.05, 0, 0.055, 0.21, 0.15);
  d = smin(d, ellipsoid(qx, py, qz, -0.01, -0.17, 0.03, 0.045, 0.085, 0.07), 0.08);
  d = smax(d, -ellipsoid(qx, py, qz, 0.075, 0.045, 0.02, 0.06, 0.145, 0.095), 0.04);
  return smin(d, ellipsoid(qx, py, qz, 0.02, -0.02, 0.075, 0.035, 0.055, 0.03), 0.035);
}
export const headSkin = (x, y, z) => {
  const d = smin(face(x, y, z), ear(x, y, z), 0.07);
  return smin(d, cone(x, y, z, [0, -0.6, -0.16], [0, -2.4, -0.1], 0.42, 0.5), 0.16);
};

/* ---------- Hair ----------
   Described around the middle of the cranium: a direction gives the scalp and the outer edge of
   the hair above it. strands.mjs grows the hair in that space; here it is only a dark underlay. */
export const CENTRE = [0, 0.26, -0.1];
export const scalpRadius = (u) => 1 / len(u[0] / CRANIUM[3], u[1] / CRANIUM[4], u[2] / CRANIUM[5]);
const curve = (pts, v) => { if (v <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (v <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], smooth(pts[i - 1][0], pts[i][0], v)); return pts[pts.length - 1][1]; };
/** Lowest y that carries hair at this point of the scalp. */
export function hairline(x, z) {
  const front = curve([[-0.7, 0.2], [-0.6, 0.4], [-0.45, 0.66], [-0.15, 0.73], [0.12, 0.72], [0.37, 0.7], [0.5, 0.55], [0.6, 0.4], [0.7, 0.2]], x);
  if (z > 0.3) return front;
  const side = z > 0.08 ? -0.2 : z > -0.24 ? mix(0.12, -0.2, smooth(0.0, 0.08, z)) : mix(-0.42, 0.12, smooth(-0.42, -0.24, z));
  return mix(side, front, smooth(0.2, 0.32, z));
}
/** How far the hair stands off the scalp. */
export function thickness(u) {
  const y = CENTRE[1] + u[1] * 0.8, high = smooth(-0.35, 0.75, y);
  return mix(0.05, 0.16, high) + 0.12 * smooth(0.1, 0.8, -u[0]) * smooth(-0.1, 0.45, y) + 0.07 * smooth(0.3, 0.8, u[0]) * smooth(0.25, 0.65, y) + 0.05 * smooth(0.35, 0.8, u[2]) * high;
}
export const underlay = (x, y, z) => {
  const p = [x - CENTRE[0], y - CENTRE[1], z - CENTRE[2]], r = len(...p) || 1e-6, u = p.map((v) => v / r);
  const shell = (r - scalpRadius(u) - thickness(u) * 0.42) * 0.8;
  return smax(shell, (hairline(x, z) + 0.05 - y) * 0.7, 0.06);
};

/* ---------- Body ---------- */
function torso(x, y, z) {
  const ax = Math.abs(x);
  let d = ellipsoid(x, y, z, 0, -2.5, -0.06, 1.12, 0.95, 0.68);
  d = smin(d, cone(ax, y, z, [0, -1.93, -0.12], [1.02, -2.02, -0.12], 0.38, 0.33), 0.25);
  d = smin(d, cone(ax, y, z, [0.1, -1.45, -0.18], [0.62, -1.78, -0.14], 0.24, 0.24), 0.25);
  d = smin(d, ellipsoid(x, y, z, 0, -3.5, -0.02, 0.98, 1.1, 0.68), 0.35);
  return smin(d, ellipsoid(x, y, z, 0, -4.25, -0.05, 1.02, 0.5, 0.74), 0.3);
}
const folds = (x, y, z) => 0.018 * Math.sin(y * 7 + 2.6 * Math.abs(x)) * smooth(-2.9, -3.8, y) + 0.01 * Math.sin((Math.abs(x) * 5 - y * 6)) * smooth(0.55, 1, Math.abs(x));
const LAPEL = [[0.3, -1.4], [0.56, -1.5], [0.68, -1.86], [0.56, -1.96], [0.9, -2.02], [0.72, -2.55], [0.05, -3.2], [0.0, -3.2]];
const vee = (x, y) => (Math.abs(x) - 0.4 * clamp((y + 3.18) / 1.7)) * 0.96;

export const jacket = (x, y, z) => {
  const body = torso(x, y, z) - 0.07 - folds(x, y, z);
  let d = smax(body, -smax(vee(x, y), 0.05 - z, 0.03), 0.05);
  d = smax(d, -(box(x, y, z, 0.05, -4, 0.7, 0.008, 0.8, 0.4, 0.004)), 0.03);
  const lapel = smax(smax(torso(x, y, z) - 0.125, -(torso(x, y, z) - 0.02), 0.01), smax(poly(Math.abs(x), y, LAPEL), -z, 0.02), 0.04);
  d = smin(d, lapel, 0.03);
  // Collar standing around the back of the neck.
  const r = len(x, (z + 0.14) * 1.04), wall = Math.abs(r - (0.53 + 0.42 * (-1.4 - y))) - 0.045;
  const collar = smax(smax(wall, Math.abs(y + 1.63) - 0.17, 0.05), z - 0.16, 0.12);
  d = smin(d, collar, 0.05);
  return d;
};
const openNeck = (x, y) => (Math.abs(x) - 0.27 * clamp((y + 2.18) / 0.8)) * 0.95;
export const shirt = (x, y, z) => {
  const t = torso(x, y, z), ax = Math.abs(x);
  let d = smax(t + 0.005, smax(ax - 0.62, -z + 0.05, 0.05), 0.03);
  d = smax(d, -smax(openNeck(x, y), 0.1 - z, 0.03), 0.03);
  const wing = smax(smax(t - 0.075, -(t - 0.02), 0.01), smax(poly(ax, y, [[0.17, -1.42], [0.46, -1.36], [0.47, -1.8], [0.33, -2.02], [0.16, -1.72]]), 0.02 - z, 0.02), 0.025);
  d = smin(d, wing, 0.02);
  // Stand and fold of the collar, cut open at the front and lower there than at the nape.
  const r = len(x, (z + 0.14) * 1.02), radius = 0.45 + 0.22 * (-1.32 - y), front = smooth(-0.35, 0.35, z);
  const stand = smax(Math.abs(r - radius) - 0.032, Math.abs(y + 1.56 + 0.12 * front) - 0.2 + 0.03 * front, 0.03);
  const fold = smax(Math.abs(r - radius - 0.05 - 0.12 * smooth(-1.34, -1.75, y)) - 0.03, Math.abs(y + 1.6 + 0.14 * front) - 0.2, 0.03);
  const gap = (0.13 + 0.42 * clamp((y + 1.95) / 0.6)) - ax;
  return smin(d, smax(Math.min(stand, fold), smax(gap * 0.8, 0.12 - z, 0.03), 0.03), 0.03);
};
export const neck = (x, y, z) => smin(cone(x, y, z, [0, -1.72, -0.17], [0, -2.0, -0.14], 0.27, 0.4), smax(torso(x, y, z) + 0.06, smax(Math.abs(x) - 0.4, Math.abs(y + 1.9) - 0.45, 0.05), 0.05), 0.12);

/* ---------- Arms: each part hangs from its own joint ---------- */
export const ARM = { upper: 1.36, fore: 1.26 };
const crease = (x, y, z, at, amount) => amount * Math.exp(-(((y - at) / 0.26) ** 2)) * Math.sin(y * 26 + 3 * x + 2 * z);
export const upperArm = (x, y, z) => cone(x, y, z, [0, 0, 0], [0, -ARM.upper, 0], 0.345, 0.285) - crease(x, y, z, -1.12, 0.011 * smooth(-0.1, 0.25, z)) - crease(x, y, z, -0.3, 0.006 * smooth(0, 0.3, z));
export const foreArm = (x, y, z) => {
  const d = cone(x, y, z, [0, 0, 0], [0, -ARM.fore + 0.1, 0], 0.285, 0.225) - crease(x, y, z, -0.22, 0.011 * smooth(-0.1, 0.25, z)) - crease(x, y, z, -0.9, 0.007);
  return smax(d, -(y + ARM.fore - 0.1), 0.05);
};
export const cuff = (x, y, z) => smax(len(x, z) - 0.2, Math.abs(y + ARM.fore - 0.06) - 0.12, 0.04);
/** Right hand, palm down, fingers curled forward along +z, thumb on +x. */
export const hand = (x, y, z) => {
  let d = cone(x, y, z, [0, 0.02, -0.16], [0, 0.02, 0.12], 0.135, 0.15);
  d = smin(d, box(x, y, z, 0, 0.02, 0.26, 0.2, 0.09, 0.19, 0.085), 0.12);
  const lengths = [0.92, 1, 1.03, 0.82];
  for (let i = 0; i < 4; i++) {
    const fx = 0.15 - i * 0.102, l = lengths[i], spread = (1.5 - i) * 0.02;
    const a = [fx, 0.05, 0.4], b = [fx + spread, 0.035, 0.4 + 0.2 * l], c = [fx + spread * 1.5, -0.075, 0.4 + 0.31 * l], e = [fx + spread * 1.6, -0.17, 0.4 + 0.34 * l];
    const finger = smin(smin(cone(x, y, z, a, b, 0.063, 0.057), cone(x, y, z, b, c, 0.057, 0.051), 0.02), cone(x, y, z, c, e, 0.051, 0.044), 0.02);
    d = smin(d, finger, 0.035);
  }
  const thumb = smin(cone(x, y, z, [0.13, -0.01, 0.12], [0.27, -0.04, 0.34], 0.085, 0.066), cone(x, y, z, [0.27, -0.04, 0.34], [0.27, -0.1, 0.5], 0.064, 0.048), 0.03);
  return smin(d, thumb, 0.07);
};

/* ---------- Seated legs ---------- */
export const trousers = (x, y, z) => {
  const ax = Math.abs(x);
  let d = ellipsoid(x, y, z, 0, -4.45, -0.02, 1.0, 0.48, 0.76);
  d = smin(d, cone(ax, y, z, [0.5, -4.5, 0.1], [0.62, -4.42, 2.15], 0.46, 0.36), 0.2);
  const shin = cone(ax, y, z, [0.62, -4.42, 2.15], [0.62, -6.5, 2.35], 0.36, 0.27);
  d = smin(d, shin, 0.12) - 0.016 * Math.sin(z * 9 + ax * 4) * smooth(1.2, 2.0, z) * smooth(-5, -4.4, y) - 0.014 * Math.sin(y * 16) * smooth(-5.8, -6.4, y);
  return smax(d, -6.62 - y, 0.05);
};
export const shoes = (x, y, z) => {
  const ax = Math.abs(x) - 0.62;
  let d = ellipsoid(ax, y, z, 0, -6.78, 2.95, 0.27, 0.25, 0.52);
  d = smin(d, ellipsoid(ax, y, z, 0, -6.65, 2.4, 0.25, 0.32, 0.34), 0.25);
  return smax(d, -6.94 - y, 0.03);
};
export const soles = (x, y, z) => {
  const ax = Math.abs(x) - 0.62;
  return smax(len(ax / 0.3, (z - 2.72) / 0.8) * 0.3 - 0.3, Math.abs(y + 6.95) - 0.05, 0.03);
};

/* ---------- Proportions: a shorter neck and torso than the fields above describe ---------- */
const settle = (f) => (x, y, z) => { const u = y - 0.32; return f(x, u < -2 ? -2 + (u + 2) * 1.2 : u, z); };
const raise = (f) => (x, y, z) => f(x, y - 0.72, z);
const suit = { neck: settle(neck), jacket: settle(jacket), shirt: settle(shirt) };

/* ---------- Parts to bake: field, occluders, bounds, cell size, share of triangles kept ---------- */
const headAll = (x, y, z) => Math.min(headSkin(x, y, z), underlay(x, y, z));
const bodyAll = (x, y, z) => Math.min(suit.jacket(x, y, z), suit.neck(x, y, z), suit.shirt(x, y, z));
const legs = { trousers: raise(trousers), shoes: raise(shoes), soles: raise(soles) };
export const parts = {
  head: { f: headSkin, ao: headAll, min: [-1.0, -2.5, -1.05], max: [1.0, 1.15, 1.05], cell: 0.0195, ratio: 0.3 },
  hair: { f: underlay, ao: headSkin, min: [-1.05, -0.6, -1.25], max: [1.05, 1.4, 1.1], cell: 0.045, ratio: 0.6 },
  neck: { f: suit.neck, min: [-0.65, -2.2, -0.75], max: [0.65, -0.4, 0.75], cell: 0.04, ratio: 0.4 },
  jacket: { f: suit.jacket, ao: bodyAll, min: [-1.6, -4.3, -1.05], max: [1.6, -0.85, 1.05], cell: 0.022, ratio: 0.22 },
  shirt: { f: suit.shirt, ao: bodyAll, min: [-0.75, -3, -0.8], max: [0.75, -0.8, 0.85], cell: 0.021, ratio: 0.3 },
  upperArm: { f: upperArm, min: [-0.5, -1.8, -0.5], max: [0.5, 0.5, 0.5], cell: 0.04, ratio: 0.4 },
  foreArm: { f: foreArm, min: [-0.45, -1.4, -0.45], max: [0.45, 0.45, 0.45], cell: 0.036, ratio: 0.4 },
  cuff: { f: cuff, min: [-0.3, -1.45, -0.3], max: [0.3, -1, 0.3], cell: 0.03, ratio: 0.4 },
  hand: { f: hand, ao: hand, min: [-0.4, -0.35, -0.4], max: [0.45, 0.3, 0.9], cell: 0.02, ratio: 0.45 },
  trousers: { f: legs.trousers, ao: legs.trousers, min: [-1.25, -6.1, -0.95], max: [1.25, -3.1, 2.85], cell: 0.06, ratio: 0.4 },
  shoes: { f: legs.shoes, ao: legs.shoes, min: [-1, -6.35, 1.95], max: [1, -5.5, 3.6], cell: 0.045, ratio: 0.4 },
  soles: { f: legs.soles, min: [-1.05, -6.4, 1.8], max: [1.05, -6.1, 3.65], cell: 0.045, ratio: 0.4 },
};
