import type { Rgb } from './color';

/**
 * Simplified APCA (Accessible Perceptual Contrast Algorithm) Lc estimate (-108 to +106).
 */
export function apcaContrast(textRgb: Rgb, bgRgb: Rgb): number {
  const toY = ({ r, g, b }: Rgb) => {
    const lin = (c: number) => Math.pow(c / 255, 2.4);
    const y = 0.2126729 * lin(r) + 0.7151522 * lin(g) + 0.072175 * lin(b);
    return y > 0.022 ? y : y + Math.pow(0.022 - y, 1.414);
  };
  const yTxt = toY(textRgb);
  const yBg = toY(bgRgb);
  if (Math.abs(yBg - yTxt) < 0.0005) return 0;
  if (yBg > yTxt) {
    const sapc = (Math.pow(yBg, 0.56) - Math.pow(yTxt, 0.57)) * 1.14;
    return sapc < 0.1 ? 0 : (sapc - 0.027) * 100;
  } else {
    const sapc = (Math.pow(yBg, 0.65) - Math.pow(yTxt, 0.62)) * 1.14;
    return sapc > -0.1 ? 0 : (sapc + 0.027) * 100;
  }
}

export type CvdType = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

const CVD_MATRICES: Record<CvdType, number[]> = {
  protanopia: [
    0.567, 0.433, 0,
    0.558, 0.442, 0,
    0, 0.242, 0.758,
  ],
  deuteranopia: [
    0.625, 0.375, 0,
    0.7, 0.3, 0,
    0, 0.3, 0.7,
  ],
  tritanopia: [
    0.95, 0.05, 0,
    0, 0.433, 0.567,
    0, 0.475, 0.525,
  ],
  achromatopsia: [
    0.299, 0.587, 0.114,
    0.299, 0.587, 0.114,
    0.299, 0.587, 0.114,
  ],
};

export function simulateCvdRgb(rgb: Rgb, type: CvdType): Rgb {
  const m = CVD_MATRICES[type];
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return {
    r: clamp(rgb.r * m[0] + rgb.g * m[1] + rgb.b * m[2]),
    g: clamp(rgb.r * m[3] + rgb.g * m[4] + rgb.b * m[5]),
    b: clamp(rgb.r * m[6] + rgb.g * m[7] + rgb.b * m[8]),
  };
}

export function applyCvdToRgba(data: Uint8ClampedArray, type: CvdType): void {
  const m = CVD_MATRICES[type];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    data[i] = Math.min(255, Math.max(0, r * m[0] + g * m[1] + b * m[2]));
    data[i + 1] = Math.min(255, Math.max(0, r * m[3] + g * m[4] + b * m[5]));
    data[i + 2] = Math.min(255, Math.max(0, r * m[6] + g * m[7] + b * m[8]));
  }
}

export function optimizeSvg(svg: string): string {
  return svg
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/\s+(?:xmlns:xlink|xml:space|data-name)="[^"]*"/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/>\s+</g, '><')
    .replace(/(\d+\.\d{2})\d+/g, '$1')
    .trim();
}

export function svgToReactJsx(svg: string, componentName = 'Icon'): string {
  const cleaned = optimizeSvg(svg)
    .replace(/\bclass=/g, 'className=')
    .replace(/\bstroke-width=/g, 'strokeWidth=')
    .replace(/\bstroke-linecap=/g, 'strokeLinecap=')
    .replace(/\bstroke-linejoin=/g, 'strokeLinejoin=')
    .replace(/\bfill-rule=/g, 'fillRule=')
    .replace(/\bclip-rule=/g, 'clipRule=')
    .replace(/\bfill-opacity=/g, 'fillOpacity=')
    .replace(/\bstroke-opacity=/g, 'strokeOpacity=')
    .replace(/\bstop-color=/g, 'stopColor=')
    .replace(/\bstop-opacity=/g, 'stopOpacity=')
    .replace(/<svg\b/, '<svg {...props}');
  return `import type { SVGProps } from 'react';\n\nexport function ${componentName}(props: SVGProps<SVGSVGElement>) {\n  return (\n    ${cleaned}\n  );\n}\n`;
}

