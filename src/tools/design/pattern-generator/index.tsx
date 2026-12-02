import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { downloadText } from '@/lib/handoff';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

type PatternKind = 'dots' | 'grid' | 'stripes' | 'checker' | 'diamond';

export default function PatternGeneratorTool() {
  const [kind, setKind] = useState<PatternKind>('dots');
  const [size, setSize] = useState(24);
  const [stroke, setStroke] = useState(2);
  const [fg, setFg] = useState('#3b82f6');
  const [bg, setBg] = useState('#f8fafc');
  const [opacity, setOpacity] = useState(0.35);

  const svg = useMemo(() => {
    const half = size / 2;
    let body = '';
    if (kind === 'dots') {
      body = `<circle cx="${half}" cy="${half}" r="${stroke}" fill="${fg}" fill-opacity="${opacity}"/>`;
    } else if (kind === 'grid') {
      body = `<path d="M ${size} 0 L 0 0 0 ${size}" fill="none" stroke="${fg}" stroke-width="${stroke}" stroke-opacity="${opacity}"/>`;
    } else if (kind === 'stripes') {
      body = `<path d="M 0 ${size} L ${size} 0 M -${half} ${half} L ${half} -${half} M ${half} ${size + half} L ${size + half} ${half}" stroke="${fg}" stroke-width="${stroke}" stroke-opacity="${opacity}"/>`;
    } else if (kind === 'checker') {
      body = `<rect width="${half}" height="${half}" fill="${fg}" fill-opacity="${opacity}"/><rect x="${half}" y="${half}" width="${half}" height="${half}" fill="${fg}" fill-opacity="${opacity}"/>`;
    } else {
      body = `<path d="M ${half} 0 L ${size} ${half} L ${half} ${size} L 0 ${half} Z" fill="none" stroke="${fg}" stroke-width="${stroke}" stroke-opacity="${opacity}"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`;
  }, [kind, size, stroke, fg, opacity]);

  const dataUri = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  const cssCode = `background-color: ${bg};\nbackground-image: ${dataUri};`;

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      <Card className="p-4 space-y-4 self-start text-xs">
        <div className="grid grid-cols-2 gap-1.5">
          {(['dots', 'grid', 'stripes', 'checker', 'diamond'] as PatternKind[]).map((k) => (
            <Button
              key={k}
              size="sm"
              variant={kind === k ? 'primary' : 'secondary'}
              onClick={() => setKind(k)}
              className="capitalize"
            >
              {k}
            </Button>
          ))}
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between"><span className="text-muted">Tile Size</span><span className="font-mono">{size}px</span></div>
          <input type="range" min={8} max={80} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full accent-accent" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span className="text-muted">Weight / Radius</span><span className="font-mono">{stroke}px</span></div>
          <input type="range" min={1} max={10} value={stroke} onChange={(e) => setStroke(Number(e.target.value))} className="w-full accent-accent" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span className="text-muted">Opacity</span><span className="font-mono">{Math.round(opacity * 100)}%</span></div>
          <input type="range" min={0.05} max={1} step={0.05} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-accent" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-muted">Pattern</span>
            <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-8 w-full rounded border border-border bg-bg p-0.5" />
          </label>
          <label className="space-y-1">
            <span className="text-muted">Background</span>
            <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-8 w-full rounded border border-border bg-bg p-0.5" />
          </label>
        </div>

        <Button variant="primary" className="w-full" onClick={() => downloadText(svg, `${kind}-pattern.svg`, 'image/svg+xml')}>
          <Download className="size-4" />
          Download SVG Tile
        </Button>
      </Card>

      <div className="space-y-4">
        <Card className="h-64 w-full" style={{ backgroundColor: bg, backgroundImage: dataUri }} />
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
            <span>CSS Background Snippet</span>
            <CopyButton text={cssCode} />
          </div>
          <pre className="overflow-x-auto p-3.5 font-mono text-xs text-fg break-all whitespace-pre-wrap">{cssCode}</pre>
        </Card>
      </div>
    </div>
  );
}
