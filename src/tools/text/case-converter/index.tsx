import { useEffect, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { convertCase, type CaseKind } from '@/lib/text-engines';
import { Card, CopyButton, cn } from '@/components/ui/primitives';

const CASES: Array<{ id: CaseKind; label: string }> = [
  { id: 'camel', label: 'camelCase' },
  { id: 'pascal', label: 'PascalCase' },
  { id: 'snake', label: 'snake_case' },
  { id: 'kebab', label: 'kebab-case' },
  { id: 'constant', label: 'CONSTANT_CASE' },
  { id: 'dot', label: 'dot.case' },
  { id: 'path', label: 'path/case' },
  { id: 'title', label: 'Title Case' },
  { id: 'sentence', label: 'Sentence case' },
  { id: 'upper', label: 'UPPERCASE' },
  { id: 'lower', label: 'lowercase' },
  { id: 'toggle', label: 'tOGGLE cASE' },
];

export default function CaseConverterTool({ initialFiles, initialPreset }: ToolProps) {
  const [input, setInput] = useState('LocalKit private offline toolbox\nuser_profile_settings');
  const highlight = initialPreset?.highlight as CaseKind | undefined;

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setInput);
  }, [initialFiles]);

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
          Input Text (multi-line supported)
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={4}
          className="w-full resize-y bg-transparent p-3.5 font-mono text-sm text-fg focus:outline-none"
        />
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CASES.map((c) => {
          const out = convertCase(input, c.id);
          return (
            <Card
              key={c.id}
              className={cn(
                'flex flex-col justify-between gap-2 p-3.5',
                highlight === c.id && 'ring-2 ring-accent'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted">{c.label}</span>
                <CopyButton text={out} label="Copy" />
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-surface-2/60 p-2.5 font-mono text-xs text-fg">
                {out || '—'}
              </pre>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
