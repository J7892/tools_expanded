import { useEffect, useMemo, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

export default function FindReplaceTool({ initialFiles }: ToolProps) {
  const [text, setText] = useState(
    'Order #1042 — status: pending\nOrder #1043 — status: shipped\nOrder #1044 — status: pending'
  );
  const [pattern, setPattern] = useState('Order #(\\d+) — status: pending');
  const [replacement, setReplacement] = useState('Order [$1] -> DONE');
  const [useRegex, setUseRegex] = useState(true);
  const [caseInsensitive, setCaseInsensitive] = useState(false);
  const [multiline, setMultiline] = useState(true);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setText);
  }, [initialFiles]);

  const result = useMemo(() => {
    if (!pattern) return { ok: true as const, output: text, count: 0 };
    try {
      const escaped = useRegex ? pattern : pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const flags = `g${caseInsensitive ? 'i' : ''}${multiline ? 'm' : ''}`;
      const re = new RegExp(escaped, flags);
      const matches = text.match(re);
      const count = matches ? matches.length : 0;
      const output = text.replace(re, replacement);
      return { ok: true as const, output, count };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : 'Invalid regex' };
    }
  }, [text, pattern, replacement, useRegex, caseInsensitive, multiline]);

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Find {useRegex ? '(Regex)' : '(Literal)'}</span>
            <input
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-xs text-fg"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Replace with ($1, $2 supported in Regex)</span>
            <input
              value={replacement}
              onChange={(e) => setReplacement(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-xs text-fg"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} className="accent-accent" />
            <span>Regular Expression</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={caseInsensitive} onChange={(e) => setCaseInsensitive(e.target.checked)} className="accent-accent" />
            <span>Case Insensitive (i)</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={multiline} onChange={(e) => setMultiline(e.target.checked)} className="accent-accent" />
            <span>Multiline (^/$ per line)</span>
          </label>

          <div className="ml-auto flex items-center gap-2">
            {result.ok ? (
              <span className="font-mono text-muted">{result.count} match{result.count === 1 ? '' : 'es'}</span>
            ) : (
              <span className="text-danger">{result.error}</span>
            )}
            <Button
              size="sm"
              disabled={!result.ok}
              onClick={() => result.ok && setText(result.output)}
            >
              Apply to Input
            </Button>
            <CopyButton text={result.ok ? result.output : ''} />
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">Input</div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            className="min-h-[340px] w-full flex-1 resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>
        <Card className="flex flex-col overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">Preview Result</div>
          <textarea
            readOnly
            value={result.ok ? result.output : ''}
            spellCheck={false}
            className="min-h-[340px] w-full flex-1 resize-y bg-surface-2/30 p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>
      </div>
    </div>
  );
}
