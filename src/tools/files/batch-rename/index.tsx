import { useMemo, useState } from 'react';
import { Archive, ArrowRight, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { downloadZip } from '@/lib/handoff';
import { slugify } from '@/lib/markdown';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function BatchRenameTool({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles ?? []);
  const [findStr, setFindStr] = useState('');
  const [replaceStr, setReplaceStr] = useState('');
  const [useRegex, setUseRegex] = useState(false);
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');
  const [addNumbering, setAddNumbering] = useState(false);
  const [startNum, setStartNum] = useState(1);
  const [padDigits, setPadDigits] = useState(3);
  const [caseMode, setCaseMode] = useState<'keep' | 'lower' | 'upper' | 'slug'>('keep');

  const renamed = useMemo(() => {
    const used = new Map<string, number>();
    return files.map((file, idx) => {
      const dot = file.name.lastIndexOf('.');
      let stem = dot > 0 ? file.name.slice(0, dot) : file.name;
      const ext = dot > 0 ? file.name.slice(dot) : '';

      if (findStr) {
        try {
          const re = useRegex
            ? new RegExp(findStr, 'g')
            : new RegExp(findStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
          stem = stem.replace(re, replaceStr);
        } catch {
          // ignore invalid regex while typing
        }
      }

      if (caseMode === 'lower') stem = stem.toLowerCase();
      else if (caseMode === 'upper') stem = stem.toUpperCase();
      else if (caseMode === 'slug') stem = slugify(stem) || stem;

      const numPart = addNumbering
        ? `-${String(startNum + idx).padStart(padDigits, '0')}`
        : '';

      let candidate = `${prefix}${stem}${suffix}${numPart}${caseMode === 'lower' ? ext.toLowerCase() : ext}`;
      const seen = used.get(candidate) ?? 0;
      used.set(candidate, seen + 1);
      if (seen > 0) {
        const d2 = candidate.lastIndexOf('.');
        candidate =
          d2 > 0
            ? `${candidate.slice(0, d2)}-${seen}${candidate.slice(d2)}`
            : `${candidate}-${seen}`;
      }
      return { file, newName: candidate };
    });
  }, [files, findStr, replaceStr, useRegex, prefix, suffix, addNumbering, startNum, padDigits, caseMode]);

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4">
        <FileDropzone
          multiple
          compact={files.length > 0}
          onFiles={(f) => setFiles((prev) => [...prev, ...f])}
          label="Drop files to batch rename"
          sublabel="Renamed copies are bundled into a clean local ZIP"
        />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <label className="space-y-1">
            <span className="font-medium text-muted">Find in Name</span>
            <input
              value={findStr}
              onChange={(e) => setFindStr(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Replace With</span>
            <input
              value={replaceStr}
              onChange={(e) => setReplaceStr(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Prefix</span>
            <input
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="e.g. 2026_"
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Suffix (before ext)</span>
            <input
              value={suffix}
              onChange={(e) => setSuffix(e.target.value)}
              placeholder="e.g. _final"
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} className="accent-accent" />
            <span>Regex Find</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={addNumbering} onChange={(e) => setAddNumbering(e.target.checked)} className="accent-accent" />
            <span>Append Numbering</span>
          </label>
          {addNumbering && (
            <>
              <input
                type="number"
                value={startNum}
                onChange={(e) => setStartNum(Number(e.target.value) || 0)}
                className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
                title="Start number"
              />
              <input
                type="number"
                min={1}
                max={6}
                value={padDigits}
                onChange={(e) => setPadDigits(Math.max(1, Math.min(6, Number(e.target.value) || 1)))}
                className="h-8 w-14 rounded border border-border bg-bg px-2 font-mono text-fg"
                title="Zero padding digits"
              />
            </>
          )}
          <select
            value={caseMode}
            onChange={(e) => setCaseMode(e.target.value as typeof caseMode)}
            className="h-8 rounded border border-border bg-bg px-2 text-fg"
          >
            <option value="keep">Keep case</option>
            <option value="lower">lowercase</option>
            <option value="upper">UPPERCASE</option>
            <option value="slug">url-slug</option>
          </select>

          <div className="ml-auto flex gap-2">
            <Button
              variant="primary"
              size="sm"
              disabled={renamed.length === 0}
              onClick={() =>
                void downloadZip(
                  renamed.map((r) => ({ name: r.newName, data: r.file })),
                  'renamed-files.zip'
                )
              }
            >
              <Archive className="size-3.5" />
              Download ZIP ({renamed.length})
            </Button>
            {files.length > 0 && (
              <Button size="sm" variant="ghost" onClick={() => setFiles([])}>
                <Trash2 className="size-3.5" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </Card>

      {renamed.length > 0 && (
        <Card className="divide-y divide-border overflow-hidden">
          {renamed.map((r, i) => (
            <div key={`${r.file.name}-${i}`} className="flex items-center gap-3 px-4 py-2 text-xs font-mono">
              <span className="min-w-0 flex-1 truncate text-muted">{r.file.name}</span>
              <ArrowRight className="size-3.5 shrink-0 text-accent" />
              <span className="min-w-0 flex-1 truncate font-semibold text-fg">{r.newName}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
