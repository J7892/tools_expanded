import { useEffect, useState } from 'react';
import { Archive, Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadPdfJsDocument, renderPdfPageToBlob } from '@/lib/pdf';
import { downloadBlob, downloadZip, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

type ImgFmt = 'image/png' | 'image/jpeg' | 'image/webp';

interface RenderedPage {
  pageNum: number;
  blob: Blob;
  url: string;
}

export default function PdfToImagesTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [format, setFormat] = useState<ImgFmt>((initialPreset?.format as ImgFmt) ?? 'image/png');
  const [scale, setScale] = useState(2);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      for (const p of pages) URL.revokeObjectURL(p.url);
    };
  }, [pages]);

  const ext = format === 'image/png' ? 'png' : format === 'image/jpeg' ? 'jpg' : 'webp';

  const renderAll = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    for (const p of pages) URL.revokeObjectURL(p.url);
    setPages([]);

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await loadPdfJsDocument(bytes);
      const rendered: RenderedPage[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        setProgress(`Rendering page ${i} / ${doc.numPages}…`);
        const blob = await renderPdfPageToBlob(doc, i, { scale, format, quality: 0.92 });
        rendered.push({ pageNum: i, blob, url: URL.createObjectURL(blob) });
      }
      await doc.destroy();
      setPages(rendered);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Render failed');
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => setFile(f[0])}
        label="Drop a PDF to render pages as PNG, JPEG, or WebP"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Format</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as ImgFmt)}
              className="h-9 rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/webp">WebP</option>
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Resolution Scale</span>
            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="h-9 rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              <option value={1}>1× (72 DPI — fast preview)</option>
              <option value={1.5}>1.5× (108 DPI)</option>
              <option value={2}>2× (144 DPI — crisp)</option>
              <option value={3}>3× (216 DPI — print)</option>
            </select>
          </label>

          <Button variant="primary" disabled={busy} onClick={() => void renderAll()}>
            {busy ? progress || 'Rendering…' : 'Render Pages'}
          </Button>

          {pages.length > 0 && (
            <Button
              onClick={() =>
                void downloadZip(
                  pages.map((p) => ({
                    name: replaceExt(file.name, `page-${p.pageNum}.${ext}`),
                    data: p.blob,
                  })),
                  replaceExt(file.name, 'images.zip')
                )
              }
            >
              <Archive className="size-4" />
              Download ZIP ({pages.length})
            </Button>
          )}

          <Button variant="ghost" onClick={() => setFile(null)}>
            Change PDF
          </Button>
        </div>
        {error && <div className="text-xs text-danger">{error}</div>}
      </Card>

      {pages.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p) => (
            <Card key={p.pageNum} className="overflow-hidden p-3 space-y-2">
              <img
                src={p.url}
                alt={`Page ${p.pageNum}`}
                className="mx-auto max-h-64 rounded border border-border object-contain bg-white"
              />
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-fg">
                  Page {p.pageNum} · <span className="text-muted">{formatBytes(p.blob.size)}</span>
                </span>
                <Button
                  size="sm"
                  onClick={() => downloadBlob(p.blob, replaceExt(file.name, `page-${p.pageNum}.${ext}`))}
                >
                  <Download className="size-3.5" />
                  Save
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
