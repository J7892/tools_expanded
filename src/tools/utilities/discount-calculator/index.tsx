import { useState } from 'react';
import { Card, CopyButton, StatCard } from '@/components/ui/primitives';

const money = (n: number) => `$${(Number.isFinite(n) ? n : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function DiscountCalculator() {
  const [price, setPrice] = useState(129.99);
  const [discount1, setDiscount1] = useState(25);
  const [discount2, setDiscount2] = useState(0);
  const [taxRate, setTaxRate] = useState(8.25);

  const afterFirst = price * (1 - Math.max(0, Math.min(100, discount1)) / 100);
  const discountedSubtotal = afterFirst * (1 - Math.max(0, Math.min(100, discount2)) / 100);
  const totalSaved = price - discountedSubtotal;
  const effectivePct = price > 0 ? (totalSaved / price) * 100 : 0;
  const taxAmt = discountedSubtotal * (Math.max(0, taxRate) / 100);
  const finalTotal = discountedSubtotal + taxAmt;

  return (
    <div className="space-y-4">
      <Card className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
        <label className="space-y-1">
          <span className="font-medium text-muted">Original Price ($)</span>
          <input type="number" min={0} step={0.01} value={price} onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Discount (%)</span>
          <input type="number" min={0} max={100} step={1} value={discount1} onChange={(e) => setDiscount1(Number(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Extra Stacked Discount (%)</span>
          <input type="number" min={0} max={100} step={1} value={discount2} onChange={(e) => setDiscount2(Number(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Sales Tax (%)</span>
          <input type="number" min={0} max={50} step={0.25} value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Final Price (incl. Tax)" value={money(finalTotal)} sub={`Subtotal: ${money(discountedSubtotal)}`} />
        <StatCard label="You Save" value={money(totalSaved)} sub={`${effectivePct.toFixed(1)}% effective off`} />
        <StatCard label="Sales Tax" value={money(taxAmt)} sub={`at ${taxRate}%`} />
        <StatCard label="Original Price" value={money(price)} />
      </div>

      <Card className="flex items-center justify-between px-4 py-3 text-xs">
        <span className="text-muted">
          Summary: {money(price)} − {effectivePct.toFixed(1)}% ({money(totalSaved)}) + {money(taxAmt)} tax = <strong className="text-fg">{money(finalTotal)}</strong>
        </span>
        <CopyButton text={money(finalTotal)} label="Copy Final" />
      </Card>
    </div>
  );
}
