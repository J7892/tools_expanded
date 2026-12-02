import { useState } from 'react';
import { Card, CopyButton } from '@/components/ui/primitives';

const fmt = (n: number) => (Number.isFinite(n) ? Number(n.toFixed(4)).toLocaleString() : '—');

export default function PercentageCalculator() {
  // 1. X% of Y
  const [p1, setP1] = useState(15);
  const [v1, setV1] = useState(240);
  // 2. X is what % of Y
  const [x2, setX2] = useState(45);
  const [y2, setY2] = useState(180);
  // 3. % Change from A to B
  const [a3, setA3] = useState(120);
  const [b3, setB3] = useState(150);
  // 4. % Difference between A and B
  const [a4, setA4] = useState(80);
  const [b4, setB4] = useState(100);

  const r1 = (p1 / 100) * v1;
  const r2 = y2 !== 0 ? (x2 / y2) * 100 : NaN;
  const r3 = a3 !== 0 ? ((b3 - a3) / Math.abs(a3)) * 100 : NaN;
  const avg4 = (Math.abs(a4) + Math.abs(b4)) / 2;
  const r4 = avg4 !== 0 ? (Math.abs(a4 - b4) / avg4) * 100 : NaN;

  const inputCls =
    'h-9 w-28 rounded-lg border border-border bg-bg px-2.5 font-mono text-sm text-fg';

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="space-y-3 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted">What is X% of Y?</div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>What is</span>
          <input type="number" value={p1} onChange={(e) => setP1(Number(e.target.value))} className={inputCls} />
          <span>% of</span>
          <input type="number" value={v1} onChange={(e) => setV1(Number(e.target.value))} className={inputCls} />
          <span>?</span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2">
          <span className="font-mono text-lg font-semibold text-fg">{fmt(r1)}</span>
          <CopyButton text={fmt(r1)} />
        </div>
      </Card>

      <Card className="space-y-3 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted">X is what % of Y?</div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <input type="number" value={x2} onChange={(e) => setX2(Number(e.target.value))} className={inputCls} />
          <span>is what % of</span>
          <input type="number" value={y2} onChange={(e) => setY2(Number(e.target.value))} className={inputCls} />
          <span>?</span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2">
          <span className="font-mono text-lg font-semibold text-fg">{fmt(r2)}%</span>
          <CopyButton text={`${fmt(r2)}%`} />
        </div>
      </Card>

      <Card className="space-y-3 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted">Percentage Increase / Decrease</div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>From</span>
          <input type="number" value={a3} onChange={(e) => setA3(Number(e.target.value))} className={inputCls} />
          <span>to</span>
          <input type="number" value={b3} onChange={(e) => setB3(Number(e.target.value))} className={inputCls} />
        </div>
        <div className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2">
          <div>
            <span className="font-mono text-lg font-semibold text-fg">
              {Number.isFinite(r3) && r3 > 0 ? '+' : ''}{fmt(r3)}%
            </span>
            <span className="ml-2 text-xs text-muted">
              ({b3 - a3 >= 0 ? '+' : ''}{fmt(b3 - a3)} delta)
            </span>
          </div>
          <CopyButton text={`${fmt(r3)}%`} />
        </div>
      </Card>

      <Card className="space-y-3 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted">Percentage Difference</div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>Between</span>
          <input type="number" value={a4} onChange={(e) => setA4(Number(e.target.value))} className={inputCls} />
          <span>and</span>
          <input type="number" value={b4} onChange={(e) => setB4(Number(e.target.value))} className={inputCls} />
        </div>
        <div className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2">
          <span className="font-mono text-lg font-semibold text-fg">{fmt(r4)}%</span>
          <CopyButton text={`${fmt(r4)}%`} />
        </div>
      </Card>
    </div>
  );
}
