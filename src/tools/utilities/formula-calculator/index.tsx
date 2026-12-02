import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { Button, Card, CopyButton } from '@/components/ui/primitives';
import { FORMULAS, type FormulaDef } from '@/lib/formulas';
import type { ToolProps } from '@/registry/types';

const GROUPS: Array<'All' | FormulaDef['group']> = [
  'All',
  'Finance',
  'Business',
  'Everyday',
  'Health & Fitness',
  'Science & Math',
];

function defaultsFor(f: FormulaDef): Record<string, number> {
  return Object.fromEntries(f.fields.map((field) => [field.key, field.defaultVal]));
}

export default function FormulaCalculator({ initialPreset, presetId }: ToolProps) {
  const initialId =
    (typeof initialPreset?.formulaId === 'string' && initialPreset.formulaId) ||
    presetId ||
    FORMULAS[0].id;

  const [selectedId, setSelectedId] = useState(
    FORMULAS.some((f) => f.id === initialId) ? initialId : FORMULAS[0].id
  );
  const [group, setGroup] = useState<'All' | FormulaDef['group']>('All');
  const [query, setQuery] = useState('');
  const [valuesByFormula, setValuesByFormula] = useState<Record<string, Record<string, number>>>(() =>
    Object.fromEntries(FORMULAS.map((f) => [f.id, defaultsFor(f)]))
  );

  useEffect(() => {
    const nextId =
      (typeof initialPreset?.formulaId === 'string' && initialPreset.formulaId) || presetId;
    if (nextId && FORMULAS.some((f) => f.id === nextId)) {
      setSelectedId(nextId);
    }
  }, [initialPreset, presetId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULAS.filter((f) => {
      if (group !== 'All' && f.group !== group) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.group.toLowerCase().includes(q)
      );
    });
  }, [group, query]);

  const active = useMemo(
    () => FORMULAS.find((f) => f.id === selectedId) ?? FORMULAS[0],
    [selectedId]
  );

  const currentValues = valuesByFormula[active.id] ?? defaultsFor(active);
  const results = useMemo(() => active.compute(currentValues), [active, currentValues]);

  const setField = (key: string, val: number) => {
    setValuesByFormula((prev) => ({
      ...prev,
      [active.id]: {
        ...(prev[active.id] ?? defaultsFor(active)),
        [key]: val,
      },
    }));
  };

  const resetActive = () => {
    setValuesByFormula((prev) => ({
      ...prev,
      [active.id]: defaultsFor(active),
    }));
  };

  const copySummary = results.map((r) => `${r.label}: ${r.value}`).join('\n');

  return (
    <div className="grid gap-4 lg:grid-cols-[290px_1fr]">
      <Card className="flex flex-col gap-3 p-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter formulas..."
            className="h-8 w-full rounded-lg border border-border bg-bg pl-8 pr-2.5 text-xs text-fg focus:outline-none focus:border-accent"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                group === g
                  ? 'bg-accent text-accent-fg'
                  : 'bg-surface-2 text-muted hover:text-fg'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="max-h-[420px] space-y-1 overflow-y-auto pr-0.5">
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted">No matching formulas.</p>
          ) : (
            filtered.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedId(f.id)}
                className={`w-full rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                  f.id === active.id
                    ? 'border-accent bg-accent/10 text-fg'
                    : 'border-transparent bg-bg hover:border-border text-muted hover:text-fg'
                }`}
              >
                <div className="text-xs font-semibold text-fg">{f.name}</div>
                <div className="mt-0.5 text-[11px] text-muted">{f.group}</div>
              </button>
            ))
          )}
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="space-y-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                {active.group}
              </div>
              <h2 className="mt-0.5 text-lg font-semibold text-fg">{active.name}</h2>
              <p className="mt-0.5 text-xs text-muted">{active.description}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button size="sm" variant="ghost" onClick={resetActive}>
                <RotateCcw className="size-3.5" /> Reset
              </Button>
              <CopyButton text={copySummary} label="Copy All" />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {active.fields.map((field) => (
              <label key={field.key} className="space-y-1 text-xs">
                <span className="font-medium text-muted">{field.label}</span>
                <input
                  type="number"
                  step={field.step ?? 'any'}
                  value={currentValues[field.key] ?? field.defaultVal}
                  onChange={(e) => setField(field.key, Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg"
                />
              </label>
            ))}
          </div>
        </Card>

        <Card className="divide-y divide-border overflow-hidden">
          {results.map((r) => (
            <div key={r.label} className="flex items-center justify-between gap-3 px-5 py-3.5">
              <span className="text-xs font-medium text-muted">{r.label}</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-semibold text-fg">{r.value}</span>
                <CopyButton text={r.value} />
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
