export type ImageOutputFormat = 'image/png' | 'image/jpeg' | 'image/webp' | 'image/avif';

export const IMAGE_FORMAT_META: Record<
  ImageOutputFormat,
  { label: string; ext: string; supportsQuality: boolean; supportsAlpha: boolean }
> = {
  'image/png': { label: 'PNG', ext: 'png', supportsQuality: false, supportsAlpha: true },
  'image/jpeg': { label: 'JPEG', ext: 'jpg', supportsQuality: true, supportsAlpha: false },
  'image/webp': { label: 'WebP', ext: 'webp', supportsQuality: true, supportsAlpha: true },
  'image/avif': { label: 'AVIF', ext: 'avif', supportsQuality: true, supportsAlpha: true },
};

export async function loadImageElement(file: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Could not decode image in this browser.'));
      img.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function convertImageBlob(
  file: Blob,
  opts: {
    format: ImageOutputFormat;
    quality?: number; // 0.05 - 1
    width?: number;
    height?: number;
    background?: string; // used when flattening transparency onto JPEG
  }
): Promise<{ blob: Blob; width: number; height: number }> {
  const img = await loadImageElement(file);
  const width = Math.max(1, Math.round(opts.width ?? img.naturalWidth));
  const height = Math.max(1, Math.round(opts.height ?? img.naturalHeight));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  if (!IMAGE_FORMAT_META[opts.format].supportsAlpha) {
    ctx.fillStyle = opts.background ?? '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error(`Browser could not encode ${opts.format}.`))),
      opts.format,
      IMAGE_FORMAT_META[opts.format].supportsQuality ? (opts.quality ?? 0.85) : undefined
    );
  });

  return { blob, width, height };
}

export interface ExifEntry {
  group: 'File' | 'IFD0' | 'Exif' | 'GPS' | 'PNG';
  tag: string;
  value: string;
}

const IFD0_TAGS: Record<number, string> = {
  0x010f: 'Camera Make',
  0x0110: 'Camera Model',
  0x0112: 'Orientation',
  0x011a: 'X Resolution',
  0x011b: 'Y Resolution',
  0x0131: 'Software',
  0x0132: 'Modify Date',
  0x013b: 'Artist',
  0x8298: 'Copyright',
  0x8769: 'ExifIFDPointer',
  0x8825: 'GPSInfoIFDPointer',
};

const EXIF_TAGS: Record<number, string> = {
  0x829a: 'Exposure Time',
  0x829d: 'F-Number',
  0x8827: 'ISO Speed',
  0x9003: 'Date Taken',
  0x9004: 'Create Date',
  0x920a: 'Focal Length',
  0xa002: 'Pixel Width',
  0xa003: 'Pixel Height',
  0xa433: 'Lens Make',
  0xa434: 'Lens Model',
};

function readString(view: DataView, offset: number, length: number): string {
  let out = '';
  const end = Math.min(view.byteLength, offset + length);
  for (let i = offset; i < end; i++) {
    const ch = view.getUint8(i);
    if (ch === 0) break;
    out += String.fromCharCode(ch);
  }
  return out.trim();
}

function readRational(view: DataView, offset: number, little: boolean, signed = false): number {
  if (offset + 8 > view.byteLength) return NaN;
  const num = signed ? view.getInt32(offset, little) : view.getUint32(offset, little);
  const den = signed ? view.getInt32(offset + 4, little) : view.getUint32(offset + 4, little);
  return den === 0 ? 0 : num / den;
}

function parseIfd(
  view: DataView,
  tiffStart: number,
  ifdOffset: number,
  little: boolean,
  tagMap: Record<number, string>,
  group: ExifEntry['group']
): { entries: ExifEntry[]; pointers: Record<number, number> } {
  const entries: ExifEntry[] = [];
  const pointers: Record<number, number> = {};
  const base = tiffStart + ifdOffset;
  if (base + 2 > view.byteLength) return { entries, pointers };

  const count = view.getUint16(base, little);
  for (let i = 0; i < count; i++) {
    const entryOffset = base + 2 + i * 12;
    if (entryOffset + 12 > view.byteLength) break;
    const tag = view.getUint16(entryOffset, little);
    const type = view.getUint16(entryOffset + 2, little);
    const numValues = view.getUint32(entryOffset + 4, little);
    const valueField = entryOffset + 8;

    if (tag === 0x8769 || tag === 0x8825) {
      pointers[tag] = view.getUint32(valueField, little);
      continue;
    }

    const name = tagMap[tag];
    if (!name) continue;

    let valueStr = '';
    if (type === 2) {
      // ASCII
      const dataOff = numValues <= 4 ? valueField : tiffStart + view.getUint32(valueField, little);
      valueStr = readString(view, dataOff, numValues);
    } else if (type === 3) {
      // SHORT
      valueStr = String(view.getUint16(valueField, little));
    } else if (type === 4) {
      // LONG
      valueStr = String(view.getUint32(valueField, little));
    } else if (type === 5 || type === 10) {
      // RATIONAL / SRATIONAL
      const dataOff = tiffStart + view.getUint32(valueField, little);
      const val = readRational(view, dataOff, little, type === 10);
      if (tag === 0x829a && val > 0 && val < 1) {
        valueStr = `1/${Math.round(1 / val)} s`;
      } else if (tag === 0x829d) {
        valueStr = `f/${val.toFixed(1)}`;
      } else if (tag === 0x920a) {
        valueStr = `${val.toFixed(1)} mm`;
      } else {
        valueStr = Number.isFinite(val) ? String(Number(val.toFixed(4))) : '';
      }
    }

    if (valueStr) entries.push({ group, tag: name, value: valueStr });
  }
  return { entries, pointers };
}

