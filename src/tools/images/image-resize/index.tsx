import { useEffect, useState } from 'react';
import { Download, Lock, Unlock } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import {
  IMAGE_FORMAT_META,
  convertImageBlob,
  loadImageElement,
  type ImageOutputFormat,
} from '@/lib/image';
import { downloadBlob, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function ImageResizeTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [orig, setOrig] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);
  const [format, setFormat] = useState<ImageOutputFormat>('image/png');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    void loadImageElement(file).then((img) => {
      setOrig({ w: img.naturalWidth, h: img.naturalHeight });
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
    });
    if (file.type === 'image/jpeg' || file.type === 'image/webp' || file.type === 'image/png') {
      setFormat(file.type as ImageOutputFormat);
    }
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const setW = (nextW: number) => {
    const w = Math.max(1, Math.round(nextW));
    setWidth(w);
    if (lockAspect && orig) {
      setHeight(Math.max(1, Math.round((w / orig.w) * orig.h)));
    }
  };

  const setH = (nextH: number) => {
    const h = Math.max(1, Math.round(nextH));
    setHeight(h);
    if (lockAspect && orig) {
      setWidth(Math.max(1, Math.round((h / orig.h) * orig.w)));
    }
  };

  const applyScale = (pct: number) => {
    if (!orig) return;
    setWidth(Math.max(1, Math.round((orig.w * pct) / 100)));
    setHeight(Math.max(1, Math.round((orig.h * pct) / 100)));
  };

  const handleDownload = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const res = await convertImageBlob(file, { format, width, height, quality: 0.92 });
      downloadBlob(
        res.blob,
        replaceExt(file.name, `${width}x${height}.${IMAGE_FORMAT_META[format].ext}`)
      );
    } finally {
      setBusy(false);
    }
  };

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an image to resize"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Width (px)</span>
            <input
              type="number"
              min={1}
              value={width}
              onChange={(e) => setW(Number(e.target.value) || 1)}
              className="h-9 w-32 rounded-lg border border-border bg-bg px-2.5 font-mono text-sm text-fg"
            />
          </label>

          <Button
            size="sm"
            variant={lockAspect ? 'primary' : 'secondary'}
            onClick={() => setLockAspect((v) => !v)}
            title="Lock aspect ratio"
            className="h-9"
          >
            {lockAspect ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
          </Button>

          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Height (px)</span>
            <input
              type="number"
              min={1}
              value={height}
              onChange={(e) => setH(Number(e.target.value) || 1)}
              className="h-9 w-32 rounded-lg border border-border bg-bg px-2.5 font-mono text-sm text-fg"
            />
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Format</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as ImageOutputFormat)}
              className="h-9 rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/webp">WebP</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-muted mr-1">Quick scale:</span>
          {[25, 50, 75, 100, 150, 200].map((pct) => (
            <Button key={pct} size="sm" variant="secondary" onClick={() => applyScale(pct)}>
              {pct}%
            </Button>
          ))}
          {[1920, 1280, 1080, 800].map((px) => (
            <Button key={px} size="sm" variant="ghost" onClick={() => setW(px)}>
              {px}w
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button variant="primary" disabled={busy} onClick={() => void handleDownload()}>
            <Download className="size-4" />
            {busy ? 'Resizing…' : `Download ${width}×${height}`}
          </Button>
          <Button variant="ghost" onClick={() => setFile(null)}>
            Change image
          </Button>
          {orig && (
            <span className="ml-auto font-mono text-xs text-muted">
              Original: {orig.w}×{orig.h} ({formatBytes(file.size)})
            </span>
          )}
        </div>
      </Card>

      {previewUrl && (
        <Card className="bg-surface-2/40 p-4">
          <img src={previewUrl} alt="Preview" className="mx-auto max-h-[50vh] rounded-lg object-contain" />
        </Card>
      )}
    </div>
  );
}
