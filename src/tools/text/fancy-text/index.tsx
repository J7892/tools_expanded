import { useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { FANCY_STYLES } from '@/lib/fancy-text';
import { Card, CopyButton, cn } from '@/components/ui/primitives';

export default function FancyTextTool({ initialPreset }: ToolProps) {
  const [input, setInput] = useState('LocalKit Private Toolbox 2026');
  const highlight = initialPreset?.highlight as string | undefined;

  return (
    <div className="space-y-4">
      <Card className="p-3.5">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type text to style with Unicode…"
          className="h-10 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg"
        />
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FANCY_STYLES.map((style) => {
          const out = style.transform(input);
          return (
            <Card
              key={style.id}
              className={cn(
                'flex flex-col justify-between gap-2 p-3.5',
                highlight === style.id && 'ring-2 ring-accent'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted">{style.label}</span>
                <CopyButton text={out} label="Copy" />
              </div>
              <div className="break-words rounded-lg bg-surface-2/60 p-2.5 text-sm text-fg">
                {out || '—'}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