function parseGpsIfd(
  view: DataView,
  tiffStart: number,
  ifdOffset: number,
  little: boolean
): ExifEntry[] {
  const base = tiffStart + ifdOffset;
  if (base + 2 > view.byteLength) return [];
  const count = view.getUint16(base, little);
  let latRef = 'N';
  let lonRef = 'E';
  let lat: number | null = null;
  let lon: number | null = null;
  let alt: number | null = null;

  for (let i = 0; i < count; i++) {
    const off = base + 2 + i * 12;
    if (off + 12 > view.byteLength) break;
    const tag = view.getUint16(off, little);
    const type = view.getUint16(off + 2, little);
    const valOff = off + 8;

    if (tag === 1 && type === 2) latRef = readString(view, valOff, 2) || 'N';
    if (tag === 3 && type === 2) lonRef = readString(view, valOff, 2) || 'E';
    if ((tag === 2 || tag === 4) && type === 5) {
      const ptr = tiffStart + view.getUint32(valOff, little);
      const d = readRational(view, ptr, little);
      const m = readRational(view, ptr + 8, little);
      const s = readRational(view, ptr + 16, little);
      const dec = d + m / 60 + s / 3600;
      if (Number.isFinite(dec)) {
        if (tag === 2) lat = dec;
        else lon = dec;
      }
    }
    if (tag === 6 && type === 5) {
      const ptr = tiffStart + view.getUint32(valOff, little);
      const a = readRational(view, ptr, little);
      if (Number.isFinite(a)) alt = a;
    }
  }

  const out: ExifEntry[] = [];
  if (lat !== null && lon !== null) {
    const signedLat = latRef === 'S' ? -lat : lat;
    const signedLon = lonRef === 'W' ? -lon : lon;
    out.push({ group: 'GPS', tag: 'Latitude', value: `${signedLat.toFixed(6)}° (${latRef})` });
    out.push({ group: 'GPS', tag: 'Longitude', value: `${signedLon.toFixed(6)}° (${lonRef})` });
  }
  if (alt !== null) {
    out.push({ group: 'GPS', tag: 'Altitude', value: `${alt.toFixed(1)} m` });
  }
  return out;
}

/**
 * Pure TypeScript metadata extractor for JPEG (EXIF/GPS/COM) and PNG (tEXt/iTXt/eXIf).
 */
