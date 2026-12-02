import { useMemo, useState } from 'react';
import { Card, CopyButton } from '@/components/ui/primitives';

const RATIOS = [
  { label: 'Minor Second (1.067)', val: 1.067 },
  { label: 'Major Second (1.125)', val: 1.125 },
  { label: 'Minor Third (1.200)', val: 1.2 },
  { label: 'Major Third (1.250)', val: 1.25 },
  { label: 'Perfect Fourth (1.333)', val: 1.333 },
  { label: 'Augmented Fourth (1.414)', val: 1.414 },
  { label: 'Perfect Fifth (1.500)', val: 1.5 },
  { label: 'Golden Ratio (1.618)', val: 1.618 },
];

const STEPS = [
  { name: 'xs', exp: -2 },
  { name: 'sm', exp: -1 },
  { name: 'base', exp: 0 },
  { name: 'lg', exp: 1 },
  { name: 'xl', exp: 2 },
  { name: '2xl', exp: 3 },
  { name: '3xl', exp: 4 },
  { name: '4xl', exp: 5 },
];

export default function TypeScaleTool() {
  const [basePx, setBasePx] = useState(16);
  const [ratio, setRatio] = useState(1.25);
  const [sample, setSample] = useState('The quick brown fox jumps over the lazy dog');

  const items = useMemo(
    () =>
      STEPS.map((s) => {
        const px = basePx * Math.pow(ratio, s.exp);
        return { name: s.name, px, rem: px / 16 };
      }).reverse(),
    [basePx, ratio]
  );

  const cssVars = useMemo(
    () =>
      `:root {\n${[...items]
        .reverse()
        .map((i) => `  --text-${i.name}: ${i.rem.toFixed(3)}rem; /* ${i.px.toFixed(1)}px */`)
        .join('\n')}\n}`,
    [items]
  );

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-end gap-4 p-4 text-xs">
        <label className="space-y-1">
          <span className="font-medium text-muted">Base Size (px)</span>
          <input
            type="number"
            min={10}
            max={28}
            value={basePx}
            onChange={(e) => setBasePx(Math.max(10, Number(e.target.value) || 16))}
            className="h-9 w-24 rounded-lg border border-border bg-bg px-2.5 font-mono text-sm text-fg"
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Scale Ratio</span>
          <select
            value={ratio}
            onChange={(e) => setRatio(Number(e.target.value))}
            className="h-9 rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
          >
            {RATIOS.map((r) => (
              <option key={r.label} value={r.val}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 flex-1 min-w-52">
          <span className="font-medium text-muted">Preview Text</span>
          <input
            value={sample}
            onChange={(e) => setSample(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
          />
        </label>
        <CopyButton text={cssVars} label="Copy CSS Vars" className="h-9" />
      </Card>

      <Card className="divide-y divide-border overflow-hidden">
        {items.map((item) => (
          <div key={item.name} className="flex items-baseline gap-4 px-5 py-3.5 overflow-hidden">
            <div className="w-28 shrink-0 font-mono text-xs text-muted">
              <span className="font-semibold text-fg">{item.name}</span> · {item.px.toFixed(1)}px
            </div>
            <div className="truncate font-semibold text-fg" style={{ fontSize: `${item.px}px`, lineHeight: 1.2 }}>
              {sample}
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
