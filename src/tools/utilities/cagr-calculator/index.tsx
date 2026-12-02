import { useState } from 'react';
import { Card, CopyButton, StatCard } from '@/components/ui/primitives';

const money = (n: number) => `$${(Number.isFinite(n) ? n : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function CagrCalculator() {
  const [startVal, setStartVal] = useState(10000);
  const [endVal, setEndVal] = useState(25000);
  const [years, setYears] = useState(5);
  const [projectYears, setProjectYears] = useState(5);

  const valid = startVal > 0 && endVal > 0 && years > 0;
  const cagr = valid ? (Math.pow(endVal / startVal, 1 / years) - 1) * 100 : NaN;
  const totalGrowthPct = startVal > 0 ? ((endVal - startVal) / startVal) * 100 : NaN;
  const multiple = startVal > 0 ? endVal / startVal : NaN;
  const projected = valid ? endVal * Math.pow(1 + cagr / 100, projectYears) : NaN;

  return (
    <div className="space-y-4">
      <Card className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
        <label className="space-y-1">
          <span className="font-medium text-muted">Beginning Value ($)</span>
          <input type="number" min={0.01} step={100} value={startVal} onChange={(e) => setStartVal(Number(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Ending Value ($)</span>
          <input type="number" min={0.01} step={100} value={endVal} onChange={(e) => setEndVal(Number(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Duration (Years)</span>
          <input type="number" min={0.1} step={0.5} value={years} onChange={(e) => setYears(Number(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Project Forward (Years)</span>
          <input type="number" min={1} max={50} value={projectYears} onChange={(e) => setProjectYears(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="CAGR" value={Number.isFinite(cagr) ? `${cagr.toFixed(2)}%` : '—'} sub="Annualized rate" />
        <StatCard label="Total Return" value={Number.isFinite(totalGrowthPct) ? `${totalGrowthPct >= 0 ? '+' : ''}${totalGrowthPct.toFixed(1)}%` : '—'} sub={money(endVal - startVal)} />
        <StatCard label="Multiple" value={Number.isFinite(multiple) ? `${multiple.toFixed(2)}×` : '—'} />
        <StatCard label={`Value in +${projectYears} Yrs`} value={Number.isFinite(projected) ? money(projected) : '—'} sub="At same CAGR" />
      </div>

      <Card className="flex items-center justify-between px-4 py-3 text-xs">
        <span className="font-mono text-muted">
          CAGR = (End / Start)^(1 / Years) − 1 = <strong className="text-fg">{Number.isFinite(cagr) ? `${cagr.toFixed(4)}%` : '—'}</strong>
        </span>
        <CopyButton text={Number.isFinite(cagr) ? `${cagr.toFixed(2)}%` : ''} label="Copy CAGR" />
      </Card>
    </div>
  );
}
