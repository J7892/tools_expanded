import { useEffect, useState } from 'react';
import { Archive, Download } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import type { ToolProps } from '@/registry/types';
import { loadPdfJsDocument } from '@/lib/pdf';
import { downloadBlob, downloadZip, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

interface ExtractedImg {
  name: string;
  width: number;
  height: number;
  blob: Blob;
  url: string;
}

export default function PdfImagesTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [images, setImages] = useState<ExtractedImg[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    return () => {
      for (const img of images) URL.revokeObjectURL(img.url);
    };
  }, [images]);

  const scanPdf = async (f: File) => {
    setFile(f);
    setBusy(true);
    for (const img of images) URL.revokeObjectURL(img.url);
    setImages([]);

    try {
      const doc = await loadPdfJsDocument(new Uint8Array(await f.arrayBuffer()));
      const found: ExtractedImg[] = [];
      const seen = new Set<string>();

      for (let p = 1; p <= doc.numPages; p++) {
        setStatus(`Scanning page ${p} / ${doc.numPages}…`);
        const page = await doc.getPage(p);
        // Trigger rendering onto a tiny scratch canvas so PDF.js decodes all image XObjects into page.objs
        const vp = page.getViewport({ scale: 0.25 });
        const scratch = document.createElement('canvas');
        scratch.width = Math.max(1, Math.floor(vp.width));
        scratch.height = Math.max(1, Math.floor(vp.height));
        await page.render({ canvasContext: scratch.getContext('2d')!, viewport: vp }).promise;

        const ops = await page.getOperatorList();
        for (let i = 0; i < ops.fnArray.length; i++) {
          if (ops.fnArray[i] !== pdfjsLib.OPS.paintImageXObject) continue;
          const objId = ops.argsArray[i]?.[0];
          if (typeof objId !== 'string' || seen.has(`${p}:${objId}`)) continue;
          seen.add(`${p}:${objId}`);

          let imgObj: unknown = null;
          try {
            imgObj = page.objs.get(objId);
          } catch {
            continue;
          }
          const rec = imgObj as { width?: number; height?: number; data?: Uint8ClampedArray; bitmap?: ImageBitmap } | null;
          if (!rec || !rec.width || !rec.height) continue;

          const c = document.createElement('canvas');
          c.width = rec.width;
          c.height = rec.height;
          const ctx = c.getContext('2d')!;
          if (rec.bitmap) {
            ctx.drawImage(rec.bitmap, 0, 0);
          } else if (rec.data) {
            const rgba = new Uint8ClampedArray(rec.width * rec.height * 4);
            if (rec.data.length === rec.width * rec.height * 4) {
              rgba.set(rec.data);
            } else if (rec.data.length === rec.width * rec.height * 3) {
              for (let s = 0, d = 0; s < rec.data.length; s += 3, d += 4) {
                rgba[d] = rec.data[s];
                rgba[d + 1] = rec.data[s + 1];
                rgba[d + 2] = rec.data[s + 2];
                rgba[d + 3] = 255;
              }
            } else {
              continue;
            }
            ctx.putImageData(new ImageData(rgba, rec.width, rec.height), 0, 0);
          } else {
            continue;
          }

          const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/png'));
          if (blob) {
            found.push({
              name: `page-${p}-img-${found.length + 1}.png`,
              width: rec.width,
              height: rec.height,
              blob,
              url: URL.createObjectURL(blob),
            });
          }
        }
      }
      await doc.destroy();
      setImages(found);
    } finally {
      setBusy(false);
      setStatus('');
    }
  };

  useEffect(() => {
    if (initialFiles?.[0]) void scanPdf(initialFiles[0]);
  }, []);

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => void scanPdf(f[0])}
        label="Drop a PDF to extract embedded images"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-3 p-3.5 text-xs">
        <span className="font-medium text-fg">{file.name}</span>
        <span className="font-mono text-muted">
          {busy ? status || 'Scanning…' : `${images.length} embedded image(s) extracted`}
        </span>
        <div className="ml-auto flex gap-2">
          {images.length > 0 && (
            <Button
              size="sm"
              variant="primary"
              onClick={() =>
                void downloadZip(
                  images.map((i) => ({ name: i.name, data: i.blob })),
                  replaceExt(file.name, 'embedded-images.zip')
                )
              }
            >
              <Archive className="size-3.5" />
              Download ZIP ({images.length})
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New PDF
          </Button>
        </div>
      </Card>

      {!busy && images.length === 0 && (
        <Card className="p-8 text-center text-sm text-muted">
          No standalone embedded raster images found in this PDF (pages may be vector-only).
        </Card>
      )}

      {images.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img) => (
            <Card key={img.name} className="p-3 space-y-2">
              <img src={img.url} alt={img.name} className="mx-auto max-h-48 rounded border border-border object-contain" />
              <div className="flex items-center justify-between text-xs">
                <span className="truncate font-mono text-muted">
                  {img.width}×{img.height} · {formatBytes(img.blob.size)}
                </span>
                <Button size="sm" onClick={() => downloadBlob(img.blob, img.name)}>
                  <Download className="size-3.5" />
                  PNG
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
