export type ImageEffectId =
  | 'grayscale'
  | 'sepia'
  | 'invert'
  | 'duotone'
  | 'posterize'
  | 'solarize'
  | 'threshold'
  | 'emboss'
  | 'edges'
  | 'sharpen'
  | 'blur'
  | 'pixelate'
  | 'halftone'
  | 'sketch'
  | 'vignette'
  | 'warm'
  | 'cool'
  | 'noir'
  | 'channel-swap'
  | 'glitch'
  | 'grain';

export const IMAGE_EFFECTS: Array<{ id: ImageEffectId; label: string; group: string }> = [
  { id: 'grayscale', label: 'Grayscale', group: 'Color' },
  { id: 'sepia', label: 'Sepia', group: 'Color' },
  { id: 'noir', label: 'High-Contrast B&W', group: 'Color' },
  { id: 'invert', label: 'Invert', group: 'Color' },
  { id: 'duotone', label: 'Duotone', group: 'Color' },
  { id: 'warm', label: 'Warm Film', group: 'Color' },
  { id: 'cool', label: 'Cool Cyan', group: 'Color' },
  { id: 'channel-swap', label: 'RGB Channel Swap', group: 'Color' },
  { id: 'posterize', label: 'Posterize', group: 'Artistic' },
  { id: 'solarize', label: 'Solarize', group: 'Artistic' },
  { id: 'threshold', label: 'Threshold (1-Bit)', group: 'Artistic' },
  { id: 'pixelate', label: 'Pixelate', group: 'Artistic' },
  { id: 'halftone', label: 'Halftone Dots', group: 'Artistic' },
  { id: 'sketch', label: 'Pencil Sketch', group: 'Artistic' },
  { id: 'glitch', label: 'RGB Shift Glitch', group: 'Artistic' },
  { id: 'emboss', label: 'Emboss', group: 'Detail' },
  { id: 'edges', label: 'Edge Detect', group: 'Detail' },
  { id: 'sharpen', label: 'Sharpen', group: 'Detail' },
  { id: 'blur', label: 'Soft Blur', group: 'Detail' },
  { id: 'vignette', label: 'Vignette', group: 'Finish' },
  { id: 'grain', label: 'Film Grain', group: 'Finish' },
];

const clamp255 = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

function convolve(
  src: Uint8ClampedArray,
  w: number,
  h: number,
  kernel: number[],
  divisor = 1,
  bias = 0
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let ky = -1; ky <= 1; ky++) {
        const sy = Math.min(h - 1, Math.max(0, y + ky));
        for (let kx = -1; kx <= 1; kx++) {
          const sx = Math.min(w - 1, Math.max(0, x + kx));
          const idx = (sy * w + sx) * 4;
          const weight = kernel[(ky + 1) * 3 + (kx + 1)];
          r += src[idx] * weight;
          g += src[idx + 1] * weight;
          b += src[idx + 2] * weight;
        }
      }
      const o = (y * w + x) * 4;
      out[o] = clamp255(r / divisor + bias);
      out[o + 1] = clamp255(g / divisor + bias);
      out[o + 2] = clamp255(b / divisor + bias);
      out[o + 3] = src[o + 3];
    }
  }
  return out;
}

/**
 * Applies one of 21 deterministic pixel effects onto a Canvas 2D context.
 * intensity: 0..100
 */
