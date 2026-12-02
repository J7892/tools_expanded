import { useState } from 'react';
import { Download } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import type { ToolProps } from '@/registry/types';
import { loadPdfJsDocument, renderPdfPageToBlob } from '@/lib/pdf';
import { bytesToBlob, downloadBlob, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

export default function PdfCompressTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [mode, setMode] = useState<'raster' | 'lossless'>('raster');
  const [dpiScale, setDpiScale] = useState(1.25);
  const [quality, setQuality] = useState(0.68);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);

  const run = async () => {
    if (!file) return;
    setBusy(true);
    setOutBlob(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (mode === 'lossless') {
        setProgress('Re-packing PDF object streams…');
        const doc = await PDFDocument.load(bytes);
        doc.setTitle('');
        doc.setAuthor('');
        doc.setSubject('');
        doc.setKeywords([]);
        doc.setCreator('');
        doc.setProducer('');
        const saved = await doc.save({ useObjectStreams: true });
        setOutBlob(bytesToBlob(saved, 'application/pdf'));
      } else {
        const src = await PDFDocument.load(bytes);
        const pdfJs = await loadPdfJsDocument(bytes);
        const out = await PDFDocument.create();
        for (let i = 1; i <= pdfJs.numPages; i++) {
          setProgress(`Compressing page ${i} / ${pdfJs.numPages}…`);
          const jpegBlob = await renderPdfPageToBlob(pdfJs, i, {
            scale: dpiScale,
            format: 'image/jpeg',
            quality,
          });
          const jpg = await out.embedJpg(new Uint8Array(await jpegBlob.arrayBuffer()));
          const { width, height } = src.getPage(i - 1).getSize();
          const p = out.addPage([width, height]);
          p.drawImage(jpg, { x: 0, y: 0, width, height });
        }
        await pdfJs.destroy();
        const saved = await out.save({ useObjectStreams: true });
        setOutBlob(bytesToBlob(saved, 'application/pdf'));
      }
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  const savedPct =
    file && outBlob && file.size > 0
      ? Math.round(((file.size - outBlob.size) / file.size) * 100)
      : null;

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4 text-xs">
        <FileDropzone
          accept="application/pdf,.pdf"
          compact={Boolean(file)}
          onFiles={(f) => {
            setFile(f[0]);
            setOutBlob(null);
          }}
          label={file ? `${file.name} (${formatBytes(file.size)})` : 'Drop a PDF to compress'}
        />

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={mode === 'raster' ? 'primary' : 'secondary'} onClick={() => setMode('raster')}>
            Strong (Re-compress Pages as JPEG — best for scans)
          </Button>
          <Button size="sm" variant={mode === 'lossless' ? 'primary' : 'secondary'} onClick={() => setMode('lossless')}>
            Lossless (Object Streams &amp; Strip Metadata — keeps text)
          </Button>
        </div>

        {mode === 'raster' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="font-medium text-muted">Resolution Scale</span>
              <select
                value={dpiScale}
                onChange={(e) => setDpiScale(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
              >
                <option value={1}>1× (72 DPI — smallest)</option>
                <option value={1.25}>1.25× (90 DPI — balanced)</option>
                <option value={1.5}>1.5× (108 DPI — readable)</option>
                <option value={2}>2× (144 DPI — high)</option>
              </select>
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-muted">JPEG Quality</span>
                <span className="font-mono">{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.35}
                max={0.9}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-2.5 w-full accent-accent"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled={!file || busy} onClick={() => void run()}>
            {busy ? progress || 'Compressing…' : 'Compress PDF'}
          </Button>
          {file && outBlob && (
            <Button onClick={() => downloadBlob(outBlob, replaceExt(file.name, 'compressed.pdf'))}>
              <Download className="size-4" />
              Download ({formatBytes(outBlob.size)})
            </Button>
          )}
        </div>
      </Card>

      {file && outBlob && (
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard label="Original" value={formatBytes(file.size)} />
          <StatCard label="Compressed" value={formatBytes(outBlob.size)} />
          <StatCard
            label="Change"
            value={`${savedPct! >= 0 ? '-' : '+'}${Math.abs(savedPct!)}%`}
            sub={savedPct! < 0 ? 'Tip: try lower DPI or Lossless mode' : 'Saved locally'}
          />
        </div>
      )}
    </div>
  );
}
