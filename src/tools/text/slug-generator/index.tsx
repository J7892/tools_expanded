import { useMemo, useState } from 'react';
import { slugify } from '@/lib/markdown';
import { Card, CopyButton } from '@/components/ui/primitives';

export default function SlugGeneratorTool() {
  const [input, setInput] = useState(
    'Café & Croissant: 10 Best Recipes (2026!)\nMy Private Local Toolbox — Zero Uploads'
  );
  const [separator, setSeparator] = useState('-');
  const [lowercase, setLowercase] = useState(true);
  const [maxLength, setMaxLength] = useState(0);

  const output = useMemo(
    () =>
      input
        .split(/\r?\n/)
        .map((line) => (line.trim() ? slugify(line, { separator, lowercase, maxLength }) : ''))
        .join('\n'),
    [input, separator, lowercase, maxLength]
  );

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-4 p-3.5 text-xs">
        <label className="flex items-center gap-1.5">
          <span className="text-muted">Separator:</span>
          <select
            value={separator}
            onChange={(e) => setSeparator(e.target.value)}
            className="h-8 rounded border border-border bg-bg px-2 font-mono text-fg"
          >
            <option value="-">Hyphen (-)</option>
            <option value="_">Underscore (_)</option>
            <option value=".">Dot (.)</option>
          </select>
        </label>
        <label className="flex items-center gap-1.5">
          <span className="text-muted">Max length (0 = none):</span>
          <input
            type="number"
            min={0}
            value={maxLength}
            onChange={(e) => setMaxLength(Math.max(0, Number(e.target.value) || 0))}
            className="h-8 w-20 rounded border border-border bg-bg px-2 font-mono text-fg"
          />
        </label>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={lowercase} onChange={(e) => setLowercase(e.target.checked)} className="accent-accent" />
          <span>Lowercase</span>
        </label>
        <CopyButton text={output} className="ml-auto" />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
            Titles / Text (one per line)
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[260px] w-full resize-y bg-transparent p-3.5 text-sm text-fg focus:outline-none"
          />
        </Card>
        <Card className="overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
            Generated Slugs
          </div>
          <textarea
            readOnly
            value={output}
            className="min-h-[260px] w-full resize-y bg-surface-2/30 p-3.5 font-mono text-sm text-fg focus:outline-none"
          />
        </Card>
      </div>
    </div>
  );
}
