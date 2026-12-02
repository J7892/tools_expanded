import { useEffect, useMemo, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

export default function LineNumbersTool({ initialFiles }: ToolProps) {
  const [input, setInput] = useState('First line\nSecond line\n\nFourth line');
  const [mode, setMode] = useState<'add' | 'strip'>('add');
  const [startAt, setStartAt] = useState(1);
  const [sep, setSep] = useState('. ');
  const [padZero, setPadZero] = useState(false);
  const [skipBlank, setSkipBlank] = useState(false);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setInput);
  }, [initialFiles]);

  const output = useMemo(() => {
    const lines = input.split(/\r?\n/);
    if (mode === 'strip') {
      return lines.map((l) => l.replace(/^\s*\d+[.):|\-]\s?/, '')).join('\n');
    }
    let counter = startAt;
    const maxDigits = String(startAt + lines.length).length;
    return lines
      .map((line) => {
        if (skipBlank && line.trim() === '') return line;
        const numStr = padZero ? String(counter).padStart(maxDigits, '0') : String(counter);
        counter++;
        return `${numStr}${sep}${line}`;
      })
      .join('\n');
  }, [input, mode, startAt, sep, padZero, skipBlank]);

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-3 p-3.5 text-xs">
        <Button size="sm" variant={mode === 'add' ? 'primary' : 'secondary'} onClick={() => setMode('add')}>
          Add Numbers
        </Button>
        <Button size="sm" variant={mode === 'strip' ? 'primary' : 'secondary'} onClick={() => setMode('strip')}>
          Strip Numbers
        </Button>

        {mode === 'add' && (
          <>
            <label className="flex items-center gap-1.5">
              <span className="text-muted">Start:</span>
              <input
                type="number"
                value={startAt}
                onChange={(e) => setStartAt(Number(e.target.value) || 0)}
                className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span className="text-muted">Separator:</span>
              <input
                value={sep}
                onChange={(e) => setSep(e.target.value)}
                className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
              />
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={padZero} onChange={(e) => setPadZero(e.target.checked)} className="accent-accent" />
              <span>Zero-pad</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={skipBlank} onChange={(e) => setSkipBlank(e.target.checked)} className="accent-accent" />
              <span>Skip blank lines</span>
            </label>
          </>
        )}
        <CopyButton text={output} className="ml-auto" />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">Input</div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[320px] w-full resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>
        <Card className="overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">Output</div>
          <textarea
            readOnly
            value={output}
            className="min-h-[320px] w-full resize-y bg-surface-2/30 p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>
      </div>
    </div>
  );
}
