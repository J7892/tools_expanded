import { useState } from 'react';
import { Archive, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import {
  IMAGE_FORMAT_META,
  loadImageElement,
  type ImageOutputFormat,
} from '@/lib/image';
import { downloadZip, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function BatchImagesTool({ initialFiles, initialPreset }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles ?? []);
  const [format, setFormat] = useState<ImageOutputFormat>(
    (initialPreset?.format as ImageOutputFormat) ?? 'image/webp'
  );
  const [quality, setQuality] = useState<number>((initialPreset?.quality as number) ?? 0.85);
  const [maxWidth, setMaxWidth] = useState<number>((initialPreset?.maxWidth as number) ?? 0);
  const [rotateDeg, setRotateDeg] = useState<0 | 90 | 180 | 270>(0);
  const [flipH, setFlipH] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');

  const runBatch = async () => {
    if (files.length === 0) return;
    setBusy(true);
    const meta = IMAGE_FORMAT_META[format];
    const entries: Array<{ name: string; data: Blob }> = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        setProgress(`Processing ${i + 1} / ${files.length}: ${f.name}`);
        const img = await loadImageElement(f);
        const scale = maxWidth > 0 && img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const swap = rotateDeg === 90 || rotateDeg === 270;

        const canvas = document.createElement('canvas');
        canvas.width = swap ? h : w;
        canvas.height = swap ? w : h;
        const ctx = canvas.getContext('2d')!;
        if (!meta.supportsAlpha) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.translate(canvas.width / 2, canvas.height / 2);
        if (rotateDeg) ctx.rotate((rotateDeg * Math.PI) / 180);
        if (flipH) ctx.scale(-1, 1);
        ctx.drawImage(img, -w / 2, -h / 2, w, h);

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Encode failed'))),
            format,
            meta.supportsQuality ? quality : undefined
          );
        });
        entries.push({ name: replaceExt(f.name, meta.ext), data: blob });
      }
      await downloadZip(entries, 'batch-images.zip');
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <label className="space-y-1">
            <span className="font-medium text-muted">Output Format</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as ImageOutputFormat)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              <option value="image/webp">WebP</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/png">PNG</option>
              <option value="image/avif">AVIF</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Quality ({Math.round(quality * 100)}%)</span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.02}
              value={quality}
              disabled={!IMAGE_FORMAT_META[format].supportsQuality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-2.5 w-full accent-accent"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Max Width (px, 0 = keep)</span>
            <input
              type="number"
              min={0}
              step={100}
              value={maxWidth}
              onChange={(e) => setMaxWidth(Math.max(0, Number(e.target.value) || 0))}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-sm text-fg"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Rotate</span>
            <select
              value={rotateDeg}
              onChange={(e) => setRotateDeg(Number(e.target.value) as 0 | 90 | 180 | 270)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              <option value={0}>0°</option>
              <option value={90}>90° CW</option>
              <option value={180}>180°</option>
              <option value={270}>270° CW</option>
            </select>
          </label>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-muted cursor-pointer">
          <input type="checkbox" checked={flipH} onChange={(e) => setFlipH(e.target.checked)} className="accent-accent" />
          <span>Flip Horizontally</span>
        </label>

        <FileDropzone
          accept="image/*"
          multiple
          compact={files.length > 0}
          onFiles={(f) => setFiles((prev) => [...prev, ...f])}
          label="Drop images for batch resize, rotate, and convert"
        />

        {files.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" disabled={busy} onClick={() => void runBatch()}>
              <Archive className="size-4" />
              {busy ? progress || 'Processing…' : `Process & Download ZIP (${files.length})`}
            </Button>
            <Button variant="ghost" onClick={() => setFiles([])}>
              <Trash2 className="size-4" />
              Clear
            </Button>
          </div>
        )}
      </Card>

      {files.length > 0 && (
        <Card className="divide-y divide-border overflow-hidden">
          {files.map((f, idx) => (
            <div key={`${f.name}-${idx}`} className="flex items-center justify-between px-4 py-2 text-xs">
              <span className="truncate font-mono text-fg">{f.name}</span>
              <span className="font-mono text-muted">{formatBytes(f.size)}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
