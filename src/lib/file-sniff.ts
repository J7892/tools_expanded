import type { FileKind } from '@/registry/types';

export interface SniffResult {
  kind: FileKind;
  mime: string;
  format: string;
  source: 'magic-bytes' | 'content' | 'extension' | 'unknown';
}

function startsWithBytes(buf: Uint8Array, sig: number[], offset = 0): boolean {
  if (buf.length < offset + sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (buf[offset + i] !== sig[i]) return false;
  }
  return true;
}

function asciiAt(buf: Uint8Array, start: number, len: number): string {
  const end = Math.min(buf.length, start + len);
  let out = '';
  for (let i = start; i < end; i++) {
    out += String.fromCharCode(buf[i]);
  }
  return out;
}

export function sniffBytes(buf: Uint8Array, filename = ''): SniffResult {
  // PNG
  if (startsWithBytes(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { kind: 'image', mime: 'image/png', format: 'PNG', source: 'magic-bytes' };
  }
  // JPEG
  if (startsWithBytes(buf, [0xff, 0xd8, 0xff])) {
    return { kind: 'image', mime: 'image/jpeg', format: 'JPEG', source: 'magic-bytes' };
  }
  // GIF
  const g = asciiAt(buf, 0, 6);
  if (g === 'GIF87a' || g === 'GIF89a') {
    return { kind: 'image', mime: 'image/gif', format: 'GIF', source: 'magic-bytes' };
  }
  // WebP
  if (asciiAt(buf, 0, 4) === 'RIFF' && asciiAt(buf, 8, 4) === 'WEBP') {
    return { kind: 'image', mime: 'image/webp', format: 'WebP', source: 'magic-bytes' };
  }
  // BMP
  if (startsWithBytes(buf, [0x42, 0x4d])) {
    return { kind: 'image', mime: 'image/bmp', format: 'BMP', source: 'magic-bytes' };
  }
  // ICO
  if (startsWithBytes(buf, [0x00, 0x00, 0x01, 0x00])) {
    return { kind: 'image', mime: 'image/x-icon', format: 'ICO', source: 'magic-bytes' };
  }
  // ISO BMFF (AVIF / HEIC / MP4 / MOV)
  if (asciiAt(buf, 4, 4) === 'ftyp') {
    const brand = asciiAt(buf, 8, 4);
    if (brand === 'avif' || brand === 'avis') {
      return { kind: 'image', mime: 'image/avif', format: 'AVIF', source: 'magic-bytes' };
    }
    if (brand === 'heic' || brand === 'heix' || brand === 'mif1') {
      return { kind: 'image', mime: 'image/heic', format: 'HEIC', source: 'magic-bytes' };
    }
    if (brand === 'M4A ') {
      return { kind: 'audio', mime: 'audio/mp4', format: 'M4A', source: 'magic-bytes' };
    }
    return { kind: 'video', mime: 'video/mp4', format: 'MP4/MOV', source: 'magic-bytes' };
  }
  // PDF
  if (asciiAt(buf, 0, 5) === '%PDF-') {
    return { kind: 'pdf', mime: 'application/pdf', format: 'PDF', source: 'magic-bytes' };
  }
  // ZIP (and Office/EPUB containers)
  if (
    startsWithBytes(buf, [0x50, 0x4b, 0x03, 0x04]) ||
    startsWithBytes(buf, [0x50, 0x4b, 0x05, 0x06])
  ) {
    return { kind: 'archive', mime: 'application/zip', format: 'ZIP', source: 'magic-bytes' };
  }
  // GZIP
  if (startsWithBytes(buf, [0x1f, 0x8b])) {
    return { kind: 'archive', mime: 'application/gzip', format: 'GZIP', source: 'magic-bytes' };
  }
  // WAV
  if (asciiAt(buf, 0, 4) === 'RIFF' && asciiAt(buf, 8, 4) === 'WAVE') {
    return { kind: 'audio', mime: 'audio/wav', format: 'WAV', source: 'magic-bytes' };
  }
  // MP3 (ID3 or MPEG frame sync)
  if (asciiAt(buf, 0, 3) === 'ID3' || (buf.length >= 2 && buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) {
    return { kind: 'audio', mime: 'audio/mpeg', format: 'MP3', source: 'magic-bytes' };
  }
  // FLAC
  if (asciiAt(buf, 0, 4) === 'fLaC') {
    return { kind: 'audio', mime: 'audio/flac', format: 'FLAC', source: 'magic-bytes' };
  }
  // OGG
  if (asciiAt(buf, 0, 4) === 'OggS') {
    return { kind: 'audio', mime: 'audio/ogg', format: 'OGG', source: 'magic-bytes' };
  }
  // WebM / MKV
  if (startsWithBytes(buf, [0x1a, 0x45, 0xdf, 0xa3])) {
    return { kind: 'video', mime: 'video/webm', format: 'WebM/MKV', source: 'magic-bytes' };
  }
  // Fonts: WOFF2 / WOFF / OTF / TTF
  if (asciiAt(buf, 0, 4) === 'wOF2') {
    return { kind: 'font', mime: 'font/woff2', format: 'WOFF2', source: 'magic-bytes' };
  }
  if (asciiAt(buf, 0, 4) === 'wOFF') {
    return { kind: 'font', mime: 'font/woff', format: 'WOFF', source: 'magic-bytes' };
  }
  if (asciiAt(buf, 0, 4) === 'OTTO') {
    return { kind: 'font', mime: 'font/otf', format: 'OTF', source: 'magic-bytes' };
  }
  if (startsWithBytes(buf, [0x00, 0x01, 0x00, 0x00])) {
    return { kind: 'font', mime: 'font/ttf', format: 'TTF', source: 'magic-bytes' };
  }

  // Extension + text content sniffing
  const ext = filename.toLowerCase().split('.').pop() ?? '';
  const sampleText = new TextDecoder('utf-8', { fatal: false })
    .decode(buf.subarray(0, Math.min(buf.length, 2048)))
    .trimStart();

  if (ext === 'svg' || sampleText.startsWith('<svg') || (sampleText.startsWith('<?xml') && sampleText.includes('<svg'))) {
    return { kind: 'svg', mime: 'image/svg+xml', format: 'SVG', source: ext === 'svg' ? 'extension' : 'content' };
  }
  if (ext === 'json' || ((sampleText.startsWith('{') || sampleText.startsWith('[')) && ext === '')) {
    return { kind: 'json', mime: 'application/json', format: 'JSON', source: ext === 'json' ? 'extension' : 'content' };
  }
  if (ext === 'csv' || ext === 'tsv') {
    return {
      kind: 'csv',
      mime: ext === 'tsv' ? 'text/tab-separated-values' : 'text/csv',
      format: ext.toUpperCase(),
      source: 'extension',
    };
  }
  if (ext === 'md' || ext === 'markdown') {
    return { kind: 'markdown', mime: 'text/markdown', format: 'Markdown', source: 'extension' };
  }
  if (['txt', 'log', 'xml', 'yaml', 'yml', 'html', 'css', 'js', 'ts', 'py', 'sql'].includes(ext)) {
    return { kind: 'text', mime: 'text/plain', format: ext.toUpperCase(), source: 'extension' };
  }

  // Check if looks like plain printable UTF-8 text
  let nonText = 0;
  const checkLen = Math.min(buf.length, 512);
  for (let i = 0; i < checkLen; i++) {
    const b = buf[i];
    if (b === 0 || (b < 0x09 && b !== 0) || (b > 0x0d && b < 0x20)) nonText++;
  }
  if (checkLen > 0 && nonText / checkLen < 0.02) {
    return { kind: 'text', mime: 'text/plain', format: 'Text', source: 'content' };
  }

  return { kind: 'any', mime: 'application/octet-stream', format: 'Binary', source: 'unknown' };
}

export async function sniffFile(file: File): Promise<SniffResult> {
  const slice = file.slice(0, 4096);
  const buf = new Uint8Array(await slice.arrayBuffer());
  return sniffBytes(buf, file.name);
}
