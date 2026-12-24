import * as THREE from 'three';
import { codeWindows, tokenize } from './code';

const W = 1280, H = 760;

/** Draws one real source excerpt as an editor window. */
function drawScreen(index: number, font: string) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#0d181d';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#132329';
  c.fillRect(0, 0, W, 74);
  let x = 0;
  c.textBaseline = 'middle';
  c.font = `500 24px ${font}`;
  codeWindows.forEach((win, i) => {
    const width = c.measureText(win.file).width + 64;
    if (i === index) {
      c.fillStyle = '#0d181d';
      c.fillRect(x, 0, width, 74);
      c.fillStyle = '#7ce0c3';
      c.fillRect(x, 0, width, 5);
    }
    c.fillStyle = i === index ? '#ffffff' : '#7f9a9a';
    c.fillText(win.file, x + 32, 39);
    x += width;
  });
  c.font = `500 32px ${font}`;
  codeWindows[index].lines.forEach((line, n) => {
    const y = 130 + n * 53;
    c.fillStyle = '#4d676a';
    c.fillText(String(n + 1).padStart(2, ' '), 30, y);
    let cx = 112;
    for (const run of tokenize(line)) {
      c.fillStyle = run.color;
      c.fillText(run.text, cx, y);
      cx += c.measureText(run.text).width;
    }
  });
  c.fillStyle = '#7ce0c3';
  c.fillRect(0, H - 40, W, 40);
  c.fillStyle = '#0b1318';
  c.font = `600 21px ${font}`;
  c.fillText(codeWindows[index].project, 30, H - 19);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function createScreens() {
  const family = getComputedStyle(document.body).getPropertyValue('--font-code').trim() || 'monospace';
  return codeWindows.map((_, i) => drawScreen(i, `${family}, monospace`));
}
