import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { parseCsv, serializeCsv } from '@/lib/csv';
import {
  tableToHtml,
  tableToMarkdown,
  tableToSqlInsert,
  tableToYaml,
} from '@/lib/csv-export';
import { downloadText } from '@/lib/handoff';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

type OutFmt = 'markdown' | 'sql' | 'html' | 'yaml' | 'tsv';

const SAMPLE = `id,product,price,in_stock
101,Mechanical Keyboard,149.99,true
102,"USB-C Hub, 7-in-1",49.50,true
103,Noise Cancelling Headphones,279.00,false`;

export default function CsvConvertTool({ initialFiles, initialPreset }: ToolProps) {
  const [input, setInput] = useState(SAMPLE);
  const [format, setFormat] = useState<OutFmt>((initialPreset?.format as OutFmt) ?? 'markdown');
  const [sqlTable, setSqlTable] = useState('products');

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setInput);
  }, [initialFiles]);

  const output = useMemo(() => {
    const table = parseCsv(input);
    switch (format) {
      case 'markdown':
        return tableToMarkdown(table);
      case 'html':
        return tableToHtml(table);
      case 'sql':
        return tableToSqlInsert(table, sqlTable);
      case 'yaml':
        return tableToYaml(table);
      case 'tsv':
        return serializeCsv(table.headers, table.rows, '\t');
    }
  }, [input, format, sqlTable]);

  const extMap: Record<OutFmt, string> = {
    markdown: 'md',
    sql: 'sql',
    html: 'html',
    yaml: 'yaml',
    tsv: 'tsv',
  };

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2 p-3">
        {[
          { id: 'markdown', label: 'Markdown' },
          { id: 'sql', label: 'SQL INSERT' },
          { id: 'html', label: 'HTML Table' },
          { id: 'yaml', label: 'YAML' },
          { id: 'tsv', label: 'TSV' },
        ].map((f) => (
          <Button
            key={f.id}
            size="sm"
            variant={format === f.id ? 'primary' : 'secondary'}
            onClick={() => setFormat(f.id as OutFmt)}
          >
            {f.label}
          </Button>
        ))}

        {format === 'sql' && (
          <label className="ml-2 flex items-center gap-1.5 text-xs text-muted">
            <span>Table:</span>
            <input
              value={sqlTable}
              onChange={(e) => setSqlTable(e.target.value)}
              className="h-8 w-32 rounded border border-border bg-bg px-2 font-mono text-xs text-fg"
            />
          </label>
        )}

        <div className="ml-auto flex gap-2">
          <CopyButton text={output} />
          <Button
            size="sm"
            disabled={!output}
            onClick={() => downloadText(output, `converted.${extMap[format]}`)}
          >
            <Download className="size-3.5" />
            .{extMap[format]}
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
            Input CSV / TSV
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="min-h-[360px] w-full flex-1 resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>

        <Card className="flex flex-col overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted uppercase">
            {format} Output
          </div>
          <textarea
            readOnly
            value={output}
            spellCheck={false}
            className="min-h-[360px] w-full flex-1 resize-y bg-surface-2/30 p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>
      </div>
    </div>
  );
}
