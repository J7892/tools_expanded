import { useEffect, useState } from 'react';
import { Archive, Download, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import {
  IMAGE_FORMAT_META,
  convertImageBlob,
  type ImageOutputFormat,
} from '@/lib/image';
import { downloadBlob, downloadZip, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

interface ConvertedItem {
  file: File;
  outBlob?: Blob;
  outName?: string;
  width?: number;
  height?: number;
  error?: string;
}

export default function ImageConvertTool({ initialFiles, initialPreset }: ToolProps) {
  const [format, setFormat] = useState<ImageOutputFormat>(
    (initialPreset?.format as ImageOutputFormat) ?? 'image/webp'
  );
  const [quality, setQuality] = useState(0.88);
  const [background, setBackground] = useState('#ffffff');
  const [items, setItems] = useState<ConvertedItem[]>(() =>
    (initialFiles ?? []).map((file) => ({ file }))
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (initialPreset?.format) setFormat(initialPreset.format as ImageOutputFormat);
  }, [initialPreset]);

  const addFiles = (files: File[]) => {
    setItems((prev) => [...prev, ...files.map((file) => ({ file }))]);
  };

  const runConvert = async () => {
    if (items.length === 0) return;
    setBusy(true);
    const meta = IMAGE_FORMAT_META[format];
    const updated: ConvertedItem[] = [];
    for (const item of items) {
      try {
        const res = await convertImageBlob(item.file, { format, quality, background });
        updated.push({
          ...item,
          outBlob: res.blob,
          outName: replaceExt(item.file.name, meta.ext),
          width: res.width,
          height: res.height,
          error: undefined,
        });
      } catch (err) {
        updated.push({
          ...item,
          error: err instanceof Error ? err.message : 'Conversion failed',
        });
      }
    }
    setItems(updated);
    setBusy(false);
  };

  const convertedItems = items.filter((i) => i.outBlob && i.outName);

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Target Format</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as ImageOutputFormat)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              {(Object.keys(IMAGE_FORMAT_META) as ImageOutputFormat[]).map((fmt) => (
                <option key={fmt} value={fmt}>
                  {IMAGE_FORMAT_META[fmt].label} (.{IMAGE_FORMAT_META[fmt].ext})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="flex justify-between font-medium text-muted">
              <span>Quality</span>
              <span className="font-mono text-fg">
                {IMAGE_FORMAT_META[format].supportsQuality ? `${Math.round(quality * 100)}%` : 'Lossless'}
              </span>
            </span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.02}
              value={quality}
              disabled={!IMAGE_FORMAT_META[format].supportsQuality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-2 w-full accent-accent"
            />
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-medium text-muted">Transparent Background Fill (JPEG)</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={background}
                disabled={IMAGE_FORMAT_META[format].supportsAlpha}
                onChange={(e) => setBackground(e.target.value)}
                className="h-9 w-12 rounded border border-border bg-bg p-1"
              />
              <span className="font-mono text-xs text-muted">{background}</span>
            </div>
          </label>
        </div>

        <FileDropzone
          accept="image/*,.svg"
          multiple
          compact={items.length > 0}
          onFiles={addFiles}
          label="Drop one or more images (PNG, JPEG, WebP, AVIF, SVG)"
        />

        {items.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => void runConvert()} disabled={busy}>
              {busy ? 'Converting…' : `Convert ${items.length} file${items.length > 1 ? 's' : ''}`}
            </Button>
            {convertedItems.length > 1 && (
              <Button
                onClick={() =>
                  void downloadZip(
                    convertedItems.map((i) => ({ name: i.outName!, data: i.outBlob! })),
                    'converted-images.zip'
                  )
                }
              >
                <Archive className="size-4" />
                Download ZIP ({convertedItems.length})
              </Button>
            )}
            <Button variant="ghost" onClick={() => setItems([])}>
              <Trash2 className="size-4" />
              Clear
            </Button>
          </div>
        )}
      </Card>

      {items.length > 0 && (
        <Card className="divide-y divide-border overflow-hidden">
          {items.map((item, idx) => {
            const savedPct =
              item.outBlob && item.file.size > 0
                ? Math.round(((item.file.size - item.outBlob.size) / item.file.size) * 100)
                : null;
            return (
              <div key={`${item.file.name}-${idx}`} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-fg">{item.file.name}</div>
                  <div className="text-xs text-muted">
                    {formatBytes(item.file.size)}
                    {item.outBlob && (
                      <>
                        {' → '}
                        <span className="font-medium text-fg">{formatBytes(item.outBlob.size)}</span>
                        {item.width && item.height ? ` (${item.width}×${item.height})` : ''}
                        {savedPct !== null && (
                          <span className={savedPct >= 0 ? ' text-success' : ' text-warn'}>
                            {' '}
                            ({savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`})
                          </span>
                        )}
                      </>
                    )}
                    {item.error && <span className="text-danger"> · {item.error}</span>}
                  </div>
                </div>
                {item.outBlob && item.outName && (
                  <Button size="sm" onClick={() => downloadBlob(item.outBlob!, item.outName!)}>
                    <Download className="size-3.5" />
                    Download
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}
