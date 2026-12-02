import { useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { downloadBlob, downloadText } from '@/lib/handoff';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

export default function PlaceholderImageTool() {
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(450);
  const [bg, setBg] = useState('#e2e8f0');
  const [fg, setFg] = useState('#475569');
  const [label, setLabel] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const displayLabel = label.trim() || `${width} × ${height}`;

  const svgMarkup = useMemo(() => {
    const safeLabel = displayLabel
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const fontSize = Math.max(14, Math.round(Math.min(width, height) * 0.12));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="${bg}" />
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="system-ui, sans-serif" font-weight="600" font-size="${fontSize}">${safeLabel}</text>
</svg>`;
  }, [width, height, bg, fg, displayLabel]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.width = Math.max(1, width);
    c.height = Math.max(1, height);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = fg;
    const fontSize = Math.max(14, Math.round(Math.min(width, height) * 0.12));
    ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(displayLabel, c.width / 2, c.height / 2);
  }, [width, height, bg, fg, displayLabel]);

  const exportRaster = (mime: 'image/png' | 'image/jpeg' | 'image/webp', ext: string) => {
    canvasRef.current?.toBlob(
      (b) => b && downloadBlob(b, `placeholder-${width}x${height}.${ext}`),
      mime,
      0.9
    );
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4 text-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="space-y-1">
            <span className="font-medium text-muted">Width (px)</span>
            <input
              type="number"
              min={16}
              max={4096}
              value={width}
              onChange={(e) => setWidth(Math.max(16, Math.min(4096, Number(e.target.value) || 100)))}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Height (px)</span>
            <input
              type="number"
              min={16}
              max={4096}
              value={height}
              onChange={(e) => setHeight(Math.max(16, Math.min(4096, Number(e.target.value) || 100)))}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Custom Label</span>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={`${width} × ${height}`}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-fg"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Background</span>
            <input
              type="color"
              value={bg}
              onChange={(e) => setBg(e.target.value)}
              className="h-9 w-full rounded border border-border bg-bg p-1"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Text Color</span>
            <input
              type="color"
              value={fg}
              onChange={(e) => setFg(e.target.value)}
              className="h-9 w-full rounded border border-border bg-bg p-1"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted">Presets:</span>
          {[
            ['1200×630 (OG)', 1200, 630],
            ['1920×1080', 1920, 1080],
            ['800×600', 800, 600],
            ['512×512', 512, 512],
          ].map(([name, w, h]) => (
            <Button
              key={String(name)}
              size="sm"
              variant="secondary"
              onClick={() => {
                setWidth(Number(w));
                setHeight(Number(h));
              }}
            >
              {name}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <Button variant="primary" size="sm" onClick={() => exportRaster('image/png', 'png')}>
            <Download className="size-3.5" />
            PNG
          </Button>
          <Button size="sm" onClick={() => exportRaster('image/webp', 'webp')}>
            <Download className="size-3.5" />
            WebP
          </Button>
          <Button size="sm" onClick={() => exportRaster('image/jpeg', 'jpg')}>
            <Download className="size-3.5" />
            JPEG
          </Button>
          <Button size="sm" onClick={() => downloadText(svgMarkup, `placeholder-${width}x${height}.svg`, 'image/svg+xml')}>
            <Download className="size-3.5" />
            SVG
          </Button>
          <CopyButton text={svgMarkup} label="Copy SVG" />
        </div>
      </Card>

      <Card className="flex items-center justify-center overflow-auto bg-surface-2/40 p-6">
        <canvas ref={canvasRef} className="max-h-[55vh] max-w-full rounded border border-border shadow-xs" />
      </Card>
    </div>
  );
}
