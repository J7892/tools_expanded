import { useState } from 'react';
import { Download } from 'lucide-react';
import { PDFDocument, StandardFonts, degrees } from 'pdf-lib';
import type { ToolProps } from '@/registry/types';
import { hexToPdfRgb, sanitizeWinAnsi } from '@/lib/pdf-advanced';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function PdfStampTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [mode, setMode] = useState<'bates' | 'status'>(
    (initialPreset?.mode as 'bates' | 'status') ?? 'bates'
  );
  const [prefix, setPrefix] = useState('DOC-');
  const [startNum, setStartNum] = useState(1);
  const [digits, setDigits] = useState(5);
  const [stampText, setStampText] = useState('CONFIDENTIAL');
  const [color, setColor] = useState('#dc2626');
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const col = hexToPdfRgb(color);
      const pages = doc.getPages();

      pages.forEach((page, idx) => {
        const { width, height } = page.getSize();
        if (mode === 'bates') {
          const code = sanitizeWinAnsi(`${prefix}${String(startNum + idx).padStart(digits, '0')}`);
          const w = font.widthOfTextAtSize(code, 10);
          page.drawText(code, { x: width - w - 28, y: 20, size: 10, font, color: col });
        } else {
          const label = sanitizeWinAnsi(stampText || 'APPROVED').toUpperCase();
          const sz = 20;
          const tw = font.widthOfTextAtSize(label, sz);
          const padX = 12;
          const padY = 6;
          const boxW = tw + padX * 2;
          const boxH = sz + padY * 2;
          const x = width - boxW - 36;
          const y = height - boxH - 42;
          page.drawRectangle({
            x,
            y,
            width: boxW,
            height: boxH,
            borderColor: col,
            borderWidth: 2,
            opacity: 0,
            borderOpacity: 0.85,
            rotate: degrees(-8),
          });
          page.drawText(label, {
            x: x + padX,
            y: y + padY + 2,
            size: sz,
            font,
            color: col,
            opacity: 0.85,
            rotate: degrees(-8),
          });
        }
      });

      const out = await doc.save();
      downloadBlob(bytesToBlob(out, 'application/pdf'), replaceExt(file.name, 'stamped.pdf'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-4 space-y-4 text-xs">
      <div className="flex gap-2">
        <Button size="sm" variant={mode === 'bates' ? 'primary' : 'secondary'} onClick={() => setMode('bates')}>
          Bates Numbering
        </Button>
        <Button size="sm" variant={mode === 'status' ? 'primary' : 'secondary'} onClick={() => setMode('status')}>
          Status Stamp
        </Button>
      </div>

      <FileDropzone
        accept="application/pdf,.pdf"
        compact={Boolean(file)}
        onFiles={(f) => setFile(f[0])}
        label={file ? file.name : 'Drop a PDF to apply Bates numbers or status stamps'}
      />

      {mode === 'bates' ? (
        <div className="grid gap-3 sm:grid-cols-4">
          <label className="space-y-1">
            <span className="font-medium text-muted">Prefix</span>
            <input value={prefix} onChange={(e) => setPrefix(e.target.value)} className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Start #</span>
            <input type="number" value={startNum} onChange={(e) => setStartNum(Number(e.target.value) || 1)} className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Zero-Pad Digits</span>
            <input type="number" min={1} max={10} value={digits} onChange={(e) => setDigits(Math.max(1, Math.min(10, Number(e.target.value) || 4)))} className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Color</span>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-full rounded border border-border bg-bg p-1" />
          </label>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {['CONFIDENTIAL', 'DRAFT', 'APPROVED', 'VOID', 'FINAL', 'COPY'].map((preset) => (
              <Button key={preset} size="sm" variant={stampText === preset ? 'primary' : 'secondary'} onClick={() => setStampText(preset)}>
                {preset}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <input value={stampText} onChange={(e) => setStampText(e.target.value)} className="h-9 w-56 rounded-lg border border-border bg-bg px-2.5 font-mono text-fg" />
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-12 rounded border border-border bg-bg p-1" />
          </div>
        </div>
      )}

      <div>
        <Button variant="primary" disabled={!file || busy} onClick={() => void run()}>
          <Download className="size-4" />
          {busy ? 'Stamping…' : 'Apply & Download PDF'}
        </Button>
      </div>
    </Card>
  );
}
