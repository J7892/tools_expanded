import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Card, CopyButton } from '@/components/ui/primitives';
import { evaluateMathExpression } from '@/lib/math-expr';

interface HistoryItem {
  expr: string;
  result: string;
  mode: 'deg' | 'rad';
}

const KEYPAD: Array<Array<{ label: string; insert: string; kind?: 'fn' | 'op' | 'num' | 'action' }>> = [
  [
    { label: 'sin', insert: 'sin(', kind: 'fn' },
    { label: 'cos', insert: 'cos(', kind: 'fn' },
    { label: 'tan', insert: 'tan(', kind: 'fn' },
    { label: 'ln', insert: 'ln(', kind: 'fn' },
    { label: 'log', insert: 'log(', kind: 'fn' },
  ],
  [
    { label: 'asin', insert: 'asin(', kind: 'fn' },
    { label: 'acos', insert: 'acos(', kind: 'fn' },
    { label: 'atan', insert: 'atan(', kind: 'fn' },
    { label: '√', insert: 'sqrt(', kind: 'fn' },
    { label: 'xʸ', insert: '^', kind: 'op' },
  ],
  [
    { label: '(', insert: '(', kind: 'op' },
    { label: ')', insert: ')', kind: 'op' },
    { label: 'n!', insert: '!', kind: 'op' },
    { label: 'π', insert: 'pi', kind: 'fn' },
    { label: 'e', insert: 'e', kind: 'fn' },
  ],
  [
    { label: '7', insert: '7', kind: 'num' },
    { label: '8', insert: '8', kind: 'num' },
    { label: '9', insert: '9', kind: 'num' },
    { label: '÷', insert: '/', kind: 'op' },
    { label: '⌫', insert: 'BACK', kind: 'action' },
  ],
  [
    { label: '4', insert: '4', kind: 'num' },
    { label: '5', insert: '5', kind: 'num' },
    { label: '6', insert: '6', kind: 'num' },
    { label: '×', insert: '*', kind: 'op' },
    { label: '%', insert: '%', kind: 'op' },
  ],
  [
    { label: '1', insert: '1', kind: 'num' },
    { label: '2', insert: '2', kind: 'num' },
    { label: '3', insert: '3', kind: 'num' },
    { label: '−', insert: '-', kind: 'op' },
    { label: 'C', insert: 'CLEAR', kind: 'action' },
  ],
  [
    { label: '0', insert: '0', kind: 'num' },
    { label: '.', insert: '.', kind: 'num' },
    { label: 'exp', insert: 'exp(', kind: 'fn' },
    { label: '+', insert: '+', kind: 'op' },
    { label: '=', insert: 'EVAL', kind: 'action' },
  ],
];

function formatNum(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  if (Math.abs(n) < 1e-12 && n !== 0) return n.toExponential(6);
  if (Math.abs(n) >= 1e12) return n.toExponential(6);
  return Number(n.toPrecision(12)).toString();
}

export default function ScientificCalculator() {
  const [expr, setExpr] = useState('sin(30) + sqrt(144) * 2');
  const [angleMode, setAngleMode] = useState<'deg' | 'rad'>('deg');
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const preview = useMemo(() => {
    if (!expr.trim()) return { ok: true as const, value: '0' };
    try {
      const val = evaluateMathExpression(expr, angleMode);
      return { ok: true as const, value: formatNum(val) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : 'Invalid expression' };
    }
  }, [expr, angleMode]);

  const commit = () => {
    if (!expr.trim() || !preview.ok) return;
    setHistory((h) => [{ expr, result: preview.value, mode: angleMode }, ...h].slice(0, 25));
    setExpr(preview.value);
  };

  const handleKey = (insert: string) => {
    if (insert === 'CLEAR') {
      setExpr('');
      return;
    }
    if (insert === 'BACK') {
      setExpr((s) => s.slice(0, -1));
      return;
    }
    if (insert === 'EVAL') {
      commit();
      return;
    }
    setExpr((s) => s + insert);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
      <Card className="space-y-4 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-border bg-bg p-0.5 text-xs">
            {(['deg', 'rad'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setAngleMode(m)}
                className={`rounded-md px-3 py-1 font-medium uppercase cursor-pointer ${
                  angleMode === m ? 'bg-accent text-accent-fg' : 'text-muted hover:text-fg'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <CopyButton text={preview.ok ? preview.value : ''} label="Copy Result" />
        </div>

        <div className="rounded-xl border border-border bg-bg p-3 space-y-2">
          <input
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commit();
              }
            }}
            placeholder="Enter expression, e.g. (5! + cos(60)) / 3"
            className="w-full bg-transparent font-mono text-base text-fg focus:outline-none"
          />
          <div className="flex items-center justify-between border-t border-border pt-2">
            <span className="text-[11px] uppercase tracking-wider text-muted">Live Result</span>
            {preview.ok ? (
              <span className="font-mono text-xl font-semibold text-fg">{preview.value}</span>
            ) : (
              <span className="text-xs text-danger">{preview.error}</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {KEYPAD.flat().map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => handleKey(btn.insert)}
              className={`h-10 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                btn.insert === 'EVAL'
                  ? 'border-accent bg-accent text-accent-fg hover:bg-accent/90'
                  : btn.kind === 'num'
                  ? 'border-border bg-surface text-fg hover:bg-surface-2 font-mono'
                  : btn.kind === 'action'
                  ? 'border-border bg-surface-2 text-danger hover:bg-danger/10'
                  : 'border-border bg-surface-2/60 text-fg hover:bg-surface-2 font-mono text-xs'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <p className="text-[11px] text-muted">
          Functions: <code className="font-mono">sin, cos, tan, asin, acos, atan, sqrt, cbrt, abs, log, ln, exp, floor, ceil, round, min, max, pow</code> · Constants: <code className="font-mono">pi, e</code>
        </p>
      </Card>

      <Card className="flex flex-col p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">History</h3>
          <Button variant="ghost" size="sm" onClick={() => setHistory([])} disabled={history.length === 0}>
            <Trash2 className="size-3.5" /> Clear
          </Button>
        </div>
        {history.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted">Press Enter or = to save calculations here.</p>
        ) : (
          <div className="space-y-2 overflow-y-auto max-h-[380px]">
            {history.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setExpr(item.expr)}
                className="w-full rounded-lg border border-border bg-bg p-2.5 text-left hover:border-accent/50 cursor-pointer"
              >
                <div className="truncate font-mono text-[11px] text-muted">
                  {item.expr} <span className="uppercase opacity-60">({item.mode})</span>
                </div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-fg">= {item.result}</div>
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
