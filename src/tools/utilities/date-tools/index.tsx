import { useMemo, useState } from 'react';
import { Button, Card, CopyButton, StatCard } from '@/components/ui/primitives';

function isoWeekInfo(d: Date) {
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400_000 + 1) / 7);
  const startOfYear = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((d.getTime() - startOfYear.getTime()) / 86400_000) + 1;
  const y = d.getUTCFullYear();
  const isLeap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  return { weekNo, isoYear: date.getUTCFullYear(), dayOfYear, isLeap };
}

export default function DateTools() {
  const [epochSec, setEpochSec] = useState(() => Math.floor(Date.now() / 1000));
  const [isoInput, setIsoInput] = useState(() => new Date().toISOString());

  const dateObj = useMemo(() => new Date(epochSec * 1000), [epochSec]);
  const info = useMemo(() => isoWeekInfo(dateObj), [dateObj]);

  const setNow = () => {
    const now = new Date();
    setEpochSec(Math.floor(now.getTime() / 1000));
    setIsoInput(now.toISOString());
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="ISO Week" value={`W${String(info.weekNo).padStart(2, '0')}`} sub={`${info.isoYear}-W${String(info.weekNo).padStart(2, '0')}`} />
        <StatCard label="Day of Year" value={`${info.dayOfYear} / ${info.isLeap ? 366 : 365}`} />
        <StatCard label="Leap Year" value={info.isLeap ? 'Yes' : 'No'} />
        <StatCard label="Weekday (UTC)" value={dateObj.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })} />
      </div>

      <Card className="p-4 space-y-4 text-xs">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="font-medium text-muted">Unix Epoch (seconds)</span>
            <div className="flex gap-2">
              <input
                type="number"
                value={epochSec}
                onChange={(e) => {
                  const s = Number(e.target.value) || 0;
                  setEpochSec(s);
                  const d = new Date(s * 1000);
                  if (!Number.isNaN(d.getTime())) setIsoInput(d.toISOString());
                }}
                className="h-9 flex-1 rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg"
              />
              <CopyButton text={String(epochSec)} />
            </div>
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">ISO 8601 / Date String</span>
            <div className="flex gap-2">
              <input
                value={isoInput}
                onChange={(e) => {
                  setIsoInput(e.target.value);
                  const ms = Date.parse(e.target.value);
                  if (Number.isFinite(ms)) setEpochSec(Math.floor(ms / 1000));
                }}
                className="h-9 flex-1 rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg"
              />
              <CopyButton text={dateObj.toISOString()} />
            </div>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="font-mono text-muted">
            UTC: <span className="text-fg">{dateObj.toUTCString()}</span> · Milliseconds:{' '}
            <span className="text-fg">{epochSec * 1000}</span>
          </div>
          <Button size="sm" variant="primary" onClick={setNow}>
            Set to Now
          </Button>
        </div>
      </Card>
    </div>
  );
}
