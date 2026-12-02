import { useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { applyPdfPageNumbers } from '@/lib/pdf-advanced';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

type Pos = 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left';

export default function PdfPageNumbersTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [template, setTemplate] = useState('Page {n} of {total}');
  const [position, setPosition] = useState<Pos>('bottom-center');
  const [startNum, setStartNum] = useState(1);
  const [fontSize, setFontSize] = useState(10);
  const [margin, setMargin] = useState(24);
  const [skipFirst, setSkipFirst] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const out = await applyPdfPageNumbers(new Uint8Array(await file.arrayBuffer()), {
        template,
        position,
        startNum,
        skipFirst,
        fontSize,
        margin,
      });
      downloadBlob(bytesToBlob(out, 'application/pdf'), replaceExt(file.name, 'numbered.pdf'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-4 space-y-4 text-xs">
      <FileDropzone
        accept="application/pdf,.pdf"
        compact={Boolean(file)}
        onFiles={(f) => setFile(f[0])}
        label={file ? file.name : 'Drop a PDF to add page numbers'}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1">
          <span className="font-medium text-muted">Format (use {'{n}'} and {'{total}'})</span>
          <input
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Position</span>
          <select
            value={position}
            onChange={(e) => setPosition(e.target.value as Pos)}
            className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
          >
            <option value="bottom-center">Bottom Center</option>
            <option value="bottom-right">Bottom Right</option>
            <option value="bottom-left">Bottom Left</option>
            <option value="top-center">Top Center</option>
            <option value="top-right">Top Right</option>
            <option value="top-left">Top Left</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Start Number</span>
          <input
            type="number"
            value={startNum}
            onChange={(e) => setStartNum(Number(e.target.value) || 1)}
            className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Font Size / Margin (pt)</span>
          <div className="flex gap-2">
            <input
              type="number"
              min={6}
              max={36}
              value={fontSize}
              onChange={(e) => setFontSize(Math.max(6, Number(e.target.value) || 10))}
              className="h-9 w-1/2 rounded-lg border border-border bg-bg px-2 font-mono text-fg"
            />
            <input
              type="number"
              min={8}
              max={120}
              value={margin}
              onChange={(e) => setMargin(Math.max(8, Number(e.target.value) || 24))}
              className="h-9 w-1/2 rounded-lg border border-border bg-bg px-2 font-mono text-fg"
            />
          </div>
        </label>
      </div>

      <label className="inline-flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={skipFirst} onChange={(e) => setSkipFirst(e.target.checked)} className="accent-accent" />
        <span>Skip cover page (page 1)</span>
      </label>

      <div>
        <Button variant="primary" disabled={!file || busy} onClick={() => void run()}>
          <Download className="size-4" />
          {busy ? 'Numbering…' : 'Add Page Numbers & Download'}
        </Button>
      </div>
    </Card>
  );
}
