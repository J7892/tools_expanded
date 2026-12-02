import { useEffect, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import {
  UNIT_DOMAINS,
  convertUnit,
  formatUnitNumber,
  type UnitDomainId,
} from '@/lib/units';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

export default function UnitConverterTool({ initialPreset }: ToolProps) {
  const [domainId, setDomainId] = useState<UnitDomainId>(
    (initialPreset?.domain as UnitDomainId) ?? 'length'
  );
  const domain = UNIT_DOMAINS.find((d) => d.id === domainId) ?? UNIT_DOMAINS[0];
  const [fromId, setFromId] = useState(domain.units[2]?.id ?? domain.units[0].id);
  const [toId, setToId] = useState(domain.units[5]?.id ?? domain.units[1].id);
  const [inputVal, setInputVal] = useState('1');

  useEffect(() => {
    const d = UNIT_DOMAINS.find((x) => x.id === domainId) ?? UNIT_DOMAINS[0];
    setFromId(d.units[0].id);
    setToId(d.units[Math.min(1, d.units.length - 1)].id);
  }, [domainId]);

  const numeric = Number(inputVal);
  const out = Number.isFinite(numeric) ? convertUnit(domainId, numeric, fromId, toId) : NaN;
  const formattedOut = formatUnitNumber(out);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {UNIT_DOMAINS.map((d) => (
          <Button
            key={d.id}
            size="sm"
            variant={domainId === d.id ? 'primary' : 'secondary'}
            onClick={() => setDomainId(d.id)}
          >
            {d.name}
          </Button>
        ))}
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted">From</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="h-10 flex-1 rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg"
              />
              <select
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="h-10 rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
              >
                {domain.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button
            variant="secondary"
            onClick={() => {
              setFromId(toId);
              setToId(fromId);
            }}
            title="Swap units"
            className="h-10"
          >
            <ArrowLeftRight className="size-4" />
          </Button>

          <div className="space-y-2">
            <label className="text-xs font-medium text-muted">To</label>
            <div className="flex gap-2">
              <div className="flex h-10 flex-1 items-center justify-between rounded-lg border border-border bg-surface-2/60 px-3 font-mono text-sm font-semibold text-fg">
                <span className="truncate">{formattedOut}</span>
                <CopyButton text={formattedOut} label="" className="h-7 px-2" />
              </div>
              <select
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="h-10 rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
              >
                {domain.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-4 space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          All {domain.name} Equivalents
        </h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {domain.units.map((u) => {
            const val = Number.isFinite(numeric)
              ? formatUnitNumber(convertUnit(domainId, numeric, fromId, u.id))
              : '—';
            return (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-lg border border-border bg-bg px-3 py-2 text-xs"
              >
                <span className="text-muted">{u.label}</span>
                <span className="font-mono font-medium text-fg">
                  {val} <span className="text-muted">{u.symbol}</span>
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
