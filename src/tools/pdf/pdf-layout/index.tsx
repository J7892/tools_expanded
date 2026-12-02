import { useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { buildPdfLayout } from '@/lib/pdf-advanced';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

type LayoutMode = '2-up' | '4-up' | 'resize-a4' | 'resize-letter' | 'margins' | 'crop';

export default function PdfLayoutTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [mode, setMode] = useState<LayoutMode>((initialPreset?.mode as LayoutMode) ?? '2-up');
  const [marginPt, setMarginPt] = useState(20);
  const [cropPct, setCropPct] = useState(5);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const out = await buildPdfLayout(new Uint8Array(await file.arrayBuffer()), {
        mode,
        marginPt,
        cropPct,
      });
      downloadBlob(bytesToBlob(out, 'application/pdf'), replaceExt(file.name, `${mode}.pdf`));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-4 space-y-4 text-xs">
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: '2-up', label: '2-Up Landscape' },
          { id: '4-up', label: '4-Up Grid' },
          { id: 'resize-a4', label: 'Resize → A4' },
          { id: 'resize-letter', label: 'Resize → US Letter' },
          { id: 'margins', label: 'Add White Margins' },
          { id: 'crop', label: 'Trim / Crop Edges' },
        ].map((m) => (
          <Button
            key={m.id}
            size="sm"
            variant={mode === m.id ? 'primary' : 'secondary'}
            onClick={() => setMode(m.id as LayoutMode)}
          >
            {m.label}
          </Button>
        ))}
      </div>

      <FileDropzone
        accept="application/pdf,.pdf"
        compact={Boolean(file)}
        onFiles={(f) => setFile(f[0])}
        label={file ? file.name : 'Drop a PDF to re-layout'}
      />

      {mode === 'crop' ? (
        <label className="block max-w-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-muted">Trim All 4 Edges</span>
            <span className="font-mono">{cropPct}%</span>
          </div>
          <input
            type="range"
            min={1}
            max={25}
            value={cropPct}
            onChange={(e) => setCropPct(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </label>
      ) : (
        <label className="block max-w-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-muted">Margin / Padding</span>
            <span className="font-mono">{marginPt} pt</span>
          </div>
          <input
            type="range"
            min={0}
            max={96}
            value={marginPt}
            onChange={(e) => setMarginPt(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </label>
      )}

      <div>
        <Button variant="primary" disabled={!file || busy} onClick={() => void run()}>
          <Download className="size-4" />
          {busy ? 'Processing…' : 'Apply Layout & Download PDF'}
        </Button>
      </div>
    </Card>
  );
}
