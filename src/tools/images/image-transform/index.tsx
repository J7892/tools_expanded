import { useState } from 'react';
import { Archive, Download, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { downloadBlob, downloadZip, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function ImageTransformTool({ initialFiles, initialPreset }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles ?? []);
  const [rotateDeg, setRotateDeg] = useState<0 | 90 | 180 | 270>(0);
  const [flipH, setFlipH] = useState(Boolean(initialPreset?.flipH));
  const [flipV, setFlipV] = useState(false);
  const [aspect, setAspect] = useState<'keep' | '1:1' | '16:9' | '4:3' | '4:5'>('keep');
  const [radiusPct, setRadiusPct] = useState<number>((initialPreset?.radiusPct as number) ?? 0);
  const [borderPx, setBorderPx] = useState<number>((initialPreset?.borderPx as number) ?? 0);
  const [borderColor, setBorderColor] = useState('#ffffff');
  const [busy, setBusy] = useState(false);

  const transformOne = async (file: File): Promise<Blob> => {
    const img = await loadImageElement(file);
    const swap = rotateDeg === 90 || rotateDeg === 270;
    const baseW = swap ? img.naturalHeight : img.naturalWidth;
    const baseH = swap ? img.naturalWidth : img.naturalHeight;

    let cropW = baseW;
    let cropH = baseH;
    if (aspect !== 'keep') {
      const [aw, ah] = aspect.split(':').map(Number);
      const ratio = aw / ah;
      if (baseW / baseH > ratio) cropW = Math.round(baseH * ratio);
      else cropH = Math.round(baseW / ratio);
    }

    const outW = cropW + borderPx * 2;
    const outH = cropH + borderPx * 2;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d')!;

    if (borderPx > 0) {
      ctx.fillStyle = borderColor;
      ctx.fillRect(0, 0, outW, outH);
    }

    ctx.save();
    ctx.beginPath();
    if (radiusPct > 0) {
      const r = (Math.min(cropW, cropH) * radiusPct) / 100;
      ctx.roundRect(borderPx, borderPx, cropW, cropH, r);
    } else {
      ctx.rect(borderPx, borderPx, cropW, cropH);
    }
    ctx.clip();

    ctx.translate(outW / 2, outH / 2);
    if (rotateDeg) ctx.rotate((rotateDeg * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Export failed'))), 'image/png');
    });
  };

  const run = async () => {
    if (files.length === 0) return;
    setBusy(true);
    try {
      if (files.length === 1) {
        const blob = await transformOne(files[0]);
        downloadBlob(blob, replaceExt(files[0].name, 'transformed.png'));
      } else {
        const entries: Array<{ name: string; data: Blob }> = [];
        for (const f of files) {
          entries.push({ name: replaceExt(f.name, 'png'), data: await transformOne(f) });
        }
        await downloadZip(entries, 'transformed-images.zip');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4 text-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
          <label className="space-y-1">
            <span className="font-medium text-muted">Aspect Crop</span>
            <select
              value={aspect}
              onChange={(e) => setAspect(e.target.value as typeof aspect)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              <option value="keep">Keep Original</option>
              <option value="1:1">1:1 Square</option>
              <option value="16:9">16:9 Widescreen</option>
              <option value="4:3">4:3 Standard</option>
              <option value="4:5">4:5 Portrait</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Rounded Corners ({radiusPct}%)</span>
            <input
              type="range"
              min={0}
              max={50}
              value={radiusPct}
              onChange={(e) => setRadiusPct(Number(e.target.value))}
              className="mt-2.5 w-full accent-accent"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Border ({borderPx}px)</span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={200}
                value={borderPx}
                onChange={(e) => setBorderPx(Math.max(0, Number(e.target.value) || 0))}
                className="h-9 flex-1 rounded-lg border border-border bg-bg px-2 font-mono text-fg"
              />
              <input
                type="color"
                value={borderColor}
                onChange={(e) => setBorderColor(e.target.value)}
                className="h-9 w-10 rounded border border-border bg-bg p-0.5"
              />
            </div>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={flipH} onChange={(e) => setFlipH(e.target.checked)} className="accent-accent" />
            <span>Flip Horizontal</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={flipV} onChange={(e) => setFlipV(e.target.checked)} className="accent-accent" />
            <span>Flip Vertical</span>
          </label>
        </div>

        <FileDropzone
          accept="image/*"
          multiple
          compact={files.length > 0}
          onFiles={(f) => setFiles((prev) => [...prev, ...f])}
          label="Drop one or many images to transform"
        />

        {files.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" disabled={busy} onClick={() => void run()}>
              {files.length > 1 ? <Archive className="size-4" /> : <Download className="size-4" />}
              {busy
                ? 'Processing…'
                : files.length > 1
                  ? `Transform & Download ZIP (${files.length})`
                  : 'Transform & Download PNG'}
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
          {files.map((f, i) => (
            <div key={`${f.name}-${i}`} className="flex justify-between px-4 py-2 text-xs">
              <span className="truncate font-mono text-fg">{f.name}</span>
              <span className="font-mono text-muted">{formatBytes(f.size)}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
