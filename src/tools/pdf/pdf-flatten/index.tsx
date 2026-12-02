import { useState } from 'react';
import { Download } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import type { ToolProps } from '@/registry/types';
import { loadPdfJsDocument, renderPdfPageToBlob } from '@/lib/pdf';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function PdfFlattenTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [mode, setMode] = useState<'forms' | 'rasterize'>('forms');
  const [scale, setScale] = useState(2);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const run = async () => {
    if (!file) return;
    setBusy(true);
    setStatus(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (mode === 'forms') {
        const doc = await PDFDocument.load(bytes);
        const form = doc.getForm();
        const fieldCount = form.getFields().length;
        form.flatten();
        const out = await doc.save();
        downloadBlob(bytesToBlob(out, 'application/pdf'), replaceExt(file.name, 'flattened.pdf'));
        setStatus(`Flattened ${fieldCount} interactive form field(s) while preserving vector text.`);
      } else {
        const src = await PDFDocument.load(bytes);
        const pdfJs = await loadPdfJsDocument(bytes);
        const out = await PDFDocument.create();
        for (let i = 1; i <= pdfJs.numPages; i++) {
          setStatus(`Rasterizing page ${i} / ${pdfJs.numPages}…`);
          const blob = await renderPdfPageToBlob(pdfJs, i, { scale, format: 'image/jpeg', quality: 0.9 });
          const jpg = await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
          const { width, height } = src.getPage(i - 1).getSize();
          const p = out.addPage([width, height]);
          p.drawImage(jpg, { x: 0, y: 0, width, height });
        }
        await pdfJs.destroy();
        const outBytes = await out.save();
        downloadBlob(bytesToBlob(outBytes, 'application/pdf'), replaceExt(file.name, 'rasterized.pdf'));
        setStatus('All pages flattened into static non-selectable images.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-4 space-y-4 text-xs">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={mode === 'forms' ? 'primary' : 'secondary'} onClick={() => setMode('forms')}>
          Flatten Form Fields Only (Keep Vectors)
        </Button>
        <Button size="sm" variant={mode === 'rasterize' ? 'primary' : 'secondary'} onClick={() => setMode('rasterize')}>
          Full Rasterize Flatten (Non-Selectable)
        </Button>
      </div>

      {mode === 'rasterize' && (
        <label className="flex items-center gap-2">
          <span className="text-muted">Render Quality:</span>
          <select
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="h-8 rounded border border-border bg-bg px-2 text-fg"
          >
            <option value={1.5}>1.5× (108 DPI)</option>
            <option value={2}>2× (144 DPI — crisp)</option>
            <option value={3}>3× (216 DPI — print)</option>
          </select>
        </label>
      )}

      <FileDropzone
        accept="application/pdf,.pdf"
        compact={Boolean(file)}
        onFiles={(f) => setFile(f[0])}
        label={file ? file.name : 'Drop a PDF to flatten'}
      />

      {status && <div className="text-success">{status}</div>}

      <div>
        <Button variant="primary" disabled={!file || busy} onClick={() => void run()}>
          <Download className="size-4" />
          {busy ? 'Flattening…' : 'Flatten & Download PDF'}
        </Button>
      </div>
    </Card>
  );
}
