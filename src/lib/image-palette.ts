import { rgbToHex, type Rgb } from './color';

export interface DominantColor {
  hex: string;
  rgb: Rgb;
  share: number; // 0..1
}

/**
 * Extracts dominant palette colors from RGBA pixels via 4-bit-per-channel histogram clustering.
 */
export function extractDominantColors(rgba: Uint8ClampedArray, maxColors = 8): DominantColor[] {
  const buckets = new Map<number, { r: number; g: number; b: number; count: number }>();
  let total = 0;

  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) continue;
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const cur = buckets.get(key);
    if (cur) {
      cur.r += r;
      cur.g += g;
      cur.b += b;
      cur.count++;
    } else {
      buckets.set(key, { r, g, b, count: 1 });
    }
    total++;
  }

  if (total === 0) return [];

  const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
  const picked: Array<{ rgb: Rgb; count: number }> = [];

  for (const bucket of sorted) {
    const rgb: Rgb = {
      r: Math.round(bucket.r / bucket.count),
      g: Math.round(bucket.g / bucket.count),
      b: Math.round(bucket.b / bucket.count),
    };
    const tooClose = picked.some(
      (p) =>
        Math.hypot(p.rgb.r - rgb.r, p.rgb.g - rgb.g, p.rgb.b - rgb.b) < 38
    );
    if (!tooClose) {
      picked.push({ rgb, count: bucket.count });
      if (picked.length >= maxColors) break;
    }
  }

  const pickedTotal = picked.reduce((s, p) => s + p.count, 0) || total;
  return picked.map((p) => ({
    hex: rgbToHex(p.rgb),
    rgb: p.rgb,
    share: p.count / pickedTotal,
  }));
}

export type BgRemoveMode = 'solid-global' | 'solid-flood' | 'signature' | 'chroma-green';

/**
 * Deterministic client-side background removal (solid color, edge flood-fill, signature lift, or green-screen chroma-key).
 */
export function removeBackgroundPixels(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  opts: {
    mode: BgRemoveMode;
    targetRgb: Rgb;
    tolerance: number; // 0..150
    feather: number; // 0..60
    inkColor?: Rgb; // for signature mode
  }
): void {
  const tol = opts.tolerance;
  const feath = Math.max(1, opts.feather);

  if (opts.mode === 'signature') {
    const ink = opts.inkColor ?? { r: 15, g: 23, b: 42 };
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      // Bright paper -> alpha 0; dark ink -> alpha 255
      const cutoff = 255 - tol;
      if (lum >= cutoff) {
        data[i + 3] = 0;
      } else {
        const alpha = Math.min(255, Math.round(((cutoff - lum) / Math.max(1, feath * 2.5)) * 255));
        data[i] = ink.r;
        data[i + 1] = ink.g;
        data[i + 2] = ink.b;
        data[i + 3] = alpha;
      }
    }
    return;
  }

  if (opts.mode === 'chroma-green') {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const greenDom = g - Math.max(r, b);
      const threshold = 90 - tol * 0.55;
      if (greenDom > threshold + feath) {
        data[i + 3] = 0;
      } else if (greenDom > threshold) {
        const ratio = 1 - (greenDom - threshold) / feath;
        data[i + 3] = Math.round(data[i + 3] * Math.max(0, Math.min(1, ratio)));
        // Green spill suppression
        data[i + 1] = Math.min(g, Math.round((r + b) / 2));
      }
    }
    return;
  }

  const dist = (idx: number) =>
    Math.hypot(
      data[idx] - opts.targetRgb.r,
      data[idx + 1] - opts.targetRgb.g,
      data[idx + 2] - opts.targetRgb.b
    );

  if (opts.mode === 'solid-global') {
    for (let i = 0; i < data.length; i += 4) {
      const d = dist(i);
      if (d <= tol) {
        data[i + 3] = 0;
      } else if (d < tol + feath) {
        data[i + 3] = Math.round(((d - tol) / feath) * data[i + 3]);
      }
    }
    return;
  }

  // solid-flood: BFS from all 4 image edges so interior white areas stay opaque
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    const pos = y * w + x;
    if (visited[pos]) return;
    const d = dist(pos * 4);
    if (d <= tol + feath) {
      visited[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    const idx = pos * 4;
    const d = dist(idx);
    if (d <= tol) {
      data[idx + 3] = 0;
      const x = pos % w;
      const y = (pos - x) / w;
      if (x > 0) enqueue(x - 1, y);
      if (x < w - 1) enqueue(x + 1, y);
      if (y > 0) enqueue(x, y - 1);
      if (y < h - 1) enqueue(x, y + 1);
    } else if (d < tol + feath) {
      data[idx + 3] = Math.round(((d - tol) / feath) * data[idx + 3]);
    }
  }
}

const ASCII_RAMP = ' .:-=+*#%@';
const BLOCK_RAMP = ' ░▒▓█';

export function rgbaToAscii(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  opts: { charset: 'ascii' | 'blocks'; invert?: boolean }
): string {
  const ramp = opts.charset === 'blocks' ? BLOCK_RAMP : ASCII_RAMP;
  const lines: string[] = [];
  for (let y = 0; y < h; y++) {
    let row = '';
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      let lum = (0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2]) / 255;
      if (opts.invert) lum = 1 - lum;
      const idx = Math.min(ramp.length - 1, Math.max(0, Math.round(lum * (ramp.length - 1))));
      row += ramp[idx];
    }
    lines.push(row);
  }
  return lines.join('\n');
}
