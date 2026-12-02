import { useMemo, useState } from 'react';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

const MULTIPLIERS = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24];

export default function SpacingCalculatorTool() {
  const [baseUnit, setBaseUnit] = useState(4);
  const [rootPx, setRootPx] = useState(16);

  const tokens = useMemo(
    () =>
      MULTIPLIERS.map((m, idx) => {
        const px = baseUnit * m;
        return {
          token: `space-${idx + 1}`,
          multiplier: m,
          px,
          rem: px / rootPx,
        };
      }),
    [baseUnit, rootPx]
  );

  const cssVars = useMemo(
    () =>
      `:root {\n${tokens.map((t) => `  --${t.token}: ${Number(t.rem.toFixed(4))}rem; /* ${t.px}px */`).join('\n')}\n}`,
    [tokens]
  );

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-3 p-4 text-xs">
        <span className="font-medium text-muted">Base Unit:</span>
        {[4, 6, 8, 10].map((u) => (
          <Button key={u} size="sm" variant={baseUnit === u ? 'primary' : 'secondary'} onClick={() => setBaseUnit(u)}>
            {u}px
          </Button>
        ))}
        <label className="ml-2 flex items-center gap-1.5">
          <span className="text-muted">1rem (px):</span>
          <input
            type="number"
            min={10}
            max={24}
            value={rootPx}
            onChange={(e) => setRootPx(Math.max(10, Number(e.target.value) || 16))}
            className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
          />
        </label>
        <CopyButton text={cssVars} label="Copy CSS Tokens" className="ml-auto" />
      </Card>

      <Card className="divide-y divide-border overflow-hidden">
        {tokens.map((t) => (
          <div key={t.token} className="flex items-center gap-4 px-4 py-2.5 text-xs">
            <span className="w-24 font-mono font-semibold text-fg">--{t.token}</span>
            <span className="w-20 font-mono text-muted">{t.px}px</span>
            <span className="w-24 font-mono text-muted">{Number(t.rem.toFixed(3))}rem</span>
            <div className="flex-1">
              <div
                className="h-4 rounded bg-accent/80"
                style={{ width: `${Math.min(100, (t.px / (baseUnit * 24)) * 100)}%`, minWidth: '3px' }}
              />
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
