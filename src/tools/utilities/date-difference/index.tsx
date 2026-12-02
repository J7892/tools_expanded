import { useMemo, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { Button, Card, StatCard } from '@/components/ui/primitives';

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export default function DateDifferenceTool({ initialPreset }: ToolProps) {
  const today = isoDate(new Date());
  const nextMonth = isoDate(new Date(Date.now() + 30 * 86400_000));
  const [tab, setTab] = useState<'diff' | 'add'>((initialPreset?.tab as 'diff' | 'add') ?? 'diff');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(nextMonth);
  const [baseDate, setBaseDate] = useState(today);
  const [deltaDays, setDeltaDays] = useState(45);

  const diff = useMemo(() => {
    const a = new Date(`${startDate}T00:00:00Z`);
    const b = new Date(`${endDate}T00:00:00Z`);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
    const ms = b.getTime() - a.getTime();
    const totalDays = Math.round(ms / 86400_000);
    const [lo, hi] = a <= b ? [a, b] : [b, a];
    let weekdays = 0;
    const cur = new Date(lo);
    while (cur < hi) {
      const dow = cur.getUTCDay();
      if (dow !== 0 && dow !== 6) weekdays++;
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return {
      totalDays,
      absDays: Math.abs(totalDays),
      weeks: Math.floor(Math.abs(totalDays) / 7),
      remDays: Math.abs(totalDays) % 7,
      weekdays,
      weekendDays: Math.abs(totalDays) - weekdays,
    };
  }, [startDate, endDate]);

  const addedDate = useMemo(() => {
    const d = new Date(`${baseDate}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return null;
    d.setUTCDate(d.getUTCDate() + deltaDays);
    return d;
  }, [baseDate, deltaDays]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button size="sm" variant={tab === 'diff' ? 'primary' : 'secondary'} onClick={() => setTab('diff')}>
          Between Two Dates
        </Button>
        <Button size="sm" variant={tab === 'add' ? 'primary' : 'secondary'} onClick={() => setTab('add')}>
          Add / Subtract Days
        </Button>
      </div>

      {tab === 'diff' ? (
        <div className="space-y-4">
          <Card className="grid gap-4 p-4 sm:grid-cols-2 text-xs">
            <label className="space-y-1">
              <span className="font-medium text-muted">Start Date</span>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-muted">End Date</span>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
            </label>
          </Card>

          {diff && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard label="Total Days" value={diff.totalDays.toLocaleString()} sub={`${(diff.absDays * 24).toLocaleString()} hours`} />
              <StatCard label="Weeks + Days" value={`${diff.weeks}w ${diff.remDays}d`} />
              <StatCard label="Business Days" value={diff.weekdays.toLocaleString()} sub="Mon–Fri" />
              <StatCard label="Weekend Days" value={diff.weekendDays.toLocaleString()} sub="Sat–Sun" />
            </div>
          )}
        </div>
      ) : (
        <Card className="p-4 space-y-4 text-xs">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="font-medium text-muted">Starting Date</span>
              <input type="date" value={baseDate} onChange={(e) => setBaseDate(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-muted">Days to Add (negative to subtract)</span>
              <input type="number" value={deltaDays} onChange={(e) => setDeltaDays(Number(e.target.value) || 0)} className="h-10 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
            </label>
          </div>
          {addedDate && (
            <StatCard
              label="Result Date"
              value={isoDate(addedDate)}
              sub={addedDate.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}
            />
          )}
        </Card>
      )}
    </div>
  );
}
