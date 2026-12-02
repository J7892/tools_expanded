import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Download, Sparkles } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { parseCsv, profileTable, serializeCsv, type ParsedTable } from '@/lib/csv';
import { downloadText } from '@/lib/handoff';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

const SAMPLE_CSV = `name,department,salary,active
Alice Chen,Engineering,142000,true
Bob Patel,Design,118500,true
Carol Diaz,Engineering,151000,true
Dan Kim,Operations,96000,false
Alice Chen,Engineering,142000,true
Eva Novak,Design,,true`;

export default function CsvStudioTool({ initialFiles, initialPreset }: ToolProps) {
  const [raw, setRaw] = useState(SAMPLE_CSV);
  const [filename, setFilename] = useState('data.csv');
  const [tab, setTab] = useState<'table' | 'profile'>(
    (initialPreset?.tab as 'table' | 'profile') ?? 'table'
  );
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [deduped, setDeduped] = useState(false);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (!f) return;
    setFilename(f.name);
    void f.text().then(setRaw);
  }, [initialFiles]);

  const parsed: ParsedTable = useMemo(() => parseCsv(raw), [raw]);
  const profiles = useMemo(() => profileTable(parsed), [parsed]);

  const filteredRows = useMemo(() => {
    let rows = parsed.rows;
    if (deduped) {
      const seen = new Set<string>();
      rows = rows.filter((r) => {
        const key = JSON.stringify(r);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }
    const q = search.trim().toLowerCase();
    if (q) {
      rows = rows.filter((r) => r.some((cell) => cell.toLowerCase().includes(q)));
    }
    if (sortCol !== null) {
      rows = [...rows].sort((a, b) => {
        const av = a[sortCol] ?? '';
        const bv = b[sortCol] ?? '';
        const an = Number(av);
        const bn = Number(bv);
        const cmp =
          av !== '' && bv !== '' && Number.isFinite(an) && Number.isFinite(bn)
            ? an - bn
            : av.localeCompare(bv);
        return sortAsc ? cmp : -cmp;
      });
    }
    return rows;
  }, [parsed.rows, deduped, search, sortCol, sortAsc]);

  const handleTrimAll = () => {
    const cleanedRows = parsed.rows.map((r) => r.map((c) => c.trim()));
    setRaw(serializeCsv(parsed.headers.map((h) => h.trim()), cleanedRows, parsed.delimiter));
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        <StatCard label="Rows" value={parsed.rows.length} sub={`${filteredRows.length} shown`} />
        <StatCard label="Columns" value={parsed.headers.length} />
        <StatCard
          label="Delimiter"
          value={parsed.delimiter === '\t' ? 'TAB' : `"${parsed.delimiter}"`}
        />
        <StatCard
          label="Missing Cells"
          value={profiles.reduce((s, p) => s + p.missing, 0)}
        />
      </div>

      <Card className="p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={tab === 'table' ? 'primary' : 'secondary'}
            onClick={() => setTab('table')}
          >
            Table View
          </Button>
          <Button
            size="sm"
            variant={tab === 'profile' ? 'primary' : 'secondary'}
            onClick={() => setTab('profile')}
          >
            Column Profile
          </Button>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter rows…"
            className="h-8 w-48 rounded-lg border border-border bg-bg px-2.5 text-xs text-fg"
          />
          <Button
            size="sm"
            variant={deduped ? 'primary' : 'secondary'}
            onClick={() => setDeduped((d) => !d)}
          >
            <Sparkles className="size-3.5" />
            {deduped ? 'Duplicates Hidden' : 'Dedupe Rows'}
          </Button>
          <Button size="sm" onClick={handleTrimAll}>
            Trim Whitespace
          </Button>
          <Button
            size="sm"
            variant="primary"
            className="ml-auto"
            onClick={() =>
              downloadText(
                serializeCsv(parsed.headers, filteredRows, parsed.delimiter),
                filename,
                'text/csv;charset=utf-8'
              )
            }
          >
            <Download className="size-3.5" />
            Export CSV
          </Button>
        </div>

        <FileDropzone
          accept=".csv,.tsv,text/csv,text/tab-separated-values"
          compact
          onFiles={(f) => {
            setFilename(f[0].name);
            void f[0].text().then(setRaw);
          }}
          label="Drop a CSV / TSV file (or edit raw CSV below)"
        />
      </Card>

      {tab === 'table' ? (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-2/60 text-muted">
              <tr>
                <th className="w-10 px-3 py-2 font-mono">#</th>
                {parsed.headers.map((h, idx) => (
                  <th key={`${h}-${idx}`} className="px-3 py-2 font-medium whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        if (sortCol === idx) setSortAsc((a) => !a);
                        else {
                          setSortCol(idx);
                          setSortAsc(true);
                        }
                      }}
                      className="inline-flex items-center gap-1 hover:text-fg cursor-pointer"
                    >
                      {h}
                      <ArrowUpDown className="size-3 opacity-60" />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredRows.slice(0, 250).map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-surface-2/40">
                  <td className="px-3 py-1.5 font-mono text-muted">{rIdx + 1}</td>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="max-w-xs truncate px-3 py-1.5 text-fg">
                      {cell === '' ? <span className="text-muted/50 italic">empty</span> : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {filteredRows.length > 250 && (
            <div className="border-t border-border px-4 py-2 text-xs text-muted">
              Showing first 250 of {filteredRows.length} rows (full dataset is included on export).
            </div>
          )}
        </Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-2/60 text-muted">
              <tr>
                <th className="px-4 py-2.5 font-medium">Column</th>
                <th className="px-4 py-2.5 font-medium">Type</th>
                <th className="px-4 py-2.5 font-medium">Non-Empty</th>
                <th className="px-4 py-2.5 font-medium">Missing</th>
                <th className="px-4 py-2.5 font-medium">Unique</th>
                <th className="px-4 py-2.5 font-medium">Numeric Stats (Min / Mean / Max)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {profiles.map((p) => (
                <tr key={p.name}>
                  <td className="px-4 py-2 font-medium text-fg">{p.name}</td>
                  <td className="px-4 py-2 font-mono text-accent">{p.inferredType}</td>
                  <td className="px-4 py-2 font-mono">{p.nonEmpty}</td>
                  <td className="px-4 py-2 font-mono">{p.missing}</td>
                  <td className="px-4 py-2 font-mono">{p.unique}</td>
                  <td className="px-4 py-2 font-mono text-muted">
                    {p.inferredType === 'number' && p.mean !== undefined
                      ? `${p.min} / ${p.mean.toFixed(2)} / ${p.max}`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
