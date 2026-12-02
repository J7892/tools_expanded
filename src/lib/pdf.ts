import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument, degrees } from 'pdf-lib';

// Point PDF.js exclusively at our locally bundled worker asset (zero CDN/network fetches).
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

export interface PdfRenderOptions {
  scale?: number;
  format?: 'image/png' | 'image/jpeg' | 'image/webp';
  quality?: number;
}

export async function loadPdfJsDocument(data: Uint8Array): Promise<pdfjsLib.PDFDocumentProxy> {
  // Pass a copy because PDF.js transfers the underlying ArrayBuffer to its worker.
  const copy = new Uint8Array(data);
  const task = pdfjsLib.getDocument({
    data: copy,
    useSystemFonts: true,
    isEvalSupported: false,
  });
  return task.promise;
}

export async function renderPdfPageToCanvas(
  doc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  scale = 1.5
): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvas;
}

export async function renderPdfPageToBlob(
  doc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  opts: PdfRenderOptions = {}
): Promise<Blob> {
  const canvas = await renderPdfPageToCanvas(doc, pageNumber, opts.scale ?? 2);
  const format = opts.format ?? 'image/png';
  const quality = opts.quality ?? 0.92;
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to export PDF page image.'))),
      format,
      format === 'image/png' ? undefined : quality
    );
  });
}

export async function mergePdfBytes(sources: Uint8Array[]): Promise<Uint8Array> {
  const merged = await PDFDocument.create();
  for (const srcBytes of sources) {
    const doc = await PDFDocument.load(srcBytes, { ignoreEncryption: false });
    const indices = doc.getPageIndices();
    const copied = await merged.copyPages(doc, indices);
    for (const page of copied) merged.addPage(page);
  }
  return merged.save();
}

/**
 * Parses human-friendly page ranges like "1-3, 5, 7-9" into 0-based page indices.
 */
export function parsePageRanges(spec: string, totalPages: number): number[] {
  const result: number[] = [];
  const parts = spec
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [aStr, bStr] = part.split('-').map((s) => s.trim());
      const start = Math.max(1, parseInt(aStr, 10));
      const end = Math.min(totalPages, parseInt(bStr, 10));
      if (!Number.isNaN(start) && !Number.isNaN(end) && start <= end) {
        for (let p = start; p <= end; p++) result.push(p - 1);
      }
    } else {
      const p = parseInt(part, 10);
      if (!Number.isNaN(p) && p >= 1 && p <= totalPages) {
        result.push(p - 1);
      }
    }
  }
  return result;
}

export interface StudioPageSpec {
  sourceIndex: number; // -1 for blank page
  rotation: number; // 0, 90, 180, 270
}

export async function buildStudioPdf(
  sourceBytes: Uint8Array,
  pages: StudioPageSpec[]
): Promise<Uint8Array> {
  const src = await PDFDocument.load(sourceBytes);
  const out = await PDFDocument.create();
  const defaultSize: [number, number] =
    src.getPageCount() > 0
      ? [src.getPage(0).getWidth(), src.getPage(0).getHeight()]
      : [595.28, 841.89];

  for (const spec of pages) {
    if (spec.sourceIndex === -1) {
      out.addPage(defaultSize);
    } else {
      const [copied] = await out.copyPages(src, [spec.sourceIndex]);
      if (spec.rotation % 360 !== 0) {
        const cur = copied.getRotation().angle;
        copied.setRotation(degrees((cur + spec.rotation) % 360));
      }
      out.addPage(copied);
    }
  }
  return out.save();
}

export async function imagesToPdfBytes(
  items: Array<{ bytes: Uint8Array; mime: string }>,
  opts: { pageSize: 'fit' | 'a4' | 'letter'; marginPt: number }
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();

  for (const item of items) {
    const embedded =
      item.mime === 'image/jpeg'
        ? await doc.embedJpg(item.bytes)
        : await doc.embedPng(item.bytes);

    const imgW = embedded.width;
    const imgH = embedded.height;

    if (opts.pageSize === 'fit') {
      const page = doc.addPage([imgW + opts.marginPt * 2, imgH + opts.marginPt * 2]);
      page.drawImage(embedded, {
        x: opts.marginPt,
        y: opts.marginPt,
        width: imgW,
        height: imgH,
      });
    } else {
      const [pw, ph] = opts.pageSize === 'a4' ? [595.28, 841.89] : [612, 792];
      const landscape = imgW > imgH;
      const pageW = landscape ? ph : pw;
      const pageH = landscape ? pw : ph;
      const page = doc.addPage([pageW, pageH]);
      const availW = Math.max(10, pageW - opts.marginPt * 2);
      const availH = Math.max(10, pageH - opts.marginPt * 2);
      const scale = Math.min(availW / imgW, availH / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      page.drawImage(embedded, {
        x: (pageW - drawW) / 2,
        y: (pageH - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }

  return doc.save();
}