export function extractImageMetadata(bytes: Uint8Array): ExifEntry[] {
  const entries: ExifEntry[] = [];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // JPEG
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 4 <= bytes.length) {
      if (bytes[offset] !== 0xff) break;
      const marker = bytes[offset + 1];
      if (marker === 0xda || marker === 0xd9) break; // SOS or EOI
      const segLen = view.getUint16(offset + 2, false);
      if (segLen < 2 || offset + 2 + segLen > bytes.length) break;

      if (marker === 0xe1 && readString(view, offset + 4, 6) === 'Exif') {
        const tiffStart = offset + 10;
        if (tiffStart + 8 <= bytes.length) {
          const endian = readString(view, tiffStart, 2);
          const little = endian === 'II';
          const firstIfd = view.getUint32(tiffStart + 4, little);
          const ifd0 = parseIfd(view, tiffStart, firstIfd, little, IFD0_TAGS, 'IFD0');
          entries.push(...ifd0.entries);
          if (ifd0.pointers[0x8769]) {
            const exif = parseIfd(view, tiffStart, ifd0.pointers[0x8769], little, EXIF_TAGS, 'Exif');
            entries.push(...exif.entries);
          }
          if (ifd0.pointers[0x8825]) {
            entries.push(...parseGpsIfd(view, tiffStart, ifd0.pointers[0x8825], little));
          }
        }
      } else if (marker === 0xfe) {
        const comment = readString(view, offset + 4, segLen - 2);
        if (comment) entries.push({ group: 'IFD0', tag: 'JPEG Comment', value: comment });
      }
      offset += 2 + segLen;
    }
    return entries;
  }

  // PNG
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    let offset = 8;
    while (offset + 12 <= bytes.length) {
      const length = view.getUint32(offset, false);
      const type = readString(view, offset + 4, 4);
      const dataStart = offset + 8;
      if (dataStart + length + 4 > bytes.length) break;

      if (type === 'tEXt' || type === 'iTXt') {
        const raw = bytes.subarray(dataStart, dataStart + length);
        const nullIdx = raw.indexOf(0);
        if (nullIdx > 0) {
          const key = new TextDecoder('latin1').decode(raw.subarray(0, nullIdx));
          const valBytes = raw.subarray(nullIdx + 1);
          const val = new TextDecoder('utf-8', { fatal: false })
            .decode(valBytes)
            .replace(/\0+/g, ' ')
            .trim()
            .slice(0, 300);
          entries.push({ group: 'PNG', tag: key, value: val });
        }
      } else if (type === 'eXIf') {
        const endian = readString(view, dataStart, 2);
        const little = endian === 'II';
        if (dataStart + 8 <= bytes.length) {
          const firstIfd = view.getUint32(dataStart + 4, little);
          const ifd0 = parseIfd(view, dataStart, firstIfd, little, IFD0_TAGS, 'IFD0');
          entries.push(...ifd0.entries);
          if (ifd0.pointers[0x8825]) {
            entries.push(...parseGpsIfd(view, dataStart, ifd0.pointers[0x8825], little));
          }
        }
      }
      offset += 12 + length;
      if (type === 'IEND') break;
    }
  }

  return entries;
}

/**
 * Losslessly strips EXIF/XMP/IPTC/Comments from JPEG and tEXt/iTXt/zTXt/eXIf/tIME chunks from PNG
 * without re-encoding image pixels. Falls back to canvas re-encode for other formats.
 */
export function stripMetadataLossless(bytes: Uint8Array): { bytes: Uint8Array; removedSegments: number } | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // JPEG lossless segment stripping
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    const outParts: Uint8Array[] = [bytes.subarray(0, 2)];
    let offset = 2;
    let removed = 0;

    while (offset + 2 <= bytes.length) {
      if (bytes[offset] !== 0xff) {
        outParts.push(bytes.subarray(offset));
        break;
      }
      const marker = bytes[offset + 1];
      if (marker === 0xda) {
        // Start of Scan: copy rest of file verbatim
        outParts.push(bytes.subarray(offset));
        break;
      }
      if (marker === 0xd9) {
        outParts.push(bytes.subarray(offset, offset + 2));
        break;
      }
      if (offset + 4 > bytes.length) break;
      const segLen = view.getUint16(offset + 2, false);
      const totalLen = 2 + segLen;
      if (segLen < 2 || offset + totalLen > bytes.length) break;

      // Strip APP1 (EXIF/XMP), APP2 (ICC/FPXR optional—keep ICC, strip others? strip APP1/APP13/APP14/COM)
      const isMetadata =
        marker === 0xe1 || // APP1 EXIF / XMP
        marker === 0xed || // APP13 IPTC / Photoshop
        marker === 0xfe; // COM comment
      if (isMetadata) {
        removed++;
      } else {
        outParts.push(bytes.subarray(offset, offset + totalLen));
      }
      offset += totalLen;
    }

    const totalSize = outParts.reduce((sum, p) => sum + p.length, 0);
    const merged = new Uint8Array(totalSize);
    let cursor = 0;
    for (const part of outParts) {
      merged.set(part, cursor);
      cursor += part.length;
    }
    return { bytes: merged, removedSegments: removed };
  }

  // PNG lossless chunk stripping
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    const stripChunks = new Set(['tEXt', 'iTXt', 'zTXt', 'eXIf', 'tIME']);
    const outParts: Uint8Array[] = [bytes.subarray(0, 8)];
    let offset = 8;
    let removed = 0;

    while (offset + 12 <= bytes.length) {
      const length = view.getUint32(offset, false);
      const type = readString(view, offset + 4, 4);
      const totalLen = 12 + length;
      if (offset + totalLen > bytes.length) break;

      if (stripChunks.has(type)) {
        removed++;
      } else {
        outParts.push(bytes.subarray(offset, offset + totalLen));
      }
      offset += totalLen;
      if (type === 'IEND') break;
    }

    const totalSize = outParts.reduce((sum, p) => sum + p.length, 0);
    const merged = new Uint8Array(totalSize);
    let cursor = 0;
    for (const part of outParts) {
      merged.set(part, cursor);
      cursor += part.length;
    }
    return { bytes: merged, removedSegments: removed };
  }

  return null;
}
