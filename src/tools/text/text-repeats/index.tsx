import { useEffect, useMemo, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'you', 'your', 'our', 'can', 'will',
  'its', 'into', 'than', 'then', 'about', 'into', 'over', 'also', 'all', 'any',
  'a', 'an', 'of', 'to', 'in', 'is', 'it', 'on', 'at', 'by', 'as', 'be', 'or',
]);

export default function TextRepeatsTool({ initialFiles }: ToolProps) {
  const [text, setText] = useState(
    'Local processing keeps private data local.\nPrivate data should stay local in your browser.\nLocal processing is fast and private.'
  );
  const [mode, setMode] = useState<'1gram' | '2gram' | '3gram' | 'lines'>('1gram');
  const [ignoreStop, setIgnoreStop] = useState(true);
  const [minCount, setMinCount] = useState(1);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setText);
  }, [initialFiles]);

  const rows = useMemo(() => {
    const counts = new Map<string, number>();
    let total = 0;

    if (mode === 'lines') {
      for (const raw of text.split(/\r?\n/)) {
        const line = raw.trim();
        if (!line) continue;
        counts.set(line, (counts.get(line) ?? 0) + 1);
        total++;
      }
    } else {
      const n = mode === '1gram' ? 1 : mode === '2gram' ? 2 : 3;
      const tokens = (text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? []).filter(
        (w) => !(ignoreStop && n === 1 && STOP_WORDS.has(w))
      );
      for (let i = 0; i <= tokens.length - n; i++) {
        const gram = tokens.slice(i, i + n).join(' ');
        counts.set(gram, (counts.get(gram) ?? 0) + 1);
        total++;
      }
    }

    return Array.from(counts.entries())
      .filter(([, c]) => c >= minCount)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 100)
      .map(([term, count]) => ({
        term,
        count,
        pct: total > 0 ? (count / total) * 100 : 0,
      }));
  }, [text, mode, ignoreStop, minCount]);

  const csvOut = useMemo(
    () =>
      ['term,count,percent', ...rows.map((r) => `"${r.term.replace(/"/g, '""')}",${r.count},${r.pct.toFixed(2)}`)].join(
        '\n'
      ),
    [rows]
  );

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-3 p-3.5 text-xs">
        {[
          { id: '1gram', label: 'Words' },
          { id: '2gram', label: '2-Grams' },
          { id: '3gram', label: '3-Grams' },
          { id: 'lines', label: 'Repeated Lines' },
        ].map((m) => (
          <Button
            key={m.id}
            size="sm"
            variant={mode === m.id ? 'primary' : 'secondary'}
            onClick={() => setMode(m.id as typeof mode)}
          >
            {m.label}
          </Button>
        ))}

        {mode === '1gram' && (
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={ignoreStop} onChange={(e) => setIgnoreStop(e.target.checked)} className="accent-accent" />
            <span>Ignore common stop words</span>
          </label>
        )}

        <label className="flex items-center gap-1.5">
          <span className="text-muted">Min count:</span>
          <input
            type="number"
            min={1}
            value={minCount}
            onChange={(e) => setMinCount(Math.max(1, Number(e.target.value) || 1))}
            className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
          />
        </label>

        <CopyButton text={csvOut} label="Copy CSV" className="ml-auto" />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">Input Text</div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[340px] w-full resize-y bg-transparent p-3.5 text-sm text-fg focus:outline-none"
          />
        </Card>

        <Card className="max-h-[420px] overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 border-b border-border bg-surface-2 text-muted">
              <tr>
                <th className="px-3.5 py-2 font-medium">Term / Phrase</th>
                <th className="px-3.5 py-2 font-medium text-right">Count</th>
                <th className="px-3.5 py-2 font-medium text-right">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.term}>
                  <td className="px-3.5 py-2 font-mono text-fg break-all">{r.term}</td>
                  <td className="px-3.5 py-2 font-mono text-right font-semibold text-fg">{r.count}</td>
                  <td className="px-3.5 py-2 font-mono text-right text-muted">{r.pct.toFixed(1)}%</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-3.5 py-6 text-center text-muted">
                    No matching terms.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
