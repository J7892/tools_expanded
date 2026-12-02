import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { formatBytes } from '@/lib/handoff';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

export default function FileSizeAnalyzerTool({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles ?? []);

  const stats = useMemo(() => {
    const total = files.reduce((s, f) => s + f.size, 0);
    const byExt = new Map<string, { ext: string; count: number; bytes: number }>();
    for (const f of files) {
      const ext = f.name.includes('.') ? `.${f.name.split('.').pop()!.toLowerCase()}` : '(none)';
      const cur = byExt.get(ext) ?? { ext, count: 0, bytes: 0 };
      cur.count++;
      cur.bytes += f.size;
      byExt.set(ext, cur);
    }
    const sortedExts = Array.from(byExt.values()).sort((a, b) => b.bytes - a.bytes);
    const sortedFiles = [...files].sort((a, b) => b.size - a.size);
    return { total, sortedExts, sortedFiles };
  }, [files]);

  return (
    <div className="space-y-4">
      <FileDropzone
        multiple
        compact={files.length > 0}
        onFiles={(f) => setFiles((prev) => [...prev, ...f])}
        label="Drop files to analyze size breakdown by type"
      />

      {files.length > 0 && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            <StatCard label="Total Files" value={files.length} />
            <StatCard label="Total Size" value={formatBytes(stats.total)} />
            <StatCard label="Average Size" value={formatBytes(stats.total / files.length)} />
            <StatCard
              label="Largest File"
              value={formatBytes(stats.sortedFiles[0].size)}
              sub={stats.sortedFiles[0].name}
            />
          </div>

          <div className="flex justify-end">
            <Button size="sm" variant="ghost" onClick={() => setFiles([])}>
              <Trash2 className="size-3.5" />
              Clear
            </Button>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                By File Extension
              </h2>
              <div className="space-y-2.5">
                {stats.sortedExts.map((g) => {
                  const pct = stats.total > 0 ? (g.bytes / stats.total) * 100 : 0;
                  return (
                    <div key={g.ext} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="font-mono font-semibold text-fg">
                          {g.ext} <span className="font-normal text-muted">({g.count})</span>
                        </span>
                        <span className="font-mono text-muted">
                          {formatBytes(g.bytes)} · {pct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(2, pct)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="max-h-96 overflow-auto">
              <div className="border-b border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
                Largest Files
              </div>
              <div className="divide-y divide-border">
                {stats.sortedFiles.map((f, idx) => (
                  <div key={`${f.name}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-2 text-xs">
                    <span className="truncate font-mono text-fg">{f.name}</span>
                    <span className="shrink-0 font-mono text-muted">{formatBytes(f.size)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