export function computeFluidClamp(opts: {
  minPx: number;
  maxPx: number;
  minVw: number;
  maxVw: number;
  rootPx?: number;
}): { css: string; slopeVw: number; interceptRem: number } {
  const root = opts.rootPx ?? 16;
  const minRem = opts.minPx / root;
  const maxRem = opts.maxPx / root;
  const spanVw = Math.max(1, opts.maxVw - opts.minVw);
  const slope = (opts.maxPx - opts.minPx) / spanVw;
  const slopeVw = slope * 100;
  const interceptRem = (opts.minPx - slope * opts.minVw) / root;
  const r = (n: number) => Number(n.toFixed(4));
  const sign = interceptRem >= 0 ? '+' : '-';
  const preferred = `${r(Math.abs(interceptRem))}rem ${sign === '+' ? '+' : '-'} ${r(slopeVw)}vw`;
  const prefStr =
    interceptRem >= 0
      ? `${r(interceptRem)}rem + ${r(slopeVw)}vw`
      : `${r(slopeVw)}vw - ${r(Math.abs(interceptRem))}rem`;
  void preferred;
  return {
    css: `clamp(${r(minRem)}rem, ${prefStr}, ${r(maxRem)}rem)`,
    slopeVw: r(slopeVw),
    interceptRem: r(interceptRem),
  };
}

/**
 * Parses basic OpenType/TrueType `name` table strings directly from TTF/OTF bytes.
 */
export function parseOpenTypeNames(bytes: Uint8Array): Record<string, string> {
  const out: Record<string, string> = {};
  if (bytes.length < 12) return out;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  const isSfnt =
    tag === 'OTTO' ||
    (bytes[0] === 0 && bytes[1] === 1 && bytes[2] === 0 && bytes[3] === 0);
  if (!isSfnt) return out;

  const numTables = view.getUint16(4, false);
  let nameOffset = 0;
  for (let i = 0; i < numTables; i++) {
    const off = 12 + i * 16;
    if (off + 16 > bytes.length) break;
    const t = String.fromCharCode(bytes[off], bytes[off + 1], bytes[off + 2], bytes[off + 3]);
    if (t === 'name') {
      nameOffset = view.getUint32(off + 8, false);
      break;
    }
  }
  if (!nameOffset || nameOffset + 6 > bytes.length) return out;

  const count = view.getUint16(nameOffset + 2, false);
  const stringStorage = nameOffset + view.getUint16(nameOffset + 4, false);
  const LABELS: Record<number, string> = {
    0: 'Copyright',
    1: 'Font Family',
    2: 'Subfamily',
    4: 'Full Name',
    5: 'Version',
    6: 'PostScript Name',
    9: 'Designer',
    13: 'License',
  };

  for (let i = 0; i < count; i++) {
    const recOff = nameOffset + 6 + i * 12;
    if (recOff + 12 > bytes.length) break;
    const platformId = view.getUint16(recOff, false);
    const nameId = view.getUint16(recOff + 6, false);
    const length = view.getUint16(recOff + 8, false);
    const strOff = stringStorage + view.getUint16(recOff + 10, false);
    const label = LABELS[nameId];
    if (!label || strOff + length > bytes.length) continue;
    if (out[label] && platformId !== 3) continue;

    if (platformId === 3 || platformId === 0) {
      let s = '';
      for (let j = 0; j + 1 < length; j += 2) {
        s += String.fromCharCode(view.getUint16(strOff + j, false));
      }
      if (s.trim()) out[label] = s.trim();
    } else if (platformId === 1) {
      const s = new TextDecoder('latin1').decode(bytes.subarray(strOff, strOff + length)).trim();
      if (s) out[label] = s;
    }
  }
  return out;
}