export function applyEffectToCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  effect: ImageEffectId,
  intensity = 80,
  duotoneA: [number, number, number] = [20, 30, 90],
  duotoneB: [number, number, number] = [250, 204, 21]
): void {
  const t = Math.max(0, Math.min(1, intensity / 100));
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  if (effect === 'halftone') {
    const step = Math.max(4, Math.round(4 + t * 12));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const idx = (Math.min(h - 1, y + (step >> 1)) * w + Math.min(w - 1, x + (step >> 1))) * 4;
        const lum = (0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2]) / 255;
        const radius = (1 - lum) * (step * 0.52);
        if (radius > 0.4) {
          ctx.beginPath();
          ctx.arc(x + step / 2, y + step / 2, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    return;
  }

  if (effect === 'pixelate') {
    const block = Math.max(2, Math.round(2 + t * 24));
    for (let y = 0; y < h; y += block) {
      for (let x = 0; x < w; x += block) {
        const idx = (y * w + x) * 4;
        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];
        const a = d[idx + 3];
        for (let dy = 0; dy < block && y + dy < h; dy++) {
          for (let dx = 0; dx < block && x + dx < w; dx++) {
            const o = ((y + dy) * w + (x + dx)) * 4;
            d[o] = r;
            d[o + 1] = g;
            d[o + 2] = b;
            d[o + 3] = a;
          }
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
    return;
  }

  if (effect === 'emboss' || effect === 'edges' || effect === 'sharpen' || effect === 'blur' || effect === 'sketch') {
    let res: Uint8ClampedArray;
    if (effect === 'emboss') {
      res = convolve(d, w, h, [-2, -1, 0, -1, 1, 1, 0, 1, 2], 1, 128);
    } else if (effect === 'edges') {
      res = convolve(d, w, h, [-1, -1, -1, -1, 8, -1, -1, -1, -1], 1, 0);
    } else if (effect === 'sharpen') {
      const k = 1 + t * 4;
      const side = -t;
      res = convolve(d, w, h, [0, side, 0, side, k, side, 0, side, 0], 1, 0);
    } else if (effect === 'blur') {
      res = convolve(d, w, h, [1, 2, 1, 2, 4, 2, 1, 2, 1], 16, 0);
    } else {
      // sketch: inverted grayscale edge emphasis
      const edge = convolve(d, w, h, [-1, -1, -1, -1, 8, -1, -1, -1, -1], 1, 0);
      res = new Uint8ClampedArray(d.length);
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * edge[i] + 0.587 * edge[i + 1] + 0.114 * edge[i + 2];
        const v = clamp255(255 - lum * (0.8 + t * 1.4));
        res[i] = v;
        res[i + 1] = v;
        res[i + 2] = v;
        res[i + 3] = d[i + 3];
      }
    }
    for (let i = 0; i < d.length; i += 4) {
      d[i] = d[i] + (res[i] - d[i]) * t;
      d[i + 1] = d[i + 1] + (res[i + 1] - d[i + 1]) * t;
      d[i + 2] = d[i + 2] + (res[i + 2] - d[i + 2]) * t;
    }
    ctx.putImageData(imgData, 0, 0);
    return;
  }

  if (effect === 'glitch') {
    const shift = Math.max(2, Math.round(t * 24));
    const orig = new Uint8ClampedArray(d);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4;
        const rx = Math.min(w - 1, x + shift);
        const bx = Math.max(0, x - shift);
        d[o] = orig[(y * w + rx) * 4];
        d[o + 2] = orig[(y * w + bx) * 4 + 2];
      }
    }
    ctx.putImageData(imgData, 0, 0);
    return;
  }

  const cx = w / 2;
  const cy = h / 2;
  const maxDist = Math.sqrt(cx * cx + cy * cy) || 1;
  let seed = 1337;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    let nr = r;
    let ng = g;
    let nb = b;

    switch (effect) {
      case 'grayscale':
        nr = ng = nb = lum;
        break;
      case 'sepia':
        nr = clamp255(0.393 * r + 0.769 * g + 0.189 * b);
        ng = clamp255(0.349 * r + 0.686 * g + 0.168 * b);
        nb = clamp255(0.272 * r + 0.534 * g + 0.131 * b);
        break;
      case 'noir': {
        const c = clamp255((lum - 128) * 1.65 + 128);
        nr = ng = nb = c;
        break;
      }
      case 'invert':
        nr = 255 - r;
        ng = 255 - g;
        nb = 255 - b;
        break;
      case 'duotone': {
        const f = lum / 255;
        nr = duotoneA[0] + (duotoneB[0] - duotoneA[0]) * f;
        ng = duotoneA[1] + (duotoneB[1] - duotoneA[1]) * f;
        nb = duotoneA[2] + (duotoneB[2] - duotoneA[2]) * f;
        break;
      }
      case 'posterize': {
        const levels = Math.max(2, Math.round(10 - t * 8));
        const step = 255 / (levels - 1);
        nr = Math.round(r / step) * step;
        ng = Math.round(g / step) * step;
        nb = Math.round(b / step) * step;
        break;
      }
      case 'solarize': {
        const cut = 255 * (1 - t * 0.6);
        nr = r > cut ? 255 - r : r;
        ng = g > cut ? 255 - g : g;
        nb = b > cut ? 255 - b : b;
        break;
      }
      case 'threshold': {
        const cut = 255 * (0.2 + t * 0.6);
        nr = ng = nb = lum >= cut ? 255 : 0;
        break;
      }
      case 'warm':
        nr = clamp255(r + 28 * t);
        ng = clamp255(g + 10 * t);
        nb = clamp255(b - 22 * t);
        break;
      case 'cool':
        nr = clamp255(r - 22 * t);
        ng = clamp255(g + 8 * t);
        nb = clamp255(b + 30 * t);
        break;
      case 'channel-swap':
        nr = b;
        ng = r;
        nb = g;
        break;
      case 'vignette': {
        const px = (i / 4) % w;
        const py = Math.floor(i / 4 / w);
        const dist = Math.sqrt((px - cx) ** 2 + (py - cy) ** 2) / maxDist;
        const vig = 1 - Math.pow(dist, 2.2) * t * 0.9;
        nr = clamp255(r * vig);
        ng = clamp255(g * vig);
        nb = clamp255(b * vig);
        break;
      }
      case 'grain': {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const delta = ((seed & 0xff) / 255 - 0.5) * 90 * t;
        nr = clamp255(r + delta);
        ng = clamp255(g + delta);
        nb = clamp255(b + delta);
        break;
      }
    }

    if (effect === 'posterize' || effect === 'threshold' || effect === 'vignette' || effect === 'grain' || effect === 'warm' || effect === 'cool') {
      d[i] = nr;
      d[i + 1] = ng;
      d[i + 2] = nb;
    } else {
      d[i] = r + (nr - r) * t;
      d[i + 1] = g + (ng - g) * t;
      d[i + 2] = b + (nb - b) * t;
    }
  }
  ctx.putImageData(imgData, 0, 0);
}
