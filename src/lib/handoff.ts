import { zipSync } from 'fflate';

/**
 * Ephemeral in-memory file handoff between Universal Dropzone and a target tool.
 * Never persisted to IndexedDB or localStorage.
 */
const handoffMap = new Map<string, File[]>();

export function setFileHandoff(toolId: string, files: File[]): void {
  handoffMap.set(toolId, files);
}

export function takeFileHandoff(toolId: string): File[] | null {
  const files = handoffMap.get(toolId) ?? null;
  handoffMap.delete(toolId);
  return files;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let val = bytes / 1024;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val.toFixed(val >= 100 ? 0 : val >= 10 ? 1 : 2)} ${units[idx]}`;
}

export function bytesToBlob(bytes: Uint8Array, mime = 'application/octet-stream'): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: mime });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(content: string, filename: string, mime = 'text/plain;charset=utf-8'): void {
  downloadBlob(new Blob([content], { type: mime }), filename);
}

export async function downloadZip(
  entries: Array<{ name: string; data: Uint8Array | Blob }>,
  zipFilename: string
): Promise<void> {
  const record: Record<string, Uint8Array> = {};
  for (const entry of entries) {
    const bytes =
      entry.data instanceof Uint8Array
        ? entry.data
        : new Uint8Array(await entry.data.arrayBuffer());
    record[entry.name] = bytes;
  }
  const zipped = zipSync(record, { level: 6 });
  downloadBlob(bytesToBlob(zipped, 'application/zip'), zipFilename);
}

export function replaceExt(filename: string, newExt: string): string {
  const clean = newExt.replace(/^\./, '');
  const dot = filename.lastIndexOf('.');
  return dot > 0 ? `${filename.slice(0, dot)}.${clean}` : `${filename}.${clean}`;
}
