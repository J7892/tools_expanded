import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import DOMPurify from 'dompurify';
import type { ToolProps } from '@/registry/types';
import { encodeBarcodeBits, renderBarcodeSvg, type BarcodeFormat } from '@/lib/barcode';
import { downloadBlob, downloadText } from '@/lib/handoff';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

export default function BarcodeGeneratorTool({ initialPreset }: ToolProps) {
  const [format, setFormat] = useState<BarcodeFormat>(
    (initialPreset?.format as BarcodeFormat) ?? 'code128'
  );
  const [value, setValue] = useState((initialPreset?.value as string) ?? 'LOCALKIT-2026');
  const [height, setHeight] = useState(90);
  const [barWidth, setBarWidth] = useState(2);
  const [showText, setShowText] = useState(true);

  const result = useMemo(() => {
    try {
      const { bits, label } = encodeBarcodeBits(value, format);
      const rawSvg = renderBarcodeSvg(bits, label, { height, barWidth, showText });
      const safeSvg = DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true } });
      return { ok: true as const, svg: safeSvg, label };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : 'Invalid input' };
    }
  }, [value, format, height, barWidth, showText]);

  const exportPng = async () => {
    if (!result.ok) return;
    const blob = new Blob([result.svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej();
        img.src = url;
      });
      const c = document.createElement('canvas');
      c.width = img.naturalWidth * 2;
      c.height = img.naturalHeight * 2;
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => b && downloadBlob(b, `barcode-${result.label}.png`), 'image/png');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4 text-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1">
            <span className="font-medium text-muted">Symbology</span>
            <select
              value={format}
              onChange={(e) => {
                const next = e.target.value as BarcodeFormat;
                setFormat(next);
                if (next === 'ean13' && !/^\d{12,13}$/.test(value)) setValue('590123412345');
              }}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              <option value="code128">Code 128 (ASCII)</option>
              <option value="code39">Code 39 (Alphanumeric)</option>
              <option value="ean13">EAN-13 (12 or 13 digits)</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Value</span>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-sm text-fg"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Bar Width ({barWidth}px)</span>
            <input type="range" min={1} max={4} value={barWidth} onChange={(e) => setBarWidth(Number(e.target.value))} className="mt-2.5 w-full accent-accent" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Height ({height}px)</span>
            <input type="range" min={40} max={160} value={height} onChange={(e) => setHeight(Number(e.target.value))} className="mt-2.5 w-full accent-accent" />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} className="accent-accent" />
            <span>Show human-readable text</span>
          </label>
          {result.ok && (
            <div className="ml-auto flex gap-2">
              <Button variant="primary" size="sm" onClick={() => void exportPng()}>
                <Download className="size-3.5" />
                PNG
              </Button>
              <Button size="sm" onClick={() => downloadText(result.svg, `barcode-${result.label}.svg`, 'image/svg+xml')}>
                <Download className="size-3.5" />
                SVG
              </Button>
              <CopyButton text={result.svg} label="Copy SVG" />
            </div>
          )}
        </div>
      </Card>

      <Card className="flex min-h-48 items-center justify-center bg-surface-2/40 p-6">
        {result.ok ? (
          <div
            className="overflow-x-auto rounded-lg border border-border bg-white p-4 shadow-xs"
            dangerouslySetInnerHTML={{ __html: result.svg }}
          />
        ) : (
          <div className="text-xs text-danger">{result.error}</div>
        )}
      </Card>
    </div>
  );
}
