import { useEffect, useMemo, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import type { ToolProps } from '@/registry/types';
import { extractMarkdownToc, htmlToMarkdownBasic } from '@/lib/markdown';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

type Mode = 'md-to-html' | 'html-to-md' | 'toc' | 'table';

export default function MarkdownTools({ initialFiles, initialPreset }: ToolProps) {
  const [mode, setMode] = useState<Mode>((initialPreset?.mode as Mode) ?? 'md-to-html');
  const [input, setInput] = useState(
    '# Project Docs\n\n## Getting Started\nInstall with **npm**.\n\n### Local Mode\nRuns in your browser.'
  );
  const [htmlInput, setHtmlInput] = useState(
    '<h1>Hello</h1><p>This is <strong>bold</strong> and <em>italic</em> with a <a href="https://example.com">link</a>.</p><ul><li>One</li><li>Two</li></ul>'
  );
  const [cols, setCols] = useState(3);
  const [rows, setRows] = useState(3);
  const [cells, setCells] = useState<string[][]>([
    ['Column A', 'Column B', 'Column C'],
    ['Row 1A', 'Row 1B', 'Row 1C'],
    ['Row 2A', 'Row 2B', 'Row 2C'],
  ]);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setInput);
  }, [initialFiles]);

  const resizeTable = (nextRows: number, nextCols: number) => {
    setRows(nextRows);
    setCols(nextCols);
    setCells((prev) =>
      Array.from({ length: nextRows }, (_, r) =>
        Array.from({ length: nextCols }, (_, c) => prev[r]?.[c] ?? (r === 0 ? `Header ${c + 1}` : ''))
      )
    );
  };

  const output = useMemo(() => {
    if (mode === 'md-to-html') {
      const raw = marked.parse(input, { async: false, gfm: true }) as string;
      return DOMPurify.sanitize(raw).trim();
    }
    if (mode === 'html-to-md') {
      return htmlToMarkdownBasic(htmlInput);
    }
    if (mode === 'toc') {
      const headings = extractMarkdownToc(input);
      return headings
        .map((h) => `${'  '.repeat(Math.max(0, h.level - 1))}- [${h.text}](#${h.slug})`)
        .join('\n');
    }
    // table
    const esc = (s: string) => (s || ' ').replace(/\|/g, '\\|');
    const head = `| ${(cells[0] ?? []).map(esc).join(' | ')} |`;
    const sep = `| ${(cells[0] ?? []).map(() => '---').join(' | ')} |`;
    const body = cells.slice(1).map((r) => `| ${r.map(esc).join(' | ')} |`);
    return [head, sep, ...body].join('\n');
  }, [mode, input, htmlInput, cells]);

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2 p-3">
        {[
          { id: 'md-to-html', label: 'Markdown → HTML' },
          { id: 'html-to-md', label: 'HTML → Markdown' },
          { id: 'toc', label: 'TOC Generator' },
          { id: 'table', label: 'Table Builder' },
        ].map((m) => (
          <Button
            key={m.id}
            size="sm"
            variant={mode === m.id ? 'primary' : 'secondary'}
            onClick={() => setMode(m.id as Mode)}
          >
            {m.label}
          </Button>
        ))}
        <CopyButton text={output} className="ml-auto" />
      </Card>

      {mode === 'table' ? (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2">
                <span className="text-muted">Rows (incl. header):</span>
                <input
                  type="number"
                  min={2}
                  max={25}
                  value={rows}
                  onChange={(e) => resizeTable(Math.max(2, Math.min(25, Number(e.target.value) || 2)), cols)}
                  className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="text-muted">Columns:</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={cols}
                  onChange={(e) => resizeTable(rows, Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                  className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
                />
              </label>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <tbody>
                  {cells.map((row, r) => (
                    <tr key={r}>
                      {row.map((val, c) => (
                        <td key={c} className="p-1">
                          <input
                            value={val}
                            onChange={(e) =>
                              setCells((prev) =>
                                prev.map((pr, ri) =>
                                  ri === r ? pr.map((pc, ci) => (ci === c ? e.target.value : pc)) : pr
                                )
                              )
                            }
                            className={`h-8 w-full min-w-28 rounded border border-border px-2 text-xs text-fg ${
                              r === 0 ? 'bg-surface-2 font-semibold' : 'bg-bg'
                            }`}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
              Generated Markdown Table
            </div>
            <pre className="overflow-x-auto bg-surface-2/30 p-3.5 font-mono text-xs text-fg">{output}</pre>
          </Card>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="flex flex-col overflow-hidden">
            <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
              {mode === 'html-to-md' ? 'Input HTML' : 'Input Markdown'}
            </div>
            <textarea
              value={mode === 'html-to-md' ? htmlInput : input}
              onChange={(e) => (mode === 'html-to-md' ? setHtmlInput(e.target.value) : setInput(e.target.value))}
              spellCheck={false}
              className="min-h-[360px] w-full flex-1 resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"
            />
          </Card>

          <Card className="flex flex-col overflow-hidden">
            <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
              Output
            </div>
            <textarea
              readOnly
              value={output}
              spellCheck={false}
              className="min-h-[360px] w-full flex-1 resize-y bg-surface-2/30 p-3.5 font-mono text-xs text-fg focus:outline-none"
            />
          </Card>
        </div>
      )}
    </div>
  );
}
