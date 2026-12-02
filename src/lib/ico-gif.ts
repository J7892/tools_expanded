/**
 * Zero-dependency binary encoders for multi-size ICO (PNG-in-ICO) and animated GIF89a (LZW).
 */

export function buildIcoFromPngs(
  images: Array<{ width: number; height: number; pngBytes: Uint8Array }>
): Uint8Array {
  const count = images.length;
  const headerSize = 6 + count * 16;
  const totalSize = headerSize + images.reduce((s, img) => s + img.pngBytes.length, 0);
  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer);

  // ICONDIR header
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type 1 = ICO
  view.setUint16(4, count, true);

  let dataOffset = headerSize;
  images.forEach((img, idx) => {
    const dirOff = 6 + idx * 16;
    out[dirOff] = img.width >= 256 ? 0 : img.width;
    out[dirOff + 1] = img.height >= 256 ? 0 : img.height;
    out[dirOff + 2] = 0; // palette
    out[dirOff + 3] = 0; // reserved
    view.setUint16(dirOff + 4, 1, true); // color planes
    view.setUint16(dirOff + 6, 32, true); // bits per pixel
    view.setUint32(dirOff + 8, img.pngBytes.length, true);
    view.setUint32(dirOff + 12, dataOffset, true);
    out.set(img.pngBytes, dataOffset);
    dataOffset += img.pngBytes.length;
  });

  return out;
}

// 256-color RGB 6x6x6 web-safe + 40-step grayscale uniform palette for fast deterministic GIF encoding
function buildUniformPalette(): Uint8Array {
  const pal = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        pal[idx++] = Math.round((r * 255) / 5);
        pal[idx++] = Math.round((g * 255) / 5);
        pal[idx++] = Math.round((b * 255) / 5);
      }
    }
  }
  for (let i = 0; i < 40; i++) {
    const v = Math.round((i * 255) / 39);
    pal[idx++] = v;
    pal[idx++] = v;
    pal[idx++] = v;
  }
  return pal;
}

function quantizeRgbaToIndices(rgba: Uint8ClampedArray): Uint8Array {
  const count = rgba.length / 4;
  const indices = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    const p = i * 4;
    const r = rgba[p];
    const g = rgba[p + 1];
    const b = rgba[p + 2];
    const ri = Math.round((r * 5) / 255);
    const gi = Math.round((g * 5) / 255);
    const bi = Math.round((b * 5) / 255);
    indices[i] = ri * 36 + gi * 6 + bi;
  }
  return indices;
}

function lzwEncode(indices: Uint8Array, minCodeSize = 8): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const bytes: number[] = [];

  let bitBuf = 0;
  let bitCount = 0;
  const emit = (code: number, size: number) => {
    bitBuf |= code << bitCount;
    bitCount += size;
    while (bitCount >= 8) {
      bytes.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCount -= 8;
    }
  };

  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  const table = new Map<number, number>();

  emit(clearCode, codeSize);

  let prefix = indices[0] ?? 0;
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const hit = table.get(key);
    if (hit !== undefined) {
      prefix = hit;
    } else {
      emit(prefix, codeSize);
      if (nextCode < 4096) {
        table.set(key, nextCode++);
        if (nextCode > 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
      } else {
        emit(clearCode, codeSize);
        table.clear();
        codeSize = minCodeSize + 1;
        nextCode = eoiCode + 1;
      }
      prefix = k;
    }
  }

  emit(prefix, codeSize);
  emit(eoiCode, codeSize);
  if (bitCount > 0) bytes.push(bitBuf & 0xff);

  // Pack into GIF sub-blocks (max 255 bytes each)
  const blocks: number[] = [minCodeSize];
  for (let i = 0; i < bytes.length; i += 255) {
    const len = Math.min(255, bytes.length - i);
    blocks.push(len);
    for (let j = 0; j < len; j++) blocks.push(bytes[i + j]);
  }
  blocks.push(0); // block terminator
  return new Uint8Array(blocks);
}

export interface GifFrameInput {
  rgba: Uint8ClampedArray;
  delayCs: number; // centiseconds (e.g., 10 = 100ms)
}

export function encodeAnimatedGif(
  width: number,
  height: number,
  frames: GifFrameInput[],
  loopCount = 0
): Uint8Array {
  const parts: Uint8Array[] = [];
  const push = (arr: number[] | Uint8Array) =>
    parts.push(arr instanceof Uint8Array ? arr : new Uint8Array(arr));

  // Header GIF89a
  push([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);

  // Logical Screen Descriptor
  push([
    width & 0xff,
    (width >> 8) & 0xff,
    height & 0xff,
    (height >> 8) & 0xff,
    0xf7, // global color table flag + 8-bit color (256 colors)
    0,
    0,
  ]);

  // Global Color Table (256 * 3)
  push(buildUniformPalette());

  // NETSCAPE2.0 looping extension
  push([
    0x21, 0xff, 0x0b,
    0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
    0x03, 0x01,
    loopCount & 0xff,
    (loopCount >> 8) & 0xff,
    0x00,
  ]);

  for (const frame of frames) {
    const delay = Math.max(2, Math.round(frame.delayCs));
    // Graphic Control Extension
    push([0x21, 0xf9, 0x04, 0x04, delay & 0xff, (delay >> 8) & 0xff, 0x00, 0x00]);
    // Image Descriptor
    push([
      0x2c,
      0, 0, 0, 0,
      width & 0xff,
      (width >> 8) & 0xff,
      height & 0xff,
      (height >> 8) & 0xff,
      0x00,
    ]);
    // LZW Image Data
    const indexed = quantizeRgbaToIndices(frame.rgba);
    push(lzwEncode(indexed, 8));
  }

  // Trailer
  push([0x3b]);

  const total = parts.reduce((s, p) => s + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}
