import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

function secureInt(min: number, max: number): number {
  const span = max - min + 1;
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return min + (arr[0] % Math.max(1, span));
}

export default function RandomGeneratorTool({ initialPreset }: ToolProps) {
  const [tab, setTab] = useState<'numbers' | 'picker' | 'dice'>(
    (initialPreset?.tab as 'numbers' | 'picker' | 'dice') ?? 'numbers'
  );
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(5);
  const [unique, setUnique] = useState(true);
  const [nums, setNums] = useState<number[]>(() => Array.from({ length: 5 }, () => secureInt(1, 100)));

  const [listText, setListText] = useState('Alice\nBob\nCarol\nDave\nEve');
  const [picked, setPicked] = useState<string | null>(null);

  const [diceSides, setDiceSides] = useState(6);
  const [diceCount, setDiceCount] = useState(2);
  const [rolls, setRolls] = useState<number[]>([4, 6]);

  const rollNumbers = () => {
    const lo = Math.min(min, max);
    const hi = Math.max(min, max);
    const out: number[] = [];
    const seen = new Set<number>();
    const target = unique ? Math.min(count, hi - lo + 1) : count;
    let guard = 0;
    while (out.length < target && guard < target * 20) {
      guard++;
      const v = secureInt(lo, hi);
      if (unique && seen.has(v)) continue;
      seen.add(v);
      out.push(v);
    }
    setNums(out);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {[
          { id: 'numbers', label: 'Random Numbers' },
          { id: 'picker', label: 'List Picker' },
          { id: 'dice', label: 'Dice & Coin' },
        ].map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={tab === t.id ? 'primary' : 'secondary'}
            onClick={() => setTab(t.id as typeof tab)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {tab === 'numbers' && (
        <Card className="p-4 space-y-4 text-xs">
          <div className="flex flex-wrap items-end gap-3">
            <label className="space-y-1">
              <span className="text-muted">Min</span>
              <input type="number" value={min} onChange={(e) => setMin(Number(e.target.value) || 0)} className="h-9 w-24 rounded-lg border border-border bg-bg px-2.5 font-mono text-fg" />
            </label>
            <label className="space-y-1">
              <span className="text-muted">Max</span>
              <input type="number" value={max} onChange={(e) => setMax(Number(e.target.value) || 100)} className="h-9 w-24 rounded-lg border border-border bg-bg px-2.5 font-mono text-fg" />
            </label>
            <label className="space-y-1">
              <span className="text-muted">Count</span>
              <input type="number" min={1} max={1000} value={count} onChange={(e) => setCount(Math.max(1, Math.min(1000, Number(e.target.value) || 1)))} className="h-9 w-20 rounded-lg border border-border bg-bg px-2.5 font-mono text-fg" />
            </label>
            <label className="flex h-9 items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} className="accent-accent" />
              <span>Unique</span>
            </label>
            <Button variant="primary" size="sm" className="h-9" onClick={rollNumbers}>
              <RefreshCw className="size-3.5" />
              Generate
            </Button>
            <CopyButton text={nums.join(', ')} className="h-9 ml-auto" />
          </div>
          <div className="flex flex-wrap gap-2">
            {nums.map((n, i) => (
              <span key={i} className="rounded-lg border border-border bg-surface-2 px-3 py-1.5 font-mono text-base font-bold text-fg">
                {n}
              </span>
            ))}
          </div>
        </Card>
      )}

      {tab === 'picker' && (
        <Card className="p-4 space-y-3 text-xs">
          <textarea
            value={listText}
            onChange={(e) => setListText(e.target.value)}
            rows={6}
            placeholder="One item per line…"
            className="w-full rounded-lg border border-border bg-bg p-3 font-mono text-xs text-fg"
          />
          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              onClick={() => {
                const items = listText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
                if (items.length) setPicked(items[secureInt(0, items.length - 1)]);
              }}
            >
              Pick Random Item
            </Button>
            {picked && (
              <span className="rounded-lg bg-accent/15 px-3 py-1.5 font-mono text-sm font-bold text-accent">
                Winner: {picked}
              </span>
            )}
          </div>
        </Card>
      )}

      {tab === 'dice' && (
        <Card className="p-4 space-y-4 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: 'Coin (d2)', s: 2 },
              { label: 'd4', s: 4 },
              { label: 'd6', s: 6 },
              { label: 'd8', s: 8 },
              { label: 'd10', s: 10 },
              { label: 'd12', s: 12 },
              { label: 'd20', s: 20 },
              { label: 'd100', s: 100 },
            ].map((d) => (
              <Button key={d.s} size="sm" variant={diceSides === d.s ? 'primary' : 'secondary'} onClick={() => setDiceSides(d.s)}>
                {d.label}
              </Button>
            ))}
            <input
              type="number"
              min={1}
              max={20}
              value={diceCount}
              onChange={(e) => setDiceCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
              className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
            <Button
              variant="primary"
              size="sm"
              onClick={() => setRolls(Array.from({ length: diceCount }, () => secureInt(1, diceSides)))}
            >
              Roll
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {rolls.map((r, i) => (
              <span key={i} className="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-2 font-mono text-lg font-bold text-fg">
                {diceSides === 2 ? (r === 1 ? 'H' : 'T') : r}
              </span>
            ))}
            {diceSides > 2 && (
              <span className="ml-2 font-mono text-sm text-muted">
                Sum: <strong className="text-fg">{rolls.reduce((a, b) => a + b, 0)}</strong>
              </span>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
