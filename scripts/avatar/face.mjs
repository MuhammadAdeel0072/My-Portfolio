/**
 * Turns the portrait (public/Adeel.png) into the skin texture of the avatar.
 *
 *   node scripts/avatar/face.mjs [out.webp]
 *
 * The photo is levelled and cropped to the head's own units: the picture spans -1.28..1.28
 * in x and y, 250 photo pixels to a unit. Glasses, hair and backdrop are filled from the skin
 * around them, and the studio light is evened out so the 3D lights can do that work.
 */
import sharp from 'sharp';

const N = 640, CX = 609, CY = 399, TILT = 2 * Math.PI / 180, out = process.argv[2] ?? 'public/models/face.webp';
const src = await sharp('public/Adeel.png').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = src.info.width;
const px = (x, y, c) => src.data[(Math.min(W - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * 3 + c];
/** Crop pixel to photo position. */
const photo = (i, j) => {
  const dx = i - N / 2, dy = j - N / 2;
  return [CX + dx * Math.cos(TILT) + dy * Math.sin(TILT), CY - dx * Math.sin(TILT) + dy * Math.cos(TILT)];
};
const inside = (x, y, p) => { let s = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) s = !s; return s; };

// Outlines traced on the photo.
const GLASSES = [
  [[455, 350], [512, 338], [596, 336], [600, 372], [594, 402], [580, 430], [562, 442], [474, 442], [462, 405]],
  [[618, 334], [705, 326], [754, 336], [756, 418], [738, 431], [652, 434], [636, 418], [624, 388], [614, 365]],
  [[575, 334], [640, 330], [642, 374], [575, 378]], [[420, 368], [485, 368], [485, 400], [420, 402]], [[735, 344], [800, 344], [800, 382], [735, 384]],
];
const FACE = [[478, 332], [520, 318], [562, 312], [612, 274], [655, 250], [695, 248], [722, 280], [738, 310], [752, 335], [762, 420], [754, 500], [738, 566], [712, 604], [690, 622], [676, 660], [650, 676], [560, 676], [536, 640], [522, 604], [500, 566], [484, 500], [474, 440], [470, 410]];
const EARS = [[[398, 405], [412, 394], [432, 398], [448, 470], [456, 510], [436, 512], [414, 490], [402, 450]], [[790, 378], [806, 370], [820, 388], [818, 440], [800, 488], [776, 496], [782, 430]]];
const FEATURES = [[[520, 480], [700, 478], [702, 566], [520, 566]], [[575, 555], [640, 555], [680, 610], [670, 720], [530, 720], [525, 610]], [[575, 440], [645, 440], [645, 480], [575, 480]], [[465, 318], [745, 312], [750, 352], [465, 356]]];

const img = new Float32Array(N * N * 3), keep = new Float32Array(N * N), plain = new Float32Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const [x, y] = photo(i, j), q = j * N + i, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  for (let c = 0; c < 3; c++) img[q * 3 + c] = ((px(x0, y0, c) * (1 - fx) + px(x0 + 1, y0, c) * fx) * (1 - fy) + (px(x0, y0 + 1, c) * (1 - fx) + px(x0 + 1, y0 + 1, c) * fx) * fy) / 255;
  const ok = (inside(x, y, FACE) || EARS.some((p) => inside(x, y, p))) && !GLASSES.some((p) => inside(x, y, p));
  keep[q] = ok ? 1 : 0;
  plain[q] = ok && !FEATURES.some((p) => inside(x, y, p)) ? 1 : 0;
}
function blur(a, ch, r) {
  let s = a;
  for (let pass = 0; pass < 3; pass++) for (const [stepA, stepB] of [[1, N], [N, 1]]) {
    const o = new Float32Array(a.length);
    for (let l = 0; l < N; l++) for (let c = 0; c < ch; c++) {
      let sum = 0;
      const at = (k) => (l * stepB + Math.min(N - 1, Math.max(0, k)) * stepA) * ch + c;
      for (let k = -r; k <= r; k++) sum += s[at(k)];
      for (let k = 0; k < N; k++) { o[at(k)] = sum / (2 * r + 1); sum += s[at(k + r + 1)] - s[at(k - r)]; }
    }
    s = o;
  }
  return s;
}
/** Weighted blur: only pixels with weight count. */
const spread = (a, w, r) => {
  const p = new Float32Array(N * N * 3); for (let q = 0; q < N * N; q++) for (let c = 0; c < 3; c++) p[q * 3 + c] = a[q * 3 + c] * w[q];
  return [blur(p, 3, r), blur(w, 1, r)];
};
const fill = (a, w) => {
  const o = new Float32Array(N * N * 3), done = new Float32Array(N * N);
  for (const r of [4, 10, 24, 60, 140]) {
    const [p, s] = spread(a, w, r);
    for (let q = 0; q < N * N; q++) { const t = Math.min(1 - done[q], Math.min(1, s[q] * 3)); if (t <= 0) continue; for (let c = 0; c < 3; c++) o[q * 3 + c] += (p[q * 3 + c] / (s[q] + 1e-6)) * t; done[q] += t; }
  }
  for (let q = 0; q < N * N; q++) for (let c = 0; c < 3; c++) o[q * 3 + c] /= done[q] || 1;
  return o;
};
const light = blur(fill(img, plain), 3, 14);          // light and skin tone, without the features
const mean = [0, 1, 2].map((c) => { let s = 0, n = 0; for (let q = 0; q < N * N; q++) if (plain[q]) { s += light[q * 3 + c]; n++; } return s / n; });
const soft = blur(keep, 1, 5), result = Buffer.alloc(N * N * 3);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const q = j * N + i, k = Math.min(1, Math.max(0, (soft[q] - 0.55) / 0.4));
  for (let c = 0; c < 3; c++) {
    const at = q * 3 + c, even = mean[c] / Math.max(0.08, light[at]);
    const skin = mean[c] * Math.pow(even, -0.08);
    result[at] = Math.round(255 * Math.min(1, Math.max(0, img[at] * Math.pow(even, 0.92) * k + skin * (1 - k))));
  }
}
await sharp(result, { raw: { width: N, height: N, channels: 3 } }).resize(1024, 1024, { kernel: 'lanczos3' }).sharpen({ sigma: 0.8, m1: 0.4, m2: 0.8 }).webp({ quality: 88 }).toFile(out);
console.log(out, 'skin', mean.map((v) => Math.round(v * 255)).join(','));
