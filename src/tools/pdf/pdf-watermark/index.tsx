import { useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { applyPdfWatermark } from '@/lib/pdf-advanced';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function PdfWatermarkTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [fontSize, setFontSize] = useState(44);
  const [opacity, setOpacity] = useState(0.22);
  const [angle, setAngle] = useState(35);
  const [color, setColor] = useState('#dc2626');
  const [tiled, setTiled] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const out = await applyPdfWatermark(new Uint8Array(await file.arrayBuffer()), {
        text,
        fontSize,
        opacity,
        angle,
        color,
        tiled,
      });
      downloadBlob(bytesToBlob(out, 'application/pdf'), replaceExt(file.name, 'watermarked.pdf'));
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
        label={file ? file.name : 'Drop a PDF to watermark'}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1">
          <span className="font-medium text-muted">Watermark Text</span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Font Size ({fontSize}pt)</span>
          <input
            type="range"
            min={14}
            max={96}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="mt-2.5 w-full accent-accent"
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Opacity ({Math.round(opacity * 100)}%)</span>
          <input
            type="range"
            min={0.05}
            max={0.9}
            step={0.05}
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="mt-2.5 w-full accent-accent"
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Angle ({angle}°) &amp; Color</span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={-90}
              max={90}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value) || 0)}
              className="h-9 flex-1 rounded-lg border border-border bg-bg px-2 font-mono text-fg"
            />
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-9 w-10 rounded border border-border bg-bg p-0.5"
            />
          </div>
        </label>
      </div>

      <label className="inline-flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={tiled} onChange={(e) => setTiled(e.target.checked)} className="accent-accent" />
        <span>Tile watermark repeatedly across entire page</span>
      </label>

      <div>
        <Button variant="primary" disabled={!file || busy} onClick={() => void run()}>
          <Download className="size-4" />
          {busy ? 'Applying…' : 'Apply Watermark & Download PDF'}
        </Button>
      </div>
    </Card>
  );
}
