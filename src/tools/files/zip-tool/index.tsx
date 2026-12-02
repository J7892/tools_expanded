import { useEffect, useState } from 'react';
import { Archive, Download, File as FileIcon, FolderOpen, Trash2 } from 'lucide-react';
import { unzipSync, zipSync } from 'fflate';
import type { ToolProps } from '@/registry/types';
import { bytesToBlob, downloadBlob, formatBytes } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

interface ZipEntry {
  name: string;
  data: Uint8Array;
}

export default function ZipTool({ initialFiles, initialPreset }: ToolProps) {
  const [mode, setMode] = useState<'extract' | 'create'>(
    (initialPreset?.mode as 'extract' | 'create') ?? 'extract'
  );
  const [archiveName, setArchiveName] = useState('archive.zip');
  const [extracted, setExtracted] = useState<ZipEntry[]>([]);
  const [packFiles, setPackFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);

  const openArchive = async (file: File) => {
    setError(null);
    setArchiveName(file.name);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const filesMap = unzipSync(bytes);
      const entries = Object.entries(filesMap)
        .filter(([name]) => !name.endsWith('/'))
        .map(([name, data]) => ({ name, data }));
      setExtracted(entries);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Not a valid ZIP archive');
      setExtracted([]);
    }
  };

  useEffect(() => {
    if (!initialFiles || initialFiles.length === 0) return;
    if (initialFiles.length === 1 && initialFiles[0].name.toLowerCase().endsWith('.zip')) {
      setMode('extract');
      void openArchive(initialFiles[0]);
    } else {
      setMode('create');
      setPackFiles(initialFiles);
    }
  }, [initialFiles]);

  const handleCreateZip = async () => {
    if (packFiles.length === 0) return;
    setError(null);
    try {
      const record: Record<string, Uint8Array> = {};
      for (const f of packFiles) {
        record[f.name] = new Uint8Array(await f.arrayBuffer());
      }
      const out = zipSync(record, { level: 6 });
      downloadBlob(bytesToBlob(out, 'application/zip'), archiveName || 'archive.zip');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'ZIP creation failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={mode === 'extract' ? 'primary' : 'secondary'}
          onClick={() => setMode('extract')}
        >
          <FolderOpen className="size-3.5" />
          Inspect &amp; Extract ZIP
        </Button>
        <Button
          size="sm"
          variant={mode === 'create' ? 'primary' : 'secondary'}
          onClick={() => setMode('create')}
        >
          <Archive className="size-3.5" />
          Create ZIP
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
          {error}
        </div>
      )}

      {mode === 'extract' ? (
        <div className="space-y-4">
          <FileDropzone
            accept=".zip,application/zip"
            compact={extracted.length > 0}
            onFiles={(f) => void openArchive(f[0])}
            label="Drop a .zip archive to inspect & extract"
          />

          {extracted.length > 0 && (
            <Card className="divide-y divide-border overflow-hidden">
              <div className="flex items-center justify-between bg-surface-2/60 px-4 py-2.5 text-xs text-muted">
                <span>
                  <strong className="text-fg">{archiveName}</strong> — {extracted.length} files (
                  {formatBytes(extracted.reduce((s, e) => s + e.data.length, 0))} uncompressed)
                </span>
              </div>
              {extracted.map((entry) => (
                <div key={entry.name} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <FileIcon className="size-4 shrink-0 text-muted" />
                  <span className="min-w-0 flex-1 truncate font-mono text-xs text-fg">
                    {entry.name}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    {formatBytes(entry.data.length)}
                  </span>
                  <Button
                    size="sm"
                    onClick={() =>
                      downloadBlob(
                        bytesToBlob(entry.data),
                        entry.name.split('/').pop() || entry.name
                      )
                    }
                  >
                    <Download className="size-3.5" />
                    Extract
                  </Button>
                </div>
              ))}
            </Card>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <FileDropzone
              multiple
              compact={packFiles.length > 0}
              onFiles={(f) => setPackFiles((prev) => [...prev, ...f])}
              label="Drop files to pack into a .zip archive"
            />
            {packFiles.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={archiveName}
                  onChange={(e) => setArchiveName(e.target.value)}
                  className="h-9 w-56 rounded-lg border border-border bg-bg px-3 font-mono text-xs text-fg"
                  placeholder="archive.zip"
                />
                <Button variant="primary" onClick={() => void handleCreateZip()}>
                  <Download className="size-4" />
                  Download ZIP ({packFiles.length} files)
                </Button>
                <Button variant="ghost" onClick={() => setPackFiles([])}>
                  Clear
                </Button>
              </div>
            )}
          </Card>

          {packFiles.length > 0 && (
            <Card className="divide-y divide-border overflow-hidden">
              {packFiles.map((f, idx) => (
                <div key={`${f.name}-${idx}`} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <span className="min-w-0 flex-1 truncate font-mono text-xs text-fg">{f.name}</span>
                  <span className="font-mono text-xs text-muted">{formatBytes(f.size)}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setPackFiles((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
