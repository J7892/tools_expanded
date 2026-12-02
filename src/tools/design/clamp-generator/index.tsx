import { useMemo, useState } from 'react';
import { computeFluidClamp } from '@/lib/design';
import { Card, CopyButton } from '@/components/ui/primitives';

export default function ClampGeneratorTool() {
  const [minPx, setMinPx] = useState(18);
  const [maxPx, setMaxPx] = useState(44);
  const [minVw, setMinVw] = useState(375);
  const [maxVw, setMaxVw] = useState(1280);
  const [rootPx, setRootPx] = useState(16);
  const [previewVw, setPreviewVw] = useState(768);

  const res = useMemo(
    () => computeFluidClamp({ minPx, maxPx, minVw, maxVw, rootPx }),
    [minPx, maxPx, minVw, maxVw, rootPx]
  );

  const computedAtVw = useMemo(() => {
    const raw = (res.slopeVw / 100) * previewVw + res.interceptRem * rootPx;
    return Math.min(Math.max(minPx, maxPx), Math.max(Math.min(minPx, maxPx), raw));
  }, [res, previewVw, rootPx, minPx, maxPx]);

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4 text-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Min Size (px)', val: minPx, set: setMinPx },
            { label: 'Max Size (px)', val: maxPx, set: setMaxPx },
            { label: 'Min Viewport (px)', val: minVw, set: setMinVw },
            { label: 'Max Viewport (px)', val: maxVw, set: setMaxVw },
            { label: 'Root 1rem (px)', val: rootPx, set: setRootPx },
          ].map((f) => (
            <label key={f.label} className="space-y-1">
              <span className="font-medium text-muted">{f.label}</span>
              <input
                type="number"
                value={f.val}
                onChange={(e) => f.set(Number(e.target.value) || 0)}
                className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-sm text-fg"
              />
            </label>
          ))}
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-2/60 p-3.5">
          <code className="flex-1 font-mono text-sm font-semibold text-accent break-all">
            font-size: {res.css};
          </code>
          <CopyButton text={`font-size: ${res.css};`} />
        </div>
      </Card>

      <Card className="p-5 space-y-4 text-xs">
        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="font-medium text-muted">Simulate Viewport Width</span>
            <span className="font-mono text-fg">
              {previewVw}px → <strong>{computedAtVw.toFixed(1)}px</strong>
            </span>
          </div>
          <input
            type="range"
            min={320}
            max={1920}
            value={previewVw}
            onChange={(e) => setPreviewVw(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </label>
        <div className="rounded-lg border border-border bg-bg p-6">
          <p style={{ fontSize: `${computedAtVw}px`, lineHeight: 1.2 }} className="font-semibold text-fg">
            Fluid typography scales smoothly.
          </p>
        </div>
      </Card>
    </div>
  );
}
