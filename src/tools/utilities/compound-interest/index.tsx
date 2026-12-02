import { useMemo, useState } from 'react';
import { Card, StatCard } from '@/components/ui/primitives';

const money = (n: number) => `$${(Number.isFinite(n) ? n : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

interface YearPoint {
  year: number;
  contributed: number;
  interest: number;
  total: number;
}

export default function CompoundInterestCalculator() {
  const [initial, setInitial] = useState(10000);
  const [monthly, setMonthly] = useState(500);
  const [rate, setRate] = useState(7.5);
  const [years, setYears] = useState(20);
  const [freq, setFreq] = useState<1 | 4 | 12 | 365>(12);

  const schedule = useMemo(() => {
    const points: YearPoint[] = [];
    const r = Math.max(0, rate) / 100;
    let balance = initial;
    let totalContrib = initial;

    for (let y = 1; y <= years; y++) {
      // Simulate monthly steps with effective monthly rate derived from chosen compounding frequency
      const effMonthlyRate = Math.pow(1 + r / freq, freq / 12) - 1;
      for (let m = 0; m < 12; m++) {
        balance = balance * (1 + effMonthlyRate) + monthly;
        totalContrib += monthly;
      }
      points.push({
        year: y,
        contributed: totalContrib,
        interest: Math.max(0, balance - totalContrib),
        total: balance,
      });
    }
    return points;
  }, [initial, monthly, rate, years, freq]);

  const final = schedule[schedule.length - 1] ?? { contributed: initial, interest: 0, total: initial };
  const maxVal = Math.max(1, final.total);

  return (
    <div className="space-y-4">
      <Card className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5 text-xs">
        <label className="space-y-1">
          <span className="font-medium text-muted">Initial Principal ($)</span>
          <input type="number" min={0} step={500} value={initial} onChange={(e) => setInitial(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Monthly Deposit ($)</span>
          <input type="number" min={0} step={50} value={monthly} onChange={(e) => setMonthly(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Annual Rate (%)</span>
          <input type="number" min={0} max={100} step={0.25} value={rate} onChange={(e) => setRate(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Years</span>
          <input type="number" min={1} max={60} value={years} onChange={(e) => setYears(Math.max(1, Math.min(60, Number(e.target.value) || 1)))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Compounding</span>
          <select value={freq} onChange={(e) => setFreq(Number(e.target.value) as 1 | 4 | 12 | 365)} className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg">
            <option value={1}>Annually (1×/yr)</option>
            <option value={4}>Quarterly (4×/yr)</option>
            <option value={12}>Monthly (12×/yr)</option>
            <option value={365}>Daily (365×/yr)</option>
          </select>
        </label>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Future Value" value={money(final.total)} />
        <StatCard label="Total Contributed" value={money(final.contributed)} sub={`${((final.contributed / maxVal) * 100).toFixed(1)}% of total`} />
        <StatCard label="Compound Interest Earned" value={money(final.interest)} sub={`${((final.interest / maxVal) * 100).toFixed(1)}% of total`} />
      </div>

      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-muted">Growth Breakdown by Year</span>
          <div className="flex items-center gap-3 text-[11px] text-muted">
            <span className="flex items-center gap-1"><span className="inline-block size-2.5 rounded-xs bg-accent" /> Contributions</span>
            <span className="flex items-center gap-1"><span className="inline-block size-2.5 rounded-xs bg-emerald-500" /> Interest</span>
          </div>
        </div>
        <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
          {schedule.map((pt) => (
            <div key={pt.year} className="grid grid-cols-[52px_1fr_110px] items-center gap-2 text-xs font-mono">
              <span className="text-muted">Yr {pt.year}</span>
              <div className="flex h-4 w-full overflow-hidden rounded-sm bg-surface-2">
                <div className="bg-accent" style={{ width: `${(pt.contributed / maxVal) * 100}%` }} />
                <div className="bg-emerald-500" style={{ width: `${(pt.interest / maxVal) * 100}%` }} />
              </div>
              <span className="text-right text-fg">{money(pt.total)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
