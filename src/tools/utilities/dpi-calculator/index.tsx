import { useState } from 'react';
import { Button, Card, StatCard } from '@/components/ui/primitives';

export default function DpiCalculator() {
  // Print / Pixels <-> Inches
  const [pxW, setPxW] = useState(2400);
  const [pxH, setPxH] = useState(3000);
  const [dpi, setDpi] = useState(300);

  // Screen PPI
  const [scrW, setScrW] = useState(2560);
  const [scrH, setScrH] = useState(1440);
  const [diagIn, setDiagIn] = useState(27);

  const safeDpi = Math.max(1, dpi);
  const inW = pxW / safeDpi;
  const inH = pxH / safeDpi;
  const cmW = inW * 2.54;
  const cmH = inH * 2.54;

  const diagPx = Math.hypot(scrW, scrH);
  const ppi = diagIn > 0 ? diagPx / diagIn : 0;
  const dotPitchMm = ppi > 0 ? 25.4 / ppi : 0;
  const scrWidthIn = ppi > 0 ? scrW / ppi : 0;
  const scrHeightIn = ppi > 0 ? scrH / ppi : 0;

  return (
    <div className="space-y-4">
      <Card className="space-y-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Pixels ↔ Print Dimensions</div>
          <div className="flex gap-1.5">
            {[72, 96, 150, 300, 600].map((d) => (
              <Button key={d} size="sm" variant={dpi === d ? 'primary' : 'secondary'} onClick={() => setDpi(d)}>
                {d} DPI
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <label className="space-y-1">
            <span className="font-medium text-muted">Width (px)</span>
            <input type="number" min={1} value={pxW} onChange={(e) => setPxW(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Height (px)</span>
            <input type="number" min={1} value={pxH} onChange={(e) => setPxH(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">DPI</span>
            <input type="number" min={1} value={dpi} onChange={(e) => setDpi(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard label="Inches" value={`${inW.toFixed(2)}" × ${inH.toFixed(2)}"`} />
          <StatCard label="Centimeters" value={`${cmW.toFixed(2)} × ${cmH.toFixed(2)} cm`} />
          <StatCard label="Millimeters" value={`${(cmW * 10).toFixed(1)} × ${(cmH * 10).toFixed(1)} mm`} />
        </div>
      </Card>

      <Card className="space-y-4 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted">Display PPI Calculator</div>
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <label className="space-y-1">
            <span className="font-medium text-muted">Resolution Width (px)</span>
            <input type="number" min={1} value={scrW} onChange={(e) => setScrW(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Resolution Height (px)</span>
            <input type="number" min={1} value={scrH} onChange={(e) => setScrH(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Diagonal Size (inches)</span>
            <input type="number" min={1} step={0.1} value={diagIn} onChange={(e) => setDiagIn(Math.max(0.5, Number(e.target.value) || 1))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard label="Screen Density" value={`${ppi.toFixed(1)} PPI`} sub={`${(ppi * ppi).toLocaleString(undefined, { maximumFractionDigits: 0 })} px/in²`} />
          <StatCard label="Dot Pitch" value={`${dotPitchMm.toFixed(4)} mm`} />
          <StatCard label="Physical Area" value={`${scrWidthIn.toFixed(1)}" × ${scrHeightIn.toFixed(1)}"`} sub={`${(scrWidthIn * 2.54).toFixed(1)} × ${(scrHeightIn * 2.54).toFixed(1)} cm`} />
        </div>
      </Card>
    </div>
  );
}
