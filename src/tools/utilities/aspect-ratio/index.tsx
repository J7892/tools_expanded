import { useState } from 'react';
import { Button, Card, CopyButton, StatCard } from '@/components/ui/primitives';

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

const PRESETS = [
  { label: '16:9 (Full HD)', w: 1920, h: 1080 },
  { label: '16:9 (4K UHD)', w: 3840, h: 2160 },
  { label: '21:9 (Ultrawide)', w: 2560, h: 1080 },
  { label: '4:3 (Classic)', w: 1600, h: 1200 },
  { label: '1:1 (Square)', w: 1080, h: 1080 },
  { label: '4:5 (Portrait)', w: 1080, h: 1350 },
  { label: '9:16 (Vertical)', w: 1080, h: 1920 },
  { label: '3:2 (Photo)', w: 1800, h: 1200 },
];

export default function AspectRatioCalculator() {
  const [w1, setW1] = useState(1920);
  const [h1, setH1] = useState(1080);
  const [w2, setW2] = useState(1280);
  const [h2, setH2] = useState(720);

  const g = w1 > 0 && h1 > 0 ? gcd(w1, h1) : 1;
  const rw = Math.round(w1 / g);
  const rh = Math.round(h1 / g);
  const ratio = h1 > 0 ? w1 / h1 : 1;

  const applyPreset = (w: number, h: number) => {
    setW1(w);
    setH1(h);
    setW2(Math.round(w / 2));
    setH2(Math.round(h / 2));
  };

  const onTargetWidth = (nextW: number) => {
    setW2(nextW);
    if (w1 > 0 && h1 > 0) setH2(Math.round((nextW * h1) / w1));
  };

  const onTargetHeight = (nextH: number) => {
    setH2(nextH);
    if (w1 > 0 && h1 > 0) setW2(Math.round((nextH * w1) / h1));
  };

  const previewW = ratio >= 1 ? 160 : Math.max(40, Math.round(120 * ratio));
  const previewH = ratio >= 1 ? Math.max(40, Math.round(160 / ratio)) : 120;

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted">Common Presets</div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <Button key={p.label} size="sm" variant="secondary" onClick={() => applyPreset(p.w, p.h)}>
              {p.label}
            </Button>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-[1fr_240px]">
        <Card className="space-y-4 p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Base Dimensions</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="font-medium text-muted">Width (px)</span>
              <input
                type="number"
                min={1}
                value={w1}
                onChange={(e) => {
                  const nw = Math.max(1, Number(e.target.value) || 1);
                  setW1(nw);
                  setH2(Math.round((w2 * h1) / nw));
                }}
                className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-muted">Height (px)</span>
              <input
                type="number"
                min={1}
                value={h1}
                onChange={(e) => {
                  const nh = Math.max(1, Number(e.target.value) || 1);
                  setH1(nh);
                  setH2(Math.round((w2 * nh) / w1));
                }}
                className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg"
              />
            </label>
          </div>

          <div className="border-t border-border pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">Proportional Scaler</span>
              <CopyButton text={`${w2}x${h2}`} label="Copy W×H" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs">
                <span className="font-medium text-muted">Target Width</span>
                <input type="number" min={1} value={w2} onChange={(e) => onTargetWidth(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-muted">Target Height</span>
                <input type="number" min={1} value={h2} onChange={(e) => onTargetHeight(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
              </label>
            </div>
          </div>
        </Card>

        <Card className="flex flex-col items-center justify-center gap-3 p-4">
          <div
            style={{ width: previewW, height: previewH }}
            className="flex items-center justify-center rounded-lg border-2 border-accent bg-accent/10 font-mono text-xs font-semibold text-accent transition-all"
          >
            {rw}:{rh}
          </div>
          <div className="text-center text-xs text-muted">
            {w1 > h1 ? 'Landscape' : w1 < h1 ? 'Portrait' : 'Square'} · {ratio.toFixed(3)}:1
          </div>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Aspect Ratio" value={`${rw}:${rh}`} />
        <StatCard label="CSS aspect-ratio" value={`${rw} / ${rh}`} />
        <StatCard label="Megapixels" value={`${((w1 * h1) / 1_000_000).toFixed(2)} MP`} sub={`${(w1 * h1).toLocaleString()} px`} />
      </div>
    </div>
  );
}
