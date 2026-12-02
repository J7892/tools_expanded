import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Download, FileText, Trash2 } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import type { ToolProps } from '@/registry/types';
import { mergePdfBytes } from '@/lib/pdf';
import { bytesToBlob, downloadBlob, formatBytes } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

interface PdfItem {
  id: string;
  file: File;
  bytes: Uint8Array;
  pageCount: number;
}

export default function PdfMergeTool({ initialFiles }: ToolProps) {
  const [items, setItems] = useState<PdfItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addFiles = async (files: File[]) => {
    setError(null);
    const loaded: PdfItem[] = [];
    for (const file of files) {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const doc = await PDFDocument.load(bytes);
        loaded.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          file,
          bytes,
          pageCount: doc.getPageCount(),
        });
      } catch (e) {
        setError(`Could not read "${file.name}": ${e instanceof Error ? e.message : 'Invalid PDF'}`);
      }
    }
    setItems((prev) => [...prev, ...loaded]);
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) {
      void addFiles(initialFiles);
    }
  }, []);

  const move = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleMerge = async () => {
    if (items.length < 2) return;
    setBusy(true);
    setError(null);
    try {
      const merged = await mergePdfBytes(items.map((i) => i.bytes));
      downloadBlob(bytesToBlob(merged, 'application/pdf'), 'merged.pdf');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Merge failed');
    } finally {
      setBusy(false);
    }
  };

  const totalPages = items.reduce((s, i) => s + i.pageCount, 0);

  return (
    <div className="space-y-4">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        compact={items.length > 0}
        onFiles={(f) => void addFiles(f)}
        label="Drop two or more PDF files to merge"
      />

      {error && (
        <div className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
          {error}
        </div>
      )}

      {items.length > 0 && (
        <>
          <Card className="divide-y divide-border overflow-hidden">
            {items.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                <span className="w-6 font-mono text-xs text-muted">{idx + 1}.</span>
                <FileText className="size-4 shrink-0 text-rose-500" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-fg">{item.file.name}</div>
                  <div className="text-xs text-muted">
                    {item.pageCount} page{item.pageCount !== 1 ? 's' : ''} ·{' '}
                    {formatBytes(item.file.size)}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" disabled={idx === 0} onClick={() => move(idx, -1)}>
                    <ArrowUp className="size-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={idx === items.length - 1}
                    onClick={() => move(idx, 1)}
                  >
                    <ArrowDown className="size-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </Card>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              disabled={items.length < 2 || busy}
              onClick={() => void handleMerge()}
            >
              <Download className="size-4" />
              {busy ? 'Merging…' : `Merge ${items.length} PDFs (${totalPages} pages)`}
            </Button>
            <Button variant="ghost" onClick={() => setItems([])}>
              Clear list
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
