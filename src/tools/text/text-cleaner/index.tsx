import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { applyTextClean, type TextCleanOp } from '@/lib/text-engines';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

const OPS: Array<{ id: TextCleanOp; label: string }> = [
  { id: 'remove-duplicates', label: 'Remove Duplicates' },
  { id: 'remove-empty', label: 'Remove Empty Lines' },
  { id: 'trim-lines', label: 'Trim Lines' },
  { id: 'collapse-spaces', label: 'Collapse Spaces' },
  { id: 'sort-asc', label: 'Sort A → Z' },
  { id: 'sort-desc', label: 'Sort Z → A' },
  { id: 'sort-length', label: 'Sort by Length' },
  { id: 'reverse-lines', label: 'Reverse Lines' },
  { id: 'shuffle-lines', label: 'Shuffle Lines' },
  { id: 'join-lines', label: 'Join Lines' },
  { id: 'strip-html', label: 'Strip HTML' },
  { id: 'strip-diacritics', label: 'Remove Accents' },
  { id: 'strip-punctuation', label: 'Strip Punctuation' },
  { id: 'extract-emails', label: 'Extract Emails' },
  { id: 'extract-urls', label: 'Extract URLs' },
  { id: 'extract-numbers', label: 'Extract Numbers' },
];

export default function TextCleanerTool({ initialFiles, initialPreset }: ToolProps) {
  const [input, setInput] = useState(
    'banana\n  apple  \n\ncherry\napple\ncontact: alice@example.com https://example.org/docs'
  );
  const [op, setOp] = useState<TextCleanOp>((initialPreset?.op as TextCleanOp) ?? 'remove-duplicates');
  const [joiner, setJoiner] = useState(', ');

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setInput);
  }, [initialFiles]);

  const output = useMemo(() => applyTextClean(input, op, joiner), [input, op, joiner]);

  return (
    <div className="space-y-4">
      <Card className="p-3.5 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {OPS.map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={op === item.id ? 'primary' : 'secondary'}
              onClick={() => setOp(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-2.5">
          {op === 'join-lines' && (
            <label className="flex items-center gap-2 text-xs text-muted">
              <span>Separator:</span>
              <input
                value={joiner}
                onChange={(e) => setJoiner(e.target.value)}
                className="h-8 w-24 rounded border border-border bg-bg px-2 font-mono text-xs text-fg"
              />
            </label>
          )}
          <Button size="sm" onClick={() => setInput(output)}>
            <ArrowLeft className="size-3.5" />
            Apply Output to Input (Chain)
          </Button>
          <CopyButton text={output} className="ml-auto" />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col overflow-hidden">
          <div className="flex justify-between border-b border-border px-3.5 py-2 text-xs text-muted">
            <span className="font-medium">Input</span>
            <span className="font-mono">{input.split(/\r?\n/).length} lines</span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[340px] w-full flex-1 resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>

        <Card className="flex flex-col overflow-hidden">
          <div className="flex justify-between border-b border-border px-3.5 py-2 text-xs text-muted">
            <span className="font-medium">Result</span>
            <span className="font-mono">{output ? output.split(/\r?\n/).length : 0} lines</span>
          </div>
          <textarea
            readOnly
            value={output}
            className="min-h-[340px] w-full flex-1 resize-y bg-surface-2/30 p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>
      </div>
    </div>
  );
}
