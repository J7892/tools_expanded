import { useState } from 'react';
import { Button, Card, CopyButton, StatCard } from '@/components/ui/primitives';

const money = (n: number) => `$${(Number.isFinite(n) ? n : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function TipCalculator() {
  const [bill, setBill] = useState(86.5);
  const [tipPct, setTipPct] = useState(18);
  const [people, setPeople] = useState(3);
  const [roundUp, setRoundUp] = useState(false);

  const safePeople = Math.max(1, Math.round(people));
  const rawTip = bill * (Math.max(0, tipPct) / 100);
  const rawTotal = bill + rawTip;
  const total = roundUp ? Math.ceil(rawTotal) : rawTotal;
  const effectiveTip = total - bill;
  const effectiveTipPct = bill > 0 ? (effectiveTip / bill) * 100 : 0;
  const perPerson = total / safePeople;
  const tipPerPerson = effectiveTip / safePeople;

  return (
    <div className="space-y-4">
      <Card className="space-y-4 p-4">
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <label className="space-y-1">
            <span className="font-medium text-muted">Bill Amount ($)</span>
            <input type="number" min={0} step={0.5} value={bill} onChange={(e) => setBill(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Tip (%)</span>
            <input type="number" min={0} max={100} step={1} value={tipPct} onChange={(e) => setTipPct(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Split Between (People)</span>
            <input type="number" min={1} max={100} value={people} onChange={(e) => setPeople(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[10, 15, 18, 20, 22, 25].map((pct) => (
              <Button key={pct} size="sm" variant={tipPct === pct ? 'primary' : 'secondary'} onClick={() => setTipPct(pct)}>
                {pct}%
              </Button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs text-fg cursor-pointer">
            <input type="checkbox" checked={roundUp} onChange={(e) => setRoundUp(e.target.checked)} className="rounded" />
            Round total up to nearest $1
          </label>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Per Person" value={money(perPerson)} sub={`${safePeople} ${safePeople === 1 ? 'person' : 'people'}`} />
        <StatCard label="Tip Per Person" value={money(tipPerPerson)} />
        <StatCard label="Total Tip" value={money(effectiveTip)} sub={`${effectiveTipPct.toFixed(1)}% effective`} />
        <StatCard label="Grand Total" value={money(total)} />
      </div>

      <Card className="flex items-center justify-between px-4 py-3 text-xs">
        <span className="text-muted">
          Split summary: {money(total)} ÷ {safePeople} = <strong className="text-fg">{money(perPerson)} each</strong>
        </span>
        <CopyButton text={`${money(perPerson)} per person (Total: ${money(total)}, Tip: ${money(effectiveTip)})`} label="Copy Split" />
      </Card>
    </div>
  );
}
