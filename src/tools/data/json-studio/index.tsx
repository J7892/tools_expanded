import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { downloadText } from '@/lib/handoff';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

function sortKeysDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortKeysDeep);
  if (val && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(val as Record<string, unknown>).sort()) {
      out[k] = sortKeysDeep((val as Record<string, unknown>)[k]);
    }
    return out;
  }
  return val;
}

function JsonNode({ name, value, depth = 0 }: { name?: string; value: unknown; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  if (value === null || typeof value !== 'object') {
    const color =
      typeof value === 'string'
        ? 'text-emerald-600 dark:text-emerald-400'
        : typeof value === 'number'
          ? 'text-sky-600 dark:text-sky-400'
          : typeof value === 'boolean'
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-muted';
    return (
      <div className="font-mono text-xs leading-6">
        {name !== undefined && <span className="text-fg">&quot;{name}&quot;: </span>}
        <span className={color}>{JSON.stringify(value)}</span>
      </div>
    );
  }
  const isArr = Array.isArray(value);
  const entries = isArr
    ? value.map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>);
  return (
    <div className="font-mono text-xs leading-6">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 hover:text-accent cursor-pointer"
      >
        <span className="text-muted">{open ? '▾' : '▸'}</span>
        {name !== undefined && <span className="text-fg">&quot;{name}&quot;: </span>}
        <span className="text-muted">
          {isArr ? `[${entries.length}]` : `{${entries.length}}`}
        </span>
      </button>
      {open && (
        <div className="ml-4 border-l border-border pl-3">
          {entries.map(([k, v]) => (
            <JsonNode key={k} name={isArr ? undefined : k} value={v} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

const SAMPLE = `{
  "service": "localkit",
  "privacy": { "uploads": 0, "csp": "connect-src 'none'" },
  "categories": ["images", "pdf", "data", "text", "files", "design", "media", "utilities"]
}`;

export default function JsonStudioTool({ initialFiles, initialPreset }: ToolProps) {
  const [input, setInput] = useState(SAMPLE);
  const [indent, setIndent] = useState(2);
  const [view, setView] = useState<'formatted' | 'tree'>('formatted');

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setInput);
  }, [initialFiles]);

  const parsed = useMemo(() => {
    try {
      return { ok: true as const, data: JSON.parse(input) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : 'Invalid JSON' };
    }
  }, [input]);

  const output = useMemo(() => {
    if (!parsed.ok) return '';
    if (initialPreset?.mode === 'minify') return JSON.stringify(parsed.data);
    if (initialPreset?.mode === 'sort') return JSON.stringify(sortKeysDeep(parsed.data), null, indent);
    return JSON.stringify(parsed.data, null, indent);
  }, [parsed, indent, initialPreset]);

  const transformInPlace = (fn: (d: unknown) => string) => {
    if (!parsed.ok) return;
    setInput(fn(parsed.data));
  };

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2 p-3">
        <Button
          size="sm"
          disabled={!parsed.ok}
          onClick={() => transformInPlace((d) => JSON.stringify(d, null, indent))}
        >
          Format ({indent} spaces)
        </Button>
        <Button
          size="sm"
          disabled={!parsed.ok}
          onClick={() => transformInPlace((d) => JSON.stringify(d))}
        >
          Minify
        </Button>
        <Button
          size="sm"
          disabled={!parsed.ok}
          onClick={() => transformInPlace((d) => JSON.stringify(sortKeysDeep(d), null, indent))}
        >
          Sort Keys
        </Button>
        <select
          value={indent}
          onChange={(e) => setIndent(Number(e.target.value))}
          className="h-8 rounded-lg border border-border bg-bg px-2 text-xs text-fg"
        >
          <option value={2}>2 spaces</option>
          <option value={4}>4 spaces</option>
        </select>

        <div className="ml-auto flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={view === 'formatted' ? 'primary' : 'secondary'}
            onClick={() => setView('formatted')}
          >
            Output
          </Button>
          <Button
            size="sm"
            variant={view === 'tree' ? 'primary' : 'secondary'}
            onClick={() => setView('tree')}
          >
            Tree
          </Button>
          <CopyButton text={output} />
          <Button
            size="sm"
            disabled={!parsed.ok}
            onClick={() => downloadText(output, 'formatted.json', 'application/json')}
          >
            <Download className="size-3.5" />
            Save
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
            <span>Input JSON</span>
            <span className={parsed.ok ? 'text-success' : 'text-danger'}>
              {parsed.ok ? 'Valid JSON' : 'Syntax Error'}
            </span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="min-h-[420px] w-full flex-1 resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>

        <Card className="flex flex-col overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
            {view === 'tree' ? 'Interactive Tree' : 'Formatted Output'}
          </div>
          {!parsed.ok ? (
            <div className="p-4 font-mono text-xs text-danger">{parsed.error}</div>
          ) : view === 'tree' ? (
            <div className="max-h-[460px] overflow-auto p-3.5">
              <JsonNode value={parsed.data} />
            </div>
          ) : (
            <textarea
              readOnly
              value={output}
              spellCheck={false}
              className="min-h-[420px] w-full flex-1 resize-y bg-surface-2/30 p-3.5 font-mono text-xs text-fg focus:outline-none"
            />
          )}
        </Card>
      </div>
    </div>
  );
}
