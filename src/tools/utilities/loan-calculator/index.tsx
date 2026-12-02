import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { Button, Card, StatCard } from '@/components/ui/primitives';
import { downloadText } from '@/lib/handoff';
import type { ToolProps } from '@/registry/types';

const money = (n: number) => `$${(Number.isFinite(n) ? n : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

interface AmortRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export default function LoanCalculator({ initialPreset }: ToolProps) {
  const [principal, setPrincipal] = useState(Number(initialPreset?.principal) || 300000);
  const [apr, setApr] = useState(Number(initialPreset?.apr) || 6.5);
  const [years, setYears] = useState(Number(initialPreset?.years) || 30);
  const [extraMonthly, setExtraMonthly] = useState(0);
  const [viewMode, setViewMode] = useState<'yearly' | 'monthly'>('yearly');

  const calc = useMemo(() => {
    const n = Math.max(1, Math.round(years * 12));
    const r = Math.max(0, apr) / 100 / 12;
    const basePayment = r === 0 ? principal / n : (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    const rows: AmortRow[] = [];
    let bal = principal;
    let totalInterest = 0;
    let month = 0;

    while (bal > 0.005 && month < n + 1200) {
      month++;
      const interest = bal * r;
      const targetPay = basePayment + Math.max(0, extraMonthly);
      const prin = Math.min(bal, Math.max(0, targetPay - interest));
      const actualPay = prin + interest;
      bal = Math.max(0, bal - prin);
      totalInterest += interest;
      rows.push({ month, payment: actualPay, principal: prin, interest, balance: bal });
      if (prin === 0 && bal > 0) break;
    }

    const yearly: Array<{ year: number; principal: number; interest: number; balance: number }> = [];
    for (let i = 0; i < rows.length; i += 12) {
      const slice = rows.slice(i, i + 12);
      yearly.push({
        year: Math.floor(i / 12) + 1,
        principal: slice.reduce((s, x) => s + x.principal, 0),
        interest: slice.reduce((s, x) => s + x.interest, 0),
        balance: slice[slice.length - 1].balance,
      });
    }

    return {
      monthlyPayment: basePayment,
      totalInterest,
      totalPaid: principal + totalInterest,
      monthsToPayoff: rows.length,
      rows,
      yearly,
    };
  }, [principal, apr, years, extraMonthly]);

  const exportCsv = () => {
    const header = 'Month,Payment,Principal,Interest,Remaining Balance';
    const lines = calc.rows.map(
      (r) => `${r.month},${r.payment.toFixed(2)},${r.principal.toFixed(2)},${r.interest.toFixed(2)},${r.balance.toFixed(2)}`
    );
    downloadText([header, ...lines].join('\n'), 'amortization-schedule.csv', 'text/csv;charset=utf-8');
  };

  const principalShare = calc.totalPaid > 0 ? (principal / calc.totalPaid) * 100 : 100;

  return (
    <div className="space-y-4">
      <Card className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
        <label className="space-y-1">
          <span className="font-medium text-muted">Loan Amount ($)</span>
          <input type="number" min={100} step={1000} value={principal} onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Annual Interest Rate (APR %)</span>
          <input type="number" min={0} max={50} step={0.125} value={apr} onChange={(e) => setApr(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Term (Years)</span>
          <input type="number" min={1} max={50} value={years} onChange={(e) => setYears(Math.max(1, Math.min(50, Number(e.target.value) || 1)))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Extra Monthly Principal ($)</span>
          <input type="number" min={0} step={50} value={extraMonthly} onChange={(e) => setExtraMonthly(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Monthly Payment" value={money(calc.monthlyPayment)} sub={extraMonthly > 0 ? `+ ${money(extraMonthly)} extra` : 'Principal & Interest'} />
        <StatCard label="Total Interest" value={money(calc.totalInterest)} sub={`${(100 - principalShare).toFixed(1)}% of total`} />
        <StatCard label="Total Cost" value={money(calc.totalPaid)} />
        <StatCard label="Payoff Duration" value={`${(calc.monthsToPayoff / 12).toFixed(1)} yrs`} sub={`${calc.monthsToPayoff} payments`} />
      </div>

      <Card className="p-4 space-y-2">
        <div className="flex justify-between text-xs text-muted">
          <span>Principal ({principalShare.toFixed(1)}%)</span>
          <span>Interest ({(100 - principalShare).toFixed(1)}%)</span>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-2">
          <div className="bg-accent" style={{ width: `${principalShare}%` }} />
          <div className="bg-amber-500" style={{ width: `${100 - principalShare}%` }} />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <div className="inline-flex rounded-lg border border-border bg-bg p-0.5 text-xs">
            <button type="button" onClick={() => setViewMode('yearly')} className={`rounded-md px-2.5 py-1 cursor-pointer ${viewMode === 'yearly' ? 'bg-accent text-accent-fg' : 'text-muted'}`}>
              Yearly Summary
            </button>
            <button type="button" onClick={() => setViewMode('monthly')} className={`rounded-md px-2.5 py-1 cursor-pointer ${viewMode === 'monthly' ? 'bg-accent text-accent-fg' : 'text-muted'}`}>
              Monthly ({calc.rows.length})
            </button>
          </div>
          <Button size="sm" variant="secondary" onClick={exportCsv}>
            <Download className="size-3.5" /> Export CSV
          </Button>
        </div>

        <div className="max-h-80 overflow-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="sticky top-0 bg-surface-2 text-[11px] uppercase text-muted">
              <tr>
                <th className="px-4 py-2">{viewMode === 'yearly' ? 'Year' : 'Month'}</th>
                <th className="px-4 py-2 text-right">Principal</th>
                <th className="px-4 py-2 text-right">Interest</th>
                <th className="px-4 py-2 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {viewMode === 'yearly'
                ? calc.yearly.map((y) => (
                    <tr key={y.year}>
                      <td className="px-4 py-2 font-medium">Year {y.year}</td>
                      <td className="px-4 py-2 text-right">{money(y.principal)}</td>
                      <td className="px-4 py-2 text-right text-amber-600 dark:text-amber-400">{money(y.interest)}</td>
                      <td className="px-4 py-2 text-right">{money(y.balance)}</td>
                    </tr>
                  ))
                : calc.rows.slice(0, 600).map((r) => (
                    <tr key={r.month}>
                      <td className="px-4 py-2 font-medium">#{r.month}</td>
                      <td className="px-4 py-2 text-right">{money(r.principal)}</td>
                      <td className="px-4 py-2 text-right text-amber-600 dark:text-amber-400">{money(r.interest)}</td>
                      <td className="px-4 py-2 text-right">{money(r.balance)}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
