import { useMemo, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { downloadBlob } from '@/lib/handoff';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

interface Stop {
  color: string;
  pos: number;
}

export default function GradientGeneratorTool() {
  const [kind, setKind] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState<Stop[]>([
    { color: '#2563eb', pos: 0 },
    { color: '#9333ea', pos: 50 },
    { color: '#ec4899', pos: 100 },
  ]);

  const gradientCss = useMemo(() => {
    const s = [...stops]
      .sort((a, b) => a.pos - b.pos)
      .map((x) => `${x.color} ${x.pos}%`)
      .join(', ');
    if (kind === 'linear') return `linear-gradient(${angle}deg, ${s})`;
    if (kind === 'radial') return `radial-gradient(circle, ${s})`;
    return `conic-gradient(from ${angle}deg, ${s})`;
  }, [kind, angle, stops]);

  const exportPng = () => {
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 900;
    const ctx = c.getContext('2d')!;
    const sorted = [...stops].sort((a, b) => a.pos - b.pos);
    let grad: CanvasGradient;
    if (kind === 'radial') {
      grad = ctx.createRadialGradient(800, 450, 0, 800, 450, 900);
    } else {
      const rad = ((angle - 90) * Math.PI) / 180;
      const dx = Math.cos(rad) * 800;
      const dy = Math.sin(rad) * 800;
      grad = ctx.createLinearGradient(800 - dx, 450 - dy, 800 + dx, 450 + dy);
    }
    for (const st of sorted) grad.addColorStop(st.pos / 100, st.color);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);
    c.toBlob((b) => b && downloadBlob(b, 'gradient.png'), 'image/png');
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[310px_1fr]">
      <Card className="p-4 space-y-4 self-start text-xs">
        <div className="flex gap-1.5">
          {(['linear', 'radial', 'conic'] as const).map((k) => (
            <Button
              key={k}
              size="sm"
              variant={kind === k ? 'primary' : 'secondary'}
              onClick={() => setKind(k)}
              className="flex-1 capitalize"
            >
              {k}
            </Button>
          ))}
        </div>

        {kind !== 'radial' && (
          <label className="block space-y-1">
            <div className="flex justify-between">
              <span className="text-muted">Angle</span>
              <span className="font-mono">{angle}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </label>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-medium text-muted">Color Stops</span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setStops((prev) => [...prev, { color: '#38bdf8', pos: 75 }])}
            >
              <Plus className="size-3.5" />
              Add
            </Button>
          </div>
          {stops.map((st, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="color"
                value={st.color}
                onChange={(e) =>
                  setStops((p) => p.map((x, i) => (i === idx ? { ...x, color: e.target.value } : x)))
                }
                className="h-8 w-10 rounded border border-border bg-bg p-0.5"
              />
              <input
                type="range"
                min={0}
                max={100}
                value={st.pos}
                onChange={(e) =>
                  setStops((p) =>
                    p.map((x, i) => (i === idx ? { ...x, pos: Number(e.target.value) } : x))
                  )
                }
                className="flex-1 accent-accent"
              />
              <span className="w-8 font-mono text-right">{st.pos}%</span>
              {stops.length > 2 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setStops((p) => p.filter((_, i) => i !== idx))}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              )}
            </div>
          ))}
        </div>

        <Button variant="primary" className="w-full" onClick={exportPng}>
          <Download className="size-4" />
          Export PNG (1600×900)
        </Button>
      </Card>

      <div className="space-y-4">
        <Card className="h-72 w-full border-border" style={{ background: gradientCss }} />
        <Card className="p-3.5 flex items-center gap-3">
          <code className="flex-1 font-mono text-xs text-fg break-all">
            background: {gradientCss};
          </code>
          <CopyButton text={`background: ${gradientCss};`} />
        </Card>
      </div>
    </div>
  );
}
