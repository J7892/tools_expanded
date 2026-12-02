import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import {
  IMAGE_FORMAT_META,
  convertImageBlob,
  loadImageElement,
  type ImageOutputFormat,
} from '@/lib/image';
import { downloadBlob, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

export default function ImageCompressTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [format, setFormat] = useState<ImageOutputFormat>(
    (initialPreset?.format as ImageOutputFormat) ?? 'image/webp'
  );
  const [quality, setQuality] = useState<number>((initialPreset?.quality as number) ?? 0.78);
  const [maxWidth, setMaxWidth] = useState<number>(0);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    void loadImageElement(file)
      .then((img) => {
        if (!cancelled) setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Decode error');
      });
    return () => {
      cancelled = true;
    };
  }, [file]);

  useEffect(() => {
    if (!file || !origDims) return;
    let cancelled = false;
    const scale = maxWidth > 0 && origDims.w > maxWidth ? maxWidth / origDims.w : 1;
    const targetW = Math.round(origDims.w * scale);
    const targetH = Math.round(origDims.h * scale);

    const timer = setTimeout(() => {
      void convertImageBlob(file, { format, quality, width: targetW, height: targetH })
        .then((res) => {
          if (cancelled) return;
          setError(null);
          setOutBlob(res.blob);
          setPreviewUrl((old) => {
            if (old) URL.revokeObjectURL(old);
            return URL.createObjectURL(res.blob);
          });
        })
        .catch((e) => {
          if (!cancelled) setError(e instanceof Error ? e.message : 'Compression failed');
        });
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [file, origDims, format, quality, maxWidth]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an image to compress"
        sublabel="Live size preview — never leaves your browser"
      />
    );
  }

  const savingsPct =
    outBlob && file.size > 0 ? Math.round(((file.size - outBlob.size) / file.size) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Original" value={formatBytes(file.size)} sub={origDims ? `${origDims.w}×${origDims.h}` : undefined} />
        <StatCard
          label="Compressed"
          value={outBlob ? formatBytes(outBlob.size) : '…'}
          sub={IMAGE_FORMAT_META[format].label}
        />
        <StatCard
          label="Delta"
          value={outBlob ? `${savingsPct >= 0 ? '-' : '+'}${Math.abs(savingsPct)}%` : '…'}
          sub={outBlob ? `${formatBytes(Math.abs(file.size - outBlob.size))} ${savingsPct >= 0 ? 'saved' : 'larger'}` : undefined}
        />
      </div>

      <Card className="p-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Output Format</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as ImageOutputFormat)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              <option value="image/webp">WebP</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/avif">AVIF</option>
              <option value="image/png">PNG (Lossless)</option>
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="flex justify-between font-medium text-muted">
              <span>Quality</span>
              <span className="font-mono text-fg">{Math.round(quality * 100)}%</span>
            </span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.02}
              value={quality}
              disabled={format === 'image/png'}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-2 w-full accent-accent"
            />
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Max Width (px, 0 = original)</span>
            <input
              type="number"
              min={0}
              step={100}
              value={maxWidth}
              onChange={(e) => setMaxWidth(Math.max(0, Number(e.target.value) || 0))}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-sm text-fg"
            />
          </label>
        </div>

        {error && <div className="text-xs text-danger">{error}</div>}

        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            disabled={!outBlob}
            onClick={() =>
              outBlob &&
              downloadBlob(
                outBlob,
                replaceExt(file.name, `min.${IMAGE_FORMAT_META[format].ext}`)
              )
            }
          >
            <Download className="size-4" />
            Download Compressed
          </Button>
          <Button variant="ghost" onClick={() => setFile(null)}>
            Choose another image
          </Button>
        </div>
      </Card>

      {previewUrl && (
        <Card className="overflow-hidden bg-surface-2/40 p-4">
          <img
            src={previewUrl}
            alt="Compressed preview"
            className="mx-auto max-h-[55vh] rounded-lg object-contain shadow-xs"
          />
        </Card>
      )}
    </div>
  );
}
