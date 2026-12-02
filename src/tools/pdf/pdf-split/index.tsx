import { useEffect, useState } from 'react';
import { Archive, Download } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import type { ToolProps } from '@/registry/types';
import { parsePageRanges } from '@/lib/pdf';
import { bytesToBlob, downloadBlob, downloadZip, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

type SplitMode = 'ranges' | 'every' | 'odd-even';

export default function PdfSplitTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<SplitMode>((initialPreset?.mode as SplitMode) ?? 'ranges');
  const [rangeText, setRangeText] = useState('1-3');
  const [parity, setParity] = useState<'odd' | 'even'>('odd');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    setError(null);
    void (async () => {
      try {
        const buf = new Uint8Array(await file.arrayBuffer());
        const doc = await PDFDocument.load(buf);
        const count = doc.getPageCount();
        setBytes(buf);
        setPageCount(count);
        setRangeText(count > 1 ? `1-${Math.min(3, count)}` : '1');
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to parse PDF');
      }
    })();
  }, [file]);

  const handleExtract = async () => {
    if (!file || !bytes) return;
    setBusy(true);
    setError(null);
    try {
      const src = await PDFDocument.load(bytes);

      if (mode === 'every') {
        const entries: Array<{ name: string; data: Uint8Array }> = [];
        for (let i = 0; i < pageCount; i++) {
          const single = await PDFDocument.create();
          const [p] = await single.copyPages(src, [i]);
          single.addPage(p);
          const outBytes = await single.save();
          const num = String(i + 1).padStart(String(pageCount).length, '0');
          entries.push({ name: replaceExt(file.name, `page-${num}.pdf`), data: outBytes });
        }
        await downloadZip(entries, replaceExt(file.name, 'pages.zip'));
        return;
      }

      const indices =
        mode === 'ranges'
          ? parsePageRanges(rangeText, pageCount)
          : Array.from({ length: pageCount }, (_, i) => i).filter((i) =>
              parity === 'odd' ? i % 2 === 0 : i % 2 === 1
            );

      if (indices.length === 0) {
        setError('No valid pages matched that selection.');
        return;
      }

      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, indices);
      for (const p of copied) out.addPage(p);
      const outBytes = await out.save();
      downloadBlob(
        bytesToBlob(outBytes, 'application/pdf'),
        replaceExt(file.name, 'extracted.pdf')
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Split failed');
    } finally {
      setBusy(false);
    }
  };

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => setFile(f[0])}
        label="Drop a PDF to split or extract pages"
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard label="Document" value={file.name} sub={formatBytes(file.size)} />
        <StatCard label="Total Pages" value={pageCount} />
      </div>

      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'ranges', label: 'Custom Ranges' },
            { id: 'every', label: 'Burst Every Page (ZIP)' },
            { id: 'odd-even', label: 'Odd / Even Pages' },
          ].map((m) => (
            <Button
              key={m.id}
              size="sm"
              variant={mode === m.id ? 'primary' : 'secondary'}
              onClick={() => setMode(m.id as SplitMode)}
            >
              {m.label}
            </Button>
          ))}
        </div>

        {mode === 'ranges' && (
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-muted">
              Page ranges (1–{pageCount}, comma-separated, e.g. <code>1-3, 5, 8-10</code>)
            </span>
            <input
              value={rangeText}
              onChange={(e) => setRangeText(e.target.value)}
              className="h-9 w-full max-w-md rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg"
            />
          </label>
        )}

        {mode === 'odd-even' && (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={parity === 'odd' ? 'primary' : 'secondary'}
              onClick={() => setParity('odd')}
            >
              Odd pages (1, 3, 5…)
            </Button>
            <Button
              size="sm"
              variant={parity === 'even' ? 'primary' : 'secondary'}
              onClick={() => setParity('even')}
            >
              Even pages (2, 4, 6…)
            </Button>
          </div>
        )}

        {error && <div className="text-xs text-danger">{error}</div>}

        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled={busy || !bytes} onClick={() => void handleExtract()}>
            {mode === 'every' ? <Archive className="size-4" /> : <Download className="size-4" />}
            {busy ? 'Processing…' : mode === 'every' ? `Download ${pageCount} PDFs as ZIP` : 'Download Extracted PDF'}
          </Button>
          <Button variant="ghost" onClick={() => setFile(null)}>
            Open another PDF
          </Button>
        </div>
      </Card>
    </div>
  );
}
