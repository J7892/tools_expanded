import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { contrastRatio, hexToRgb, hslToRgb, rgbToHex, rgbToHsl } from '@/lib/color';
import { apcaContrast } from '@/lib/design';
import { Button, Card, StatCard } from '@/components/ui/primitives';

export default function ContrastCheckerTool() {
  const [fg, setFg] = useState('#0f172a');
  const [bg, setBg] = useState('#f8fafc');

  const fgRgb = useMemo(() => hexToRgb(fg) ?? { r: 15, g: 23, b: 42 }, [fg]);
  const bgRgb = useMemo(() => hexToRgb(bg) ?? { r: 248, g: 250, b: 252 }, [bg]);
  const wcag = useMemo(() => contrastRatio(fgRgb, bgRgb), [fgRgb, bgRgb]);
  const apca = useMemo(() => apcaContrast(fgRgb, bgRgb), [fgRgb, bgRgb]);

  const autoFixFg = () => {
    const hsl = rgbToHsl(fgRgb);
    let bestHex = fg;
    let bestDiff = Infinity;
    for (let l = 0; l <= 100; l++) {
      const cand = hslToRgb({ h: hsl.h, s: hsl.s, l });
      if (contrastRatio(cand, bgRgb) >= 4.5) {
        const diff = Math.abs(l - hsl.l);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestHex = rgbToHex(cand);
        }
      }
    }
    setFg(bestHex);
  };

  const badge = (pass: boolean) => (
    <span
      className={
        pass
          ? 'rounded bg-success/15 px-2 py-0.5 font-mono text-xs font-semibold text-success'
          : 'rounded bg-danger/15 px-2 py-0.5 font-mono text-xs font-semibold text-danger'
      }
    >
      {pass ? 'PASS' : 'FAIL'}
    </span>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="WCAG 2.1 Ratio" value={`${wcag.toFixed(2)} : 1`} sub={wcag >= 7 ? 'AAA Excellent' : wcag >= 4.5 ? 'AA Pass' : 'Below AA'} />
        <StatCard label="APCA Perceptual (Lc)" value={`Lc ${Math.abs(apca).toFixed(1)}`} sub={apca >= 0 ? 'Dark on Light' : 'Light on Dark'} />
        <StatCard
          label="Body Text Recommendation"
          value={Math.abs(apca) >= 75 ? 'Fluent Body' : Math.abs(apca) >= 60 ? 'Content Text' : Math.abs(apca) >= 45 ? 'Headlines Only' : 'Too Low'}
        />
      </div>

      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-end gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-medium text-muted">Text Color</span>
            <div className="flex items-center gap-2">
              <input type="color" value={rgbToHex(fgRgb)} onChange={(e) => setFg(e.target.value)} className="h-9 w-12 rounded border border-border bg-bg p-0.5" />
              <input value={fg} onChange={(e) => setFg(e.target.value)} className="h-9 w-28 rounded-lg border border-border bg-bg px-2.5 font-mono text-sm text-fg" />
            </div>
          </label>
          <Button
            size="sm"
            className="h-9"
            onClick={() => {
              setFg(bg);
              setBg(fg);
            }}
          >
            <ArrowLeftRight className="size-4" />
            Swap
          </Button>
          <label className="space-y-1">
            <span className="font-medium text-muted">Background Color</span>
            <div className="flex items-center gap-2">
              <input type="color" value={rgbToHex(bgRgb)} onChange={(e) => setBg(e.target.value)} className="h-9 w-12 rounded border border-border bg-bg p-0.5" />
              <input value={bg} onChange={(e) => setBg(e.target.value)} className="h-9 w-28 rounded-lg border border-border bg-bg px-2.5 font-mono text-sm text-fg" />
            </div>
          </label>
          {wcag < 4.5 && (
            <Button variant="primary" size="sm" className="h-9 ml-auto" onClick={autoFixFg}>
              Auto-Fix Text to AA (4.5:1)
            </Button>
          )}
        </div>

        <div
          className="rounded-xl border border-border p-6 space-y-2"
          style={{ backgroundColor: rgbToHex(bgRgb), color: rgbToHex(fgRgb) }}
        >
          <div className="text-2xl font-bold">Large Heading Preview (24px Bold)</div>
          <p className="text-sm leading-relaxed max-w-2xl">
            Body copy preview at 14px regular weight. Good color contrast makes interfaces effortless
            to read across monitors, lighting conditions, and visual abilities.
          </p>
          <div className="pt-2">
            <span
              className="inline-block rounded-lg border px-3 py-1.5 text-xs font-semibold"
              style={{ borderColor: rgbToHex(fgRgb) }}
            >
              UI Button / Border Component
            </span>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="flex items-center justify-between rounded-lg border border-border bg-bg px-3 py-2">
            <span>AA Normal (4.5:1)</span>
            {badge(wcag >= 4.5)}
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-bg px-3 py-2">
            <span>AAA Normal (7.0:1)</span>
            {badge(wcag >= 7)}
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-bg px-3 py-2">
            <span>AA Large (3.0:1)</span>
            {badge(wcag >= 3)}
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-bg px-3 py-2">
            <span>AA UI / Icons (3.0:1)</span>
            {badge(wcag >= 3)}
          </div>
        </div>
      </Card>
    </div>
  );
}
