import { useMemo, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import {
  computeDescriptiveStats,
  computeLinearRegression,
  parseNumberList,
} from '@/lib/stats';
import { Button, Card, StatCard } from '@/components/ui/primitives';

const fmt = (n: number) => (Number.isFinite(n) ? Number(n.toPrecision(6)).toString() : '—');

export default function StatisticsCalculatorTool({ initialPreset }: ToolProps) {
  const [mode, setMode] = useState<'summary' | 'regression'>(
    (initialPreset?.mode as 'summary' | 'regression') ?? 'summary'
  );
  const [rawNums, setRawNums] = useState('12, 15, 18, 18, 21, 24, 29, 31, 35, 42, 48, 61');
  const [rawPairs, setRawPairs] = useState('1, 2.1\n2, 3.9\n3, 6.2\n4, 7.8\n5, 10.3\n6, 12.1');

  const nums = useMemo(() => parseNumberList(rawNums), [rawNums]);
  const stats = useMemo(() => computeDescriptiveStats(nums), [nums]);

  const histogram = useMemo(() => {
    if (!stats || stats.count < 2 || stats.range === 0) return [];
    const binCount = Math.min(12, Math.max(4, Math.ceil(Math.sqrt(stats.count))));
    const binSize = stats.range / binCount;
    const bins = Array.from({ length: binCount }, (_, i) => ({
      from: stats.min + i * binSize,
      to: stats.min + (i + 1) * binSize,
      count: 0,
    }));
    for (const v of stats.sorted) {
      const idx = Math.min(binCount - 1, Math.floor((v - stats.min) / binSize));
      bins[idx].count++;
    }
    return bins;
  }, [stats]);

  const regression = useMemo(() => {
    const xs: number[] = [];
    const ys: number[] = [];
    for (const line of rawPairs.split(/\r?\n/)) {
      const pair = parseNumberList(line);
      if (pair.length >= 2) {
        xs.push(pair[0]);
        ys.push(pair[1]);
      }
    }
    return computeLinearRegression(xs, ys);
  }, [rawPairs]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={mode === 'summary' ? 'primary' : 'secondary'}
          onClick={() => setMode('summary')}
        >
          Descriptive Statistics
        </Button>
        <Button
          size="sm"
          variant={mode === 'regression' ? 'primary' : 'secondary'}
          onClick={() => setMode('regression')}
        >
          Linear Regression (X, Y)
        </Button>
      </div>

      {mode === 'summary' ? (
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
              Numbers (comma, space, or newline separated)
            </div>
            <textarea
              value={rawNums}
              onChange={(e) => setRawNums(e.target.value)}
              rows={4}
              className="w-full resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"
            />
          </Card>

          {stats ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Count" value={stats.count} sub={`Sum: ${fmt(stats.sum)}`} />
                <StatCard label="Mean" value={fmt(stats.mean)} sub={`Median: ${fmt(stats.median)}`} />
                <StatCard
                  label="Std Dev (Sample)"
                  value={fmt(stats.stdDevSample)}
                  sub={`Pop: ${fmt(stats.stdDevPop)}`}
                />
                <StatCard
                  label="Min / Max"
                  value={`${fmt(stats.min)} – ${fmt(stats.max)}`}
                  sub={`Range: ${fmt(stats.range)}`}
                />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Card className="p-4">
                  <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                    Quartiles, Percentiles &amp; Shape
                  </h2>
                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    {[
                      ['Mode(s)', stats.modes.length ? stats.modes.map(fmt).join(', ') : 'None'],
                      ['Variance (Sample)', fmt(stats.varianceSample)],
                      ['Variance (Pop)', fmt(stats.variancePop)],
                      ['Q1 (25th)', fmt(stats.q1)],
                      ['Q3 (75th)', fmt(stats.q3)],
                      ['IQR (Q3 - Q1)', fmt(stats.iqr)],
                      ['P90 / P95 / P99', `${fmt(stats.p90)} / ${fmt(stats.p95)} / ${fmt(stats.p99)}`],
                      ['Skewness', fmt(stats.skewness)],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-lg border border-border bg-bg px-3 py-2">
                        <dt className="text-muted">{k}</dt>
                        <dd className="mt-0.5 font-mono font-semibold text-fg">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </Card>

                <Card className="p-4 flex flex-col justify-between">
                  <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                    Distribution Histogram
                  </h2>
                  {histogram.length > 0 ? (
                    <div className="flex h-44 items-end gap-1.5 pt-4">
                      {histogram.map((b, i) => {
                        const maxC = Math.max(...histogram.map((x) => x.count), 1);
                        const hPct = Math.max(4, (b.count / maxC) * 100);
                        return (
                          <div
                            key={i}
                            className="flex flex-1 flex-col items-center gap-1 h-full justify-end"
                            title={`${fmt(b.from)} to ${fmt(b.to)}: ${b.count}`}
                          >
                            <span className="font-mono text-[10px] text-muted">{b.count}</span>
                            <div
                              className="w-full rounded-t bg-accent/80 transition-all"
                              style={{ height: `${hPct}%` }}
                            />
                            <span className="truncate font-mono text-[9px] text-muted">
                              {fmt(b.from)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-muted">Add at least 2 distinct numbers to render a histogram.</p>
                  )}
                </Card>
              </div>
            </>
          ) : (
            <Card className="p-6 text-center text-sm text-muted">Enter numeric values above.</Card>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
              X, Y Pairs (one pair per line)
            </div>
            <textarea
              value={rawPairs}
              onChange={(e) => setRawPairs(e.target.value)}
              rows={6}
              className="w-full resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"
            />
          </Card>

          {regression ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard
                label="Equation"
                value={`y = ${fmt(regression.slope)}x ${regression.intercept >= 0 ? '+' : '-'} ${fmt(
                  Math.abs(regression.intercept)
                )}`}
              />
              <StatCard label="R² (Fit)" value={fmt(regression.rSquared)} />
              <StatCard label="Correlation (r)" value={fmt(regression.correlation)} />
              <StatCard label="Data Points (n)" value={regression.n} />
            </div>
          ) : (
            <Card className="p-6 text-center text-sm text-muted">
              Enter at least 2 valid X, Y pairs with varying X values.
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
