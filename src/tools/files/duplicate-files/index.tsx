import { useEffect, useState } from 'react';
import { Archive, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { downloadZip, formatBytes } from '@/lib/handoff';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

interface HashedFile {
  file: File;
  hash: string;
}

export default function DuplicateFilesTool({ initialFiles }: ToolProps) {
  const [items, setItems] = useState<HashedFile[]>([]);
  const [busy, setBusy] = useState(false);

  const hashFiles = async (files: File[]) => {
    setBusy(true);
    const results: HashedFile[] = [];
    for (const file of files) {
      const ab = await file.arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', ab);
      const hash = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      results.push({ file, hash });
    }
    setItems((prev) => [...prev, ...results]);
    setBusy(false);
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) void hashFiles(initialFiles);
  }, []);

  const groups = new Map<string, HashedFile[]>();
  for (const item of items) {
    const arr = groups.get(item.hash) ?? [];
    arr.push(item);
    groups.set(item.hash, arr);
  }

  const duplicateGroups = Array.from(groups.entries()).filter(([, arr]) => arr.length > 1);
  const wastedBytes = duplicateGroups.reduce(
    (sum, [, arr]) => sum + arr[0].file.size * (arr.length - 1),
    0
  );
  const uniqueFiles = Array.from(groups.values()).map((arr) => arr[0].file);

  return (
    <div className="space-y-4">
      <FileDropzone
        multiple
        compact={items.length > 0}
        onFiles={(f) => void hashFiles(f)}
        label={busy ? 'Hashing files locally…' : 'Drop multiple files to find exact duplicates'}
      />

      {items.length > 0 && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            <StatCard label="Files Scanned" value={items.length} />
            <StatCard label="Unique Files" value={uniqueFiles.length} />
            <StatCard label="Duplicate Groups" value={duplicateGroups.length} />
            <StatCard label="Wasted Space" value={formatBytes(wastedBytes)} />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              onClick={() =>
                void downloadZip(
                  uniqueFiles.map((f) => ({ name: f.name, data: f })),
                  'deduplicated-files.zip'
                )
              }
            >
              <Archive className="size-4" />
              Download Unique Files as ZIP ({uniqueFiles.length})
            </Button>
            <Button variant="ghost" onClick={() => setItems([])}>
              <Trash2 className="size-4" />
              Clear
            </Button>
          </div>

          {duplicateGroups.length === 0 ? (
            <Card className="p-6 text-center text-sm text-success">
              No duplicate files found — all {items.length} files have distinct SHA-256 hashes.
            </Card>
          ) : (
            <div className="space-y-3">
              {duplicateGroups.map(([hash, arr]) => (
                <Card key={hash} className="overflow-hidden">
                  <div className="flex items-center justify-between border-b border-border bg-surface-2/60 px-4 py-2 text-xs">
                    <span className="font-mono text-muted">SHA-256: {hash.slice(0, 20)}…</span>
                    <span className="font-medium text-warn">
                      {arr.length} identical copies ({formatBytes(arr[0].file.size)} each)
                    </span>
                  </div>
                  <div className="divide-y divide-border">
                    {arr.map((entry, i) => (
                      <div key={`${entry.file.name}-${i}`} className="flex items-center justify-between px-4 py-2 text-xs">
                        <span className="font-mono text-fg">{entry.file.name}</span>
                        <span className={i === 0 ? 'text-success font-medium' : 'text-muted'}>
                          {i === 0 ? 'Keep' : 'Duplicate'}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
