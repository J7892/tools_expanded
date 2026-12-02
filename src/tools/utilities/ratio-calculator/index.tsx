import { useState } from 'react';
import { Card, CopyButton, StatCard } from '@/components/ui/primitives';

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export default function RatioCalculator() {
  const [a, setA] = useState(1920);
  const [b, setB] = useState(1080);
  const [c, setC] = useState(1280);
  const [solveFor, setSolveFor] = useState<'d' | 'c'>('d');
  const [dInput, setDInput] = useState(720);

  const intReady = Number.isInteger(a) && Number.isInteger(b) && a > 0 && b > 0;
  const g = intReady ? gcd(a, b) : 1;
  const simpA = intReady ? a / g : a;
  const simpB = intReady ? b / g : b;
  const decimal = b !== 0 ? a / b : NaN;

  const solvedD = a !== 0 ? (b * c) / a : NaN;
  const solvedC = b !== 0 ? (a * dInput) / b : NaN;

  const fmt = (n: number) => (Number.isFinite(n) ? Number(n.toFixed(4)).toString() : '—');

  return (
    <div className="space-y-4">
      <Card className="space-y-4 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted">Simplify Ratio (A : B)</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Value A</span>
            <input type="number" value={a} onChange={(e) => setA(Number(e.target.value))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Value B</span>
            <input type="number" value={b} onChange={(e) => setB(Number(e.target.value))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard label="Simplified Ratio" value={`${fmt(simpA)} : ${fmt(simpB)}`} sub={intReady ? `GCD = ${g}` : 'Decimal inputs'} />
          <StatCard label="Decimal (A / B)" value={fmt(decimal)} sub={`${fmt(decimal)} : 1`} />
          <StatCard label="Percentage Split" value={a + b !== 0 ? `${((a / (a + b)) * 100).toFixed(1)}% / ${((b / (a + b)) * 100).toFixed(1)}%` : '—'} />
        </div>
      </Card>

      <Card className="space-y-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Solve Proportion (A : B = C : D)</div>
          <div className="inline-flex rounded-lg border border-border bg-bg p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setSolveFor('d')}
              className={`rounded-md px-2.5 py-1 cursor-pointer ${solveFor === 'd' ? 'bg-accent text-accent-fg' : 'text-muted'}`}
            >
              Solve for D
            </button>
            <button
              type="button"
              onClick={() => setSolveFor('c')}
              className={`rounded-md px-2.5 py-1 cursor-pointer ${solveFor === 'c' ? 'bg-accent text-accent-fg' : 'text-muted'}`}
            >
              Solve for C
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
          <span className="rounded-lg border border-border bg-surface-2 px-3 py-1.5">{a}</span>
          <span>:</span>
          <span className="rounded-lg border border-border bg-surface-2 px-3 py-1.5">{b}</span>
          <span className="px-1">=</span>
          {solveFor === 'd' ? (
            <>
              <input type="number" value={c} onChange={(e) => setC(Number(e.target.value))} className="h-9 w-28 rounded-lg border border-border bg-bg px-2.5 text-fg" />
              <span>:</span>
              <span className="rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 font-semibold text-accent">
                {fmt(solvedD)}
              </span>
              <CopyButton text={fmt(solvedD)} />
            </>
          ) : (
            <>
              <span className="rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 font-semibold text-accent">
                {fmt(solvedC)}
              </span>
              <span>:</span>
              <input type="number" value={dInput} onChange={(e) => setDInput(Number(e.target.value))} className="h-9 w-28 rounded-lg border border-border bg-bg px-2.5 text-fg" />
              <CopyButton text={fmt(solvedC)} />
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
