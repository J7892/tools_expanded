import { useState } from 'react';
import { ArrowDown, ArrowUp, Download, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { convertImageBlob } from '@/lib/image';
import { imagesToPdfBytes } from '@/lib/pdf';
import { bytesToBlob, downloadBlob, formatBytes } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function ImagesToPdfTool({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles ?? []);
  const [pageSize, setPageSize] = useState<'fit' | 'a4' | 'letter'>('a4');
  const [marginPt, setMarginPt] = useState(24);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const move = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= files.length) return;
    setFiles((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleBuild = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const prepared: Array<{ bytes: Uint8Array; mime: string }> = [];
      for (const file of files) {
        if (file.type === 'image/jpeg' || file.type === 'image/png') {
          prepared.push({ bytes: new Uint8Array(await file.arrayBuffer()), mime: file.type });
        } else {
          // Transcode WebP/AVIF/GIF to PNG so pdf-lib embeds cleanly
          const conv = await convertImageBlob(file, { format: 'image/png' });
          prepared.push({ bytes: new Uint8Array(await conv.blob.arrayBuffer()), mime: 'image/png' });
        }
      }
      const pdfBytes = await imagesToPdfBytes(prepared, { pageSize, marginPt });
      downloadBlob(bytesToBlob(pdfBytes, 'application/pdf'), 'images.pdf');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PDF creation failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Page Size</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as 'fit' | 'a4' | 'letter')}
              className="h-9 rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              <option value="a4">A4 (Auto orientation)</option>
              <option value="letter">US Letter (Auto orientation)</option>
              <option value="fit">Fit to exact image size</option>
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Margin (pt)</span>
            <input
              type="number"
              min={0}
              max={144}
              value={marginPt}
              onChange={(e) => setMarginPt(Math.max(0, Number(e.target.value) || 0))}
              className="h-9 w-24 rounded-lg border border-border bg-bg px-2.5 font-mono text-sm text-fg"
            />
          </label>
        </div>

        <FileDropzone
          accept="image/*"
          multiple
          compact={files.length > 0}
          onFiles={(f) => setFiles((prev) => [...prev, ...f])}
          label="Drop images to combine into a PDF"
        />

        {error && <div className="text-xs text-danger">{error}</div>}

        {files.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" disabled={busy} onClick={() => void handleBuild()}>
              <Download className="size-4" />
              {busy ? 'Creating PDF…' : `Create PDF (${files.length} image${files.length > 1 ? 's' : ''})`}
            </Button>
            <Button variant="ghost" onClick={() => setFiles([])}>
              Clear
            </Button>
          </div>
        )}
      </Card>

      {files.length > 0 && (
        <Card className="divide-y divide-border overflow-hidden">
          {files.map((file, idx) => (
            <div key={`${file.name}-${idx}`} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              <span className="w-6 font-mono text-xs text-muted">{idx + 1}.</span>
              <span className="min-w-0 flex-1 truncate font-medium text-fg">{file.name}</span>
              <span className="text-xs text-muted">{formatBytes(file.size)}</span>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" disabled={idx === 0} onClick={() => move(idx, -1)}>
                  <ArrowUp className="size-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={idx === files.length - 1}
                  onClick={() => move(idx, 1)}
                >
                  <ArrowDown className="size-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
