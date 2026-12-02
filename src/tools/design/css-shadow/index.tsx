import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { hexToRgb } from '@/lib/color';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

interface ShadowLayer {
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

export default function CssShadowTool({ initialPreset }: ToolProps) {
  const [target, setTarget] = useState<'box' | 'text'>(
    (initialPreset?.target as 'box' | 'text') ?? 'box'
  );
  const [layers, setLayers] = useState<ShadowLayer[]>([
    { x: 0, y: 12, blur: 28, spread: -4, color: '#0f172a', opacity: 0.16, inset: false },
    { x: 0, y: 4, blur: 10, spread: -2, color: '#0f172a', opacity: 0.08, inset: false },
  ]);

  const cssValue = useMemo(
    () =>
      layers
        .map((l) => {
          const rgb = hexToRgb(l.color) ?? { r: 0, g: 0, b: 0 };
          const col = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${l.opacity})`;
          if (target === 'text') return `${l.x}px ${l.y}px ${l.blur}px ${col}`;
          return `${l.inset ? 'inset ' : ''}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${col}`;
        })
        .join(', '),
    [layers, target]
  );

  const cssProp = target === 'box' ? `box-shadow: ${cssValue};` : `text-shadow: ${cssValue};`;

  const updateLayer = (idx: number, patch: Partial<ShadowLayer>) => {
    setLayers((prev) => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <Card className="p-4 space-y-4 self-start text-xs">
        <div className="flex gap-2">
          <Button size="sm" variant={target === 'box' ? 'primary' : 'secondary'} onClick={() => setTarget('box')} className="flex-1">
            Box Shadow
          </Button>
          <Button size="sm" variant={target === 'text' ? 'primary' : 'secondary'} onClick={() => setTarget('text')} className="flex-1">
            Text Shadow
          </Button>
        </div>

        <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
          {layers.map((l, idx) => (
            <div key={idx} className="space-y-2 rounded-lg border border-border bg-bg p-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-fg">Layer {idx + 1}</span>
                {layers.length > 1 && (
                  <Button size="sm" variant="ghost" onClick={() => setLayers((p) => p.filter((_, i) => i !== idx))}>
                    <Trash2 className="size-3.5" />
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'X', key: 'x' as const, min: -60, max: 60 },
                  { label: 'Y', key: 'y' as const, min: -60, max: 60 },
                  { label: 'Blur', key: 'blur' as const, min: 0, max: 120 },
                  ...(target === 'box' ? [{ label: 'Spread', key: 'spread' as const, min: -40, max: 60 }] : []),
                ].map((f) => (
                  <label key={f.key} className="space-y-0.5">
                    <div className="flex justify-between text-[11px] text-muted">
                      <span>{f.label}</span>
                      <span className="font-mono">{l[f.key]}px</span>
                    </div>
                    <input
                      type="range"
                      min={f.min}
                      max={f.max}
                      value={l[f.key]}
                      onChange={(e) => updateLayer(idx, { [f.key]: Number(e.target.value) })}
                      className="w-full accent-accent"
                    />
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={l.color}
                  onChange={(e) => updateLayer(idx, { color: e.target.value })}
                  className="h-7 w-9 rounded border border-border bg-surface p-0.5"
                />
                <input
                  type="range"
                  min={0.02}
                  max={1}
                  step={0.02}
                  value={l.opacity}
                  onChange={(e) => updateLayer(idx, { opacity: Number(e.target.value) })}
                  className="flex-1 accent-accent"
                />
                <span className="font-mono w-9 text-right">{Math.round(l.opacity * 100)}%</span>
              </div>
              {target === 'box' && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={l.inset}
                    onChange={(e) => updateLayer(idx, { inset: e.target.checked })}
                    className="accent-accent"
                  />
                  <span>Inset shadow</span>
                </label>
              )}
            </div>
          ))}
        </div>

        <Button
          size="sm"
          className="w-full"
          onClick={() =>
            setLayers((p) => [
              ...p,
              { x: 0, y: 20, blur: 40, spread: -8, color: '#0f172a', opacity: 0.14, inset: false },
            ])
          }
        >
          <Plus className="size-3.5" />
          Add Shadow Layer
        </Button>
      </Card>

      <div className="space-y-4">
        <Card className="flex h-72 items-center justify-center bg-surface-2/50 p-8">
          {target === 'box' ? (
            <div
              className="flex h-36 w-56 items-center justify-center rounded-2xl border border-border/50 bg-surface text-sm font-medium text-fg"
              style={{ boxShadow: cssValue }}
            >
              Elevated Card
            </div>
          ) : (
            <div className="text-4xl font-extrabold tracking-tight text-fg" style={{ textShadow: cssValue }}>
              LocalKit Studio
            </div>
          )}
        </Card>

        <Card className="flex items-center gap-3 p-3.5">
          <code className="flex-1 font-mono text-xs text-fg break-all">{cssProp}</code>
          <CopyButton text={cssProp} />
        </Card>
      </div>
    </div>
  );
}
