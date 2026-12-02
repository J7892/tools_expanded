import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { csvToJsonObjects, jsonArrayToTable, parseCsv, serializeCsv } from '@/lib/csv';
import { downloadText } from '@/lib/handoff';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

type Direction = 'json-to-csv' | 'csv-to-json';

export default function JsonCsvTool({ initialFiles, initialPreset }: ToolProps) {
  const [direction, setDirection] = useState<Direction>(
    (initialPreset?.direction as Direction) ?? 'json-to-csv'
  );
  const [input, setInput] = useState(
    direction === 'json-to-csv'
      ? `[\n  { "id": 1, "name": "Alice", "meta": { "role": "Admin" } },\n  { "id": 2, "name": "Bob", "meta": { "role": "Editor" } }\n]`
      : `id,name,role\n1,Alice,Admin\n2,Bob,Editor`
  );
  const [autoType, setAutoType] = useState(true);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (!f) return;
    if (f.name.toLowerCase().endsWith('.csv')) setDirection('csv-to-json');
    else if (f.name.toLowerCase().endsWith('.json')) setDirection('json-to-csv');
    void f.text().then(setInput);
  }, [initialFiles]);

  const result = useMemo(() => {
    try {
      if (direction === 'json-to-csv') {
        const parsed = JSON.parse(input);
        const table = jsonArrayToTable(parsed);
        return { ok: true as const, text: serializeCsv(table.headers, table.rows) };
      } else {
        const table = parseCsv(input);
        const objs = csvToJsonObjects(table, autoType);
        return { ok: true as const, text: JSON.stringify(objs, null, 2) };
      }
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : 'Conversion failed' };
    }
  }, [input, direction, autoType]);

  const swap = () => {
    if (result.ok) setInput(result.text);
    setDirection((d) => (d === 'json-to-csv' ? 'csv-to-json' : 'json-to-csv'));
  };

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2 p-3">
        <Button
          size="sm"
          variant={direction === 'json-to-csv' ? 'primary' : 'secondary'}
          onClick={() => setDirection('json-to-csv')}
        >
          JSON → CSV
        </Button>
        <Button
          size="sm"
          variant={direction === 'csv-to-json' ? 'primary' : 'secondary'}
          onClick={() => setDirection('csv-to-json')}
        >
          CSV → JSON
        </Button>
        <Button size="sm" variant="ghost" onClick={swap}>
          <ArrowLeftRight className="size-3.5" />
          Swap
        </Button>

        {direction === 'csv-to-json' && (
          <label className="ml-2 flex items-center gap-1.5 text-xs text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={autoType}
              onChange={(e) => setAutoType(e.target.checked)}
              className="accent-accent"
            />
            Parse numbers &amp; booleans
          </label>
        )}

        <div className="ml-auto flex gap-2">
          <CopyButton text={result.ok ? result.text : ''} />
          <Button
            size="sm"
            disabled={!result.ok}
            onClick={() =>
              result.ok &&
              downloadText(
                result.text,
                direction === 'json-to-csv' ? 'converted.csv' : 'converted.json'
              )
            }
          >
            <Download className="size-3.5" />
            Download
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
            {direction === 'json-to-csv' ? 'Input JSON' : 'Input CSV'}
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="min-h-[380px] w-full flex-1 resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>

        <Card className="flex flex-col overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
            {direction === 'json-to-csv' ? 'Output CSV' : 'Output JSON'}
          </div>
          {result.ok ? (
            <textarea
              readOnly
              value={result.text}
              spellCheck={false}
              className="min-h-[380px] w-full flex-1 resize-y bg-surface-2/30 p-3.5 font-mono text-xs text-fg focus:outline-none"
            />
          ) : (
            <div className="p-4 font-mono text-xs text-danger">{result.error}</div>
          )}
        </Card>
      </div>
    </div>
  );
}
