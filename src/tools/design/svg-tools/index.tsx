import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import DOMPurify from 'dompurify';
import type { ToolProps } from '@/registry/types';
import { optimizeSvg, svgToReactJsx } from '@/lib/design';
import { downloadBlob, downloadText, formatBytes } from '@/lib/handoff';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

const SAMPLE_SVG = `<!-- Sample Icon -->
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 32 32" fill="none">
  <rect width="32" height="32" rx="8" fill="#0f172a" />
  <circle cx="16.0000" cy="16.0000" r="8.5000" stroke="#38bdf8" stroke-width="2.5" />
</svg>`;

export default function SvgTools({ initialFiles, initialPreset }: ToolProps) {
  const [svg, setSvg] = useState(SAMPLE_SVG);
  const [tab, setTab] = useState<'optimize' | 'jsx' | 'png'>(
    (initialPreset?.tab as 'optimize' | 'jsx' | 'png') ?? 'optimize'
  );
  const [pngSize, setPngSize] = useState(512);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setSvg);
  }, [initialFiles]);

  const sanitized = useMemo(
    () => DOMPurify.sanitize(svg, { USE_PROFILES: { svg: true, svgFilters: true } }),
    [svg]
  );
  const optimized = useMemo(() => optimizeSvg(sanitized), [sanitized]);
  const jsxCode = useMemo(() => svgToReactJsx(sanitized, 'CustomIcon'), [sanitized]);

  const exportPng = async () => {
    const blob = new Blob([sanitized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error('Invalid SVG'));
        img.src = url;
      });
      const c = document.createElement('canvas');
      c.width = pngSize;
      c.height = pngSize;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0, pngSize, pngSize);
      c.toBlob((b) => b && downloadBlob(b, `icon-${pngSize}px.png`), 'image/png');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const origBytes = new TextEncoder().encode(svg).length;
  const optBytes = new TextEncoder().encode(optimized).length;

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2 p-3 text-xs">
        {[
          { id: 'optimize', label: 'Optimize SVG' },
          { id: 'jsx', label: 'React JSX' },
          { id: 'png', label: 'Export PNG' },
        ].map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={tab === t.id ? 'primary' : 'secondary'}
            onClick={() => setTab(t.id as typeof tab)}
          >
            {t.label}
          </Button>
        ))}

        <div className="ml-auto flex items-center gap-2">
          {tab === 'optimize' && (
            <>
              <span className="font-mono text-muted">
                {formatBytes(origBytes)} → {formatBytes(optBytes)}
              </span>
              <CopyButton text={optimized} label="Copy SVG" />
              <Button size="sm" variant="primary" onClick={() => downloadText(optimized, 'optimized.svg', 'image/svg+xml')}>
                <Download className="size-3.5" />
                .svg
              </Button>
            </>
          )}
          {tab === 'jsx' && <CopyButton text={jsxCode} label="Copy JSX" />}
          {tab === 'png' && (
            <>
              <input
                type="number"
                min={16}
                max={2048}
                step={64}
                value={pngSize}
                onChange={(e) => setPngSize(Math.max(16, Math.min(2048, Number(e.target.value) || 512)))}
                className="h-8 w-20 rounded border border-border bg-bg px-2 font-mono text-fg"
              />
              <Button size="sm" variant="primary" onClick={() => void exportPng()}>
                <Download className="size-3.5" />
                PNG ({pngSize}px)
              </Button>
            </>
          )}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">Input SVG</div>
          <textarea
            value={svg}
            onChange={(e) => setSvg(e.target.value)}
            spellCheck={false}
            className="min-h-[300px] w-full flex-1 resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>

        <div className="space-y-4">
          <Card className="flex h-48 items-center justify-center bg-surface-2/40 p-4">
            <div
              className="flex max-h-40 max-w-full items-center justify-center [&>svg]:max-h-40 [&>svg]:max-w-full"
              dangerouslySetInnerHTML={{ __html: sanitized }}
            />
          </Card>
          <Card className="overflow-hidden">
            <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
              {tab === 'jsx' ? 'React Component (TSX)' : 'Optimized SVG'}
            </div>
            <pre className="max-h-56 overflow-auto bg-surface-2/30 p-3 font-mono text-[11px] text-fg whitespace-pre-wrap break-all">
              {tab === 'jsx' ? jsxCode : optimized}
            </pre>
          </Card>
        </div>
      </div>
    </div>
  );
}
