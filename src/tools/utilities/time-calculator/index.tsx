import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Card, StatCard } from '@/components/ui/primitives';

interface Row {
  sign: 1 | -1;
  h: number;
  m: number;
  s: number;
}

export default function TimeCalculatorTool() {
  const [rows, setRows] = useState<Row[]>([
    { sign: 1, h: 1, m: 45, s: 30 },
    { sign: 1, h: 2, m: 20, s: 15 },
  ]);

  const totalSec = useMemo(
    () => rows.reduce((sum, r) => sum + r.sign * (r.h * 3600 + r.m * 60 + r.s), 0),
    [rows]
  );

  const abs = Math.abs(totalSec);
  const hh = Math.floor(abs / 3600);
  const mm = Math.floor((abs % 3600) / 60);
  const ss = abs % 60;
  const formatted = `${totalSec < 0 ? '-' : ''}${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;

  const update = (idx: number, patch: Partial<Row>) => {
    setRows((p) => p.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total (HH:MM:SS)" value={formatted} />
        <StatCard label="Decimal Hours" value={(totalSec / 3600).toFixed(3)} />
        <StatCard label="Total Minutes" value={(totalSec / 60).toFixed(2)} />
        <StatCard label="Total Seconds" value={totalSec.toLocaleString()} />
      </div>

      <Card className="p-4 space-y-3 text-xs">
        {rows.map((r, idx) => (
          <div key={idx} className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={r.sign === 1 ? 'primary' : 'danger'}
              onClick={() => update(idx, { sign: r.sign === 1 ? -1 : 1 })}
              className="w-10 font-mono"
            >
              {r.sign === 1 ? '+' : '−'}
            </Button>
            <input type="number" min={0} value={r.h} onChange={(e) => update(idx, { h: Math.max(0, Number(e.target.value) || 0) })} className="h-9 w-20 rounded-lg border border-border bg-bg px-2 font-mono text-fg" />
            <span className="text-muted">h</span>
            <input type="number" min={0} value={r.m} onChange={(e) => update(idx, { m: Math.max(0, Number(e.target.value) || 0) })} className="h-9 w-20 rounded-lg border border-border bg-bg px-2 font-mono text-fg" />
            <span className="text-muted">m</span>
            <input type="number" min={0} value={r.s} onChange={(e) => update(idx, { s: Math.max(0, Number(e.target.value) || 0) })} className="h-9 w-20 rounded-lg border border-border bg-bg px-2 font-mono text-fg" />
            <span className="text-muted">s</span>
            {rows.length > 1 && (
              <Button size="sm" variant="ghost" onClick={() => setRows((p) => p.filter((_, i) => i !== idx))}>
                <Trash2 className="size-3.5" />
              </Button>
            )}
          </div>
        ))}
        <Button size="sm" onClick={() => setRows((p) => [...p, { sign: 1, h: 0, m: 30, s: 0 }])}>
          <Plus className="size-3.5" />
          Add Duration Row
        </Button>
      </Card>
    </div>
  );
}
